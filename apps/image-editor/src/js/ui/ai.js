import Submenu from '@/ui/submenuBase';
import templateHtml from '@/ui/template/submenu/ai';
import { assignmentForDestroy } from '@/util';

class AI extends Submenu {
  constructor(subMenuElement, { locale, menuBarPosition, usageStatistics }) {
    super(subMenuElement, {
      locale,
      name: 'ai',
      menuBarPosition,
      templateHtml,
      usageStatistics,
    });

    this.isBusy = false;
    this._makeControlElement();
  }

  destroy() {
    this._removeEvent();
    assignmentForDestroy(this);
  }

  _makeControlElement() {
    this._els = {
      prompt: this.selector('.tie-ai-prompt'),
      applyBtn: this.selector('.tie-ai-apply'),
      status: this.selector('.tie-ai-status'),
      presets: this.selector('.tie-ai-presets'),
    };

    const apiMissing = !(typeof window !== 'undefined' && window.GEMINI_API_KEY);
    if (apiMissing) {
      this._els.status.innerHTML = 'Set GEMINI_API_KEY to enable AI';
      this._els.applyBtn.setAttribute('disabled', 'true');
    }
  }

  addEvent({ generateAI }) {
    this.eventHandler = {
      onApply: async () => {
        if (this.isBusy) return;
        const prompt = (this._els.prompt && this._els.prompt.value) || '';
        if (!prompt.trim()) return;
        try {
          this.isBusy = true;
          this._els.applyBtn.setAttribute('disabled', 'true');
          this._els.status.innerHTML = 'Generating...';
          await generateAI(prompt);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error(err);
          this._els.status.innerHTML = 'Failed. Check console.';
        } finally {
          this.isBusy = false;
          this._els.applyBtn.removeAttribute('disabled');
          this._els.status.innerHTML = '';
        }
      },
      onPresetClick: (e) => {
        const target = e.target.closest('.tie-ai-preset');
        if (!target) return;
        const p = target.getAttribute('data-prompt') || '';
        if (this._els.prompt) this._els.prompt.value = p;
      },
    };

    this._els.applyBtn.addEventListener('click', this.eventHandler.onApply);
    if (this._els.presets) {
      this._els.presets.addEventListener('click', this.eventHandler.onPresetClick);
    }
  }

  _removeEvent() {
    if (this._els && this._els.applyBtn && this.eventHandler && this.eventHandler.onApply) {
      this._els.applyBtn.removeEventListener('click', this.eventHandler.onApply);
    }
    if (this._els && this._els.presets && this.eventHandler && this.eventHandler.onPresetClick) {
      this._els.presets.removeEventListener('click', this.eventHandler.onPresetClick);
    }
  }
}

export default AI;
