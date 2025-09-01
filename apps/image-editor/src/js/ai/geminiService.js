/*
  Lightweight Gemini Image service (no external SDK dependency)
  - Works inside the image-editor webpack build
  - Accepts data URLs; returns data URLs
  - Reads API key from (in order): explicitly set via setGeminiApiKey, window.GEMINI_API_KEY, globalThis.GEMINI_API_KEY, process.env.GEMINI_API_KEY (if bundled)
*/

/* eslint-disable no-console */

const DEFAULT_MODEL = 'gemini-2.5-flash-image-preview';
let cachedApiKey;

export function setGeminiApiKey(apiKey) {
  cachedApiKey = apiKey;
}

function getApiKey() {
  if (cachedApiKey) return cachedApiKey;
  if (typeof window !== 'undefined' && window.GEMINI_API_KEY) return window.GEMINI_API_KEY;

  return null;
}

function dataUrlToInlineData(dataUrl) {
  if (typeof dataUrl !== 'string') throw new Error('Invalid image input');
  const parts = dataUrl.split(',');
  if (parts.length < 2) throw new Error('Invalid data URL');
  const mimeMatch = parts[0].match(/data:(.*?);base64/);
  if (!mimeMatch || !mimeMatch[1]) throw new Error('Could not parse MIME type');
  const [, base64Data] = parts;
  const [, mimeType] = mimeMatch;
  return { mimeType, data: base64Data };
}

function extractImageDataUrlFromResponse(respJson, context) {
  const candidates = respJson && respJson.candidates;
  const [first] = Array.isArray(candidates) ? candidates : [];
  const content = first && first.content;
  const parts = content && content.parts;
  if (Array.isArray(parts)) {
    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      const inline = p && (p.inlineData || p.inline_data);
      if (inline && inline.data) {
        const mime = inline.mimeType || inline.mime_type || 'image/png';
        return `data:${mime};base64,${inline.data}`;
      }
    }
  }

  const finishReason = first && first.finishReason;
  if (finishReason && finishReason !== 'STOP') {
    throw new Error(`Image generation for ${context} stopped. Reason: ${finishReason}`);
  }
  const text = (respJson && respJson.text) || '';
  throw new Error(
    `No image returned for ${context}. ${text ? `Model responded with text: "${text}"` : ''}`
  );
}

async function callGeminiImageApi({ baseImageDataUrl, promptText, model = DEFAULT_MODEL, signal }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set. Configure via setGeminiApiKey() or window.GEMINI_API_KEY.'
    );
  }

  const inlineData = dataUrlToInlineData(baseImageDataUrl);
  const body = {
    contents: [
      {
        parts: [{ inlineData }, { text: promptText }],
      },
    ],
  };

  const url =
    'https://generativelanguage.googleapis.com/v1beta/models/' +
    `${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    let errTxt = '';
    try {
      errTxt = await res.text();
    } catch (e) {
      errTxt = '';
    }
    throw new Error(`Gemini API error (${res.status}): ${errTxt || res.statusText}`);
  }

  const json = await res.json();
  return extractImageDataUrlFromResponse(json, 'edit');
}

export function generateEditedImageFromDataUrl(baseImageDataUrl, userPrompt, hotspot, opts = {}) {
  const { signal } = opts;
  const x = hotspot && hotspot.x;
  const y = hotspot && hotspot.y;
  const prompt = `You are an expert photo editor AI. Perform a natural, localized edit on the provided image based on the user's request.
User Request: "${userPrompt}"
Edit Location: Focus on the area around pixel coordinates (x: ${x}, y: ${y}).

Editing Guidelines:
- The edit must be realistic and blend seamlessly with the surrounding area.
- The rest of the image (outside the immediate edit area) must remain identical to the original.

Output: Return ONLY the final edited image.`;
  return callGeminiImageApi({ baseImageDataUrl, promptText: prompt, signal });
}

export function generateFilteredImageFromDataUrl(baseImageDataUrl, filterPrompt, opts = {}) {
  const { signal } = opts;
  const prompt = `You are an expert photo editor AI. Apply a stylistic filter to the entire image.
Filter Request: "${filterPrompt}"
Output: Return ONLY the final filtered image.`;
  return callGeminiImageApi({ baseImageDataUrl, promptText: prompt, signal });
}

export function generateAdjustedImageFromDataUrl(baseImageDataUrl, adjustmentPrompt, opts = {}) {
  const { signal } = opts;
  const prompt = `You are an expert photo editor AI. Perform a natural, global adjustment to the entire image.
User Request: "${adjustmentPrompt}"
Output: Return ONLY the final adjusted image.`;
  return callGeminiImageApi({ baseImageDataUrl, promptText: prompt, signal });
}

export function generatePointEditedImageFromDataUrl(
  baseImageDataUrl,
  userPrompt,
  hotspot,
  opts = {}
) {
  const { signal } = opts;
  const x = hotspot && hotspot.x;
  const y = hotspot && hotspot.y;
  const w = hotspot && hotspot.width;
  const h = hotspot && hotspot.height;
  const regionHint =
    Number.isFinite(w) && Number.isFinite(h)
      ? `\nImage Dimensions: width=${w}, height=${h}\n` +
        `Normalized Location: x=${(x / w).toFixed(4)}, y=${(y / h).toFixed(4)} (0..1)\n` +
        `Interpret (x,y) in original image pixel coordinates.`
      : '';
  const prompt =
    `You are an expert photo editor AI. Perform a natural, localized edit on the provided image based on the user's request.\n` +
    `User Request: "${userPrompt}"\n` +
    `Edit Location: Focus on the area around pixel coordinates (x: ${x}, y: ${y}).\n` +
    `${regionHint}\n` +
    `Editing Guidelines:\n` +
    `- The edit must be realistic and blend seamlessly with the surrounding area.\n` +
    `- The rest of the image (outside the immediate edit area) must remain identical to the original.\n` +
    `\n` +
    `Output: Return ONLY the final edited image.`;
  return callGeminiImageApi({ baseImageDataUrl, promptText: prompt, signal });
}
