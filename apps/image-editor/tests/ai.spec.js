import { setGeminiApiKey, generateAdjustedImageFromDataUrl, generatePointEditedImageFromDataUrl } from '@/ai/geminiService';

describe('AI service (geminiService)', () => {
  beforeEach(() => {
    setGeminiApiKey('test-123');
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('returns a data URL when API responds with inline image data', async () => {
    const mockJson = {
      candidates: [
        {
          content: {
            parts: [
              { inline_data: { mime_type: 'image/png', data: 'YmFzZTY0ZGF0YQ==' } },
            ],
          },
          finishReason: 'STOP',
        },
      ],
    };

    fetch.mockResolvedValueOnce({ ok: true, json: async () => mockJson });

    const input = 'data:image/png;base64,ZmFrZQ==';
    const out = await generateAdjustedImageFromDataUrl(input, 'enhance lighting');
    expect(out.startsWith('data:image/png;base64,')).toBe(true);
  });

  it('returns a data URL for point-based edit with hotspot', async () => {
    const mockJson = {
      candidates: [
        {
          content: {
            parts: [
              { inlineData: { mimeType: 'image/png', data: 'QUJDRA==' } },
            ],
          },
          finishReason: 'STOP',
        },
      ],
    };
    fetch.mockResolvedValueOnce({ ok: true, json: async () => mockJson });

    const input = 'data:image/png;base64,ZmFrZQ==';
    const out = await generatePointEditedImageFromDataUrl(input, 'remove blemish', { x: 10, y: 20 });
    expect(out).toBe('data:image/png;base64,QUJDRA==');
  });

  it('throws when API returns an error response', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 400, statusText: 'Bad Request', text: async () => 'bad' });
    const input = 'data:image/png;base64,ZmFrZQ==';
    await expect(generateAdjustedImageFromDataUrl(input, 'enhance lighting')).rejects.toThrow();
  });
});


