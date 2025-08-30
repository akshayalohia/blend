# AI Studio (Dashboard Host)

- Dev: `npm run dev:ai-studio` from `image-editor/`
- Build: `npm run build:ai-studio`
- Preview: `npm run preview:ai-studio`

Environment:
- Create `.env` in `apps/ai-studio/` with:
  - `GEMINI_API_KEY=your_key_here`

Notes:
- Dashboard at `/` lets you upload an image and navigates to `/edit`.
- Editor page mounts the Toast UI Image Editor and includes the AI tab.
