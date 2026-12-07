import Tesseract from 'tesseract.js';

export async function extractTextFromImageFile(
  file: File,
  onProgress?: (pct: number) => void,
  tessLang = 'eng'
): Promise<string> {
  const langSpec = tessLang && tessLang !== 'eng' ? `eng+${tessLang}` : 'eng';
  let result;
  try {
    result = await Tesseract.recognize(file, langSpec, {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    });
  } catch {
    // Fallback to English if regional language pack fails to load
    result = await Tesseract.recognize(file, 'eng');
  }
  return (result?.data?.text || '').replace(/\n{3,}/g, '\n\n').trim();
}

export async function extractKeyframesAndOcrFromVideo(
  file: File,
  onStatus?: (status: string, pct: number) => void,
  tessLang = 'eng'
): Promise<{ ocrText: string; framePreviews: string[]; durationSeconds: number }> {
  const langSpec = tessLang && tessLang !== 'eng' ? `eng+${tessLang}` : 'eng';
  const objectUrl = URL.createObjectURL(file);

  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Could not load this video file in your browser.'));
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
    const sampleCount = Math.min(4, Math.max(2, Math.floor(duration / 3)));
    const timestamps: number[] = [];
    for (let i = 0; i < sampleCount; i++) {
      const t = Math.min(duration - 0.2, Math.max(0.2, (duration * (i + 0.5)) / sampleCount));
      timestamps.push(t);
    }

    const canvas = document.createElement('canvas');
    const targetWidth = Math.min(960, video.videoWidth || 640);
    const scale = video.videoWidth ? targetWidth / video.videoWidth : 1;
    canvas.width = targetWidth;
    canvas.height = Math.round((video.videoHeight || 360) * scale);
    const ctx = canvas.getContext('2d');

    const framePreviews: string[] = [];
    const seenLines = new Set<string>();
    const collectedLines: string[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      onStatus?.(`Reading text from video frame ${i + 1} of ${timestamps.length}...`, Math.round(((i + 0.3) / timestamps.length) * 100));

      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = timestamps[i];
      });

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        framePreviews.push(dataUrl);

        try {
          const ocr = await Tesseract.recognize(dataUrl, langSpec);
          const lines = (ocr?.data?.text || '')
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l.length >= 4);
          for (const line of lines) {
            const norm = line.toLowerCase();
            if (!seenLines.has(norm)) {
              seenLines.add(norm);
              collectedLines.push(line);
            }
          }
        } catch {
          // Skip frame OCR error
        }
      }
    }

    onStatus?.('Finished scanning video frames', 100);
    return {
      ocrText: collectedLines.join('\n'),
      framePreviews,
      durationSeconds: Math.round(duration),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
