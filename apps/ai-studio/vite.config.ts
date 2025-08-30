import { defineConfig, loadEnv } from 'vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'import.meta.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        react: path.resolve(__dirname, 'node_modules/react'),
        'react-dom': path.resolve(__dirname, 'node_modules/react-dom')
      }
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-router-dom'],
      dedupe: ['react', 'react-dom']
    },
    server: {
      fs: {
        allow: [
          '/Users/akshayalohia/Documents/2025-Proj/image_edit/image-editor/apps/ai-studio',
          '/Users/akshayalohia/Documents/2025-Proj/image_edit/image-editor/apps/ai-studio/node_modules'
        ]
      }
    }
  };
});


