import React, { useEffect, useRef } from 'react';
import Header from '../components/Header';
import '../../../image-editor/dist/tui-image-editor.css';

const EditorPage: React.FC = () => {
  const editorRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);

  const ensureTuiDepsLoaded = async () => {
    // Ensure base namespace exists
    if (typeof window !== 'undefined') {
      (window as any).tui = (window as any).tui || {};
    }

    const hasColorPicker =
      typeof window !== 'undefined' &&
      (window as any).tui &&
      (window as any).tui.colorPicker;
    if (hasColorPicker) return;

    // Prefer vendored assets under /public/vendor, then /@fs, then CDN
    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });

    const absRoot = '/@fs/Users/akshayalohia/Documents/2025-Proj/image_edit/image-editor/apps/ai-studio/node_modules';
    // Attempt to load tui-code-snippet (optional for this UMD build). Ignore failures.
    if (!(typeof window !== 'undefined' && (window as any).tui && (window as any).tui.util)) {
      try {
        await loadScript(`/vendor/tui-code-snippet.min.js`);
      } catch (_) {
        try {
          await loadScript(`${absRoot}/tui-code-snippet/dist/tui-code-snippet.min.js`);
        } catch (_) {
          try {
            await loadScript('https://uicdn.toast.com/tui.code-snippet/latest/tui-code-snippet.min.js');
          } catch (_) {
            // no-op
          }
        }
      }
    }
    // Load tui-color-picker (required external)
    try {
      await loadScript(`/vendor/tui-color-picker.min.js`);
    } catch (_) {
      try {
        await loadScript(`${absRoot}/tui-color-picker/dist/tui-color-picker.min.js`);
      } catch (_) {
        await loadScript('https://uicdn.toast.com/tui.color-picker/latest/tui-color-picker.min.js');
      }
    }
  };

  useEffect(() => {
    if (!editorRef.current) return;

    (async () => {
      await ensureTuiDepsLoaded();
      // Load the UMD editor bundle only after dependencies are available
      await import('../../../image-editor/dist/tui-image-editor.js');
      const ImageEditorCtor = (window as any).tui && (window as any).tui.ImageEditor;
      if (!ImageEditorCtor) {
        // eslint-disable-next-line no-console
        console.error('Editor script not loaded.');
        return;
      }

      const computeAvailableHeight = () => {
        try {
          const headerEl = document.querySelector('header') as HTMLElement | null;
          const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
          const verticalPadding = 32; // main has p-4
          const available = Math.max(window.innerHeight - headerH - verticalPadding, 600);
          if (editorRef.current) editorRef.current.style.height = `${available}px`;
          return available;
        } catch {
          if (editorRef.current) editorRef.current.style.height = '100vh';
          return window.innerHeight;
        }
      };

      const initialSrc = sessionStorage.getItem('editImage') || '';
      const initialName = sessionStorage.getItem('editImageName') || 'Uploaded Image';
      const availableHeight = computeAvailableHeight();
      const pixulTheme = {
        'common.bi.image': '',
        'common.bisize.width': '0px',
        'common.bisize.height': '0px',
        'common.backgroundImage': 'none',
        'common.backgroundColor': '#0a0f0a',
        'common.border': '0px',

        'header.backgroundImage': 'none',
        'header.backgroundColor': 'transparent',
        'header.border': '0px',

        'menu.normalIcon.color': '#9ca3af',
        'menu.activeIcon.color': '#10b981',
        'menu.disabledIcon.color': '#374151',
        'menu.hoverIcon.color': '#d1fae5',
        'menu.iconSize.width': '24px',
        'menu.iconSize.height': '24px',

        'submenu.normalIcon.color': '#9ca3af',
        'submenu.activeIcon.color': '#10b981',
        'submenu.iconSize.width': '32px',
        'submenu.iconSize.height': '32px',

        'submenu.backgroundColor': '#0f1612',
        'submenu.partition.color': '#1f2937',

        'submenu.normalLabel.color': '#9ca3af',
        'submenu.normalLabel.fontWeight': '600',
        'submenu.activeLabel.color': '#e5e7eb',
        'submenu.activeLabel.fontWeight': '700',

        'checkbox.border': '0px',
        'checkbox.backgroundColor': '#0b1410',

        'range.pointer.color': '#10b981',
        'range.bar.color': '#1f2937',
        'range.subbar.color': '#10b981',
        'range.disabledPointer.color': '#374151',
        'range.disabledBar.color': '#111827',
        'range.disabledSubbar.color': '#374151',
        'range.value.color': '#e5e7eb',
        'range.value.fontWeight': '600',
        'range.value.fontSize': '11px',
        'range.value.border': '1px solid #1f2937',
        'range.value.backgroundColor': '#0b1410',
        'range.title.color': '#e5e7eb',

        'colorpicker.button.border': '1px solid #1f2937',
        'colorpicker.title.color': '#e5e7eb'
      } as any;
      const instance = new ImageEditorCtor(editorRef.current, {
        includeUI: {
          loadImage: initialSrc
            ? { path: initialSrc, name: initialName }
            : { path: '', name: 'NewImage' },
          theme: pixulTheme,
          menu: ['crop', 'flip', 'rotate', 'draw', 'shape', 'icon', 'text', 'mask', 'filter', 'ai'],
          initMenu: ''
        },
        cssMaxWidth: Math.max(window.innerWidth, 1200),
        cssMaxHeight: Math.max(availableHeight, window.innerHeight),
        selectionStyle: {
          cornerSize: 20,
          rotatingPointOffset: 70
        }
      });

      instanceRef.current = instance;
      // If we preloaded an image, clear storage and reset undo stack
      if (initialSrc) {
        try {
          if (initialSrc.startsWith('blob:')) URL.revokeObjectURL(initialSrc);
        } catch {}
        try { instance.clearUndoStack(); } catch {}
        sessionStorage.removeItem('editImage');
        sessionStorage.removeItem('editImageName');
      }

      // Ensure canvas sizes correctly after mount and on resize
      try {
        requestAnimationFrame(() => {
          computeAvailableHeight();
          try { instance.ui && instance.ui.resizeEditor && instance.ui.resizeEditor(); } catch {}
        });
        const onResize = () => {
          computeAvailableHeight();
          try { instance.ui && instance.ui.resizeEditor && instance.ui.resizeEditor(); } catch {}
        };
        window.addEventListener('resize', onResize);
        // store on instance for cleanup
        (instance as any).__onResize = onResize;
      } catch {}

      return () => {
        try {
          const onResize = (instance as any).__onResize;
          if (onResize) window.removeEventListener('resize', onResize);
        } catch {}
        try { instance.destroy(); } catch {}
      };
    })();
  }, []);

  return (
    <div className="min-h-screen text-gray-100 flex flex-col">
      <Header />
      <main className="flex-grow min-h-0 w-full mx-auto p-4">
        <div
          ref={editorRef}
          style={{ width: '100%', height: '100%', minHeight: 600, background: 'transparent' }}
        />
      </main>
    </div>
  );
};

export default EditorPage;


