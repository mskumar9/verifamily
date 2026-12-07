import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import Tesseract from 'tesseract.js';
import { analyzeSubmission } from './analyzer.js';
import { TRUSTED_SOURCES } from './sources.js';
import { INDIA_STATES_AND_UTS } from './indiaStates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: '15mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    trustedSourceCount: TRUSTED_SOURCES.length,
  });
});

app.get('/api/sources', (_req, res) => {
  res.json({ sources: TRUSTED_SOURCES });
});

app.get('/api/states', (_req, res) => {
  res.json({ states: INDIA_STATES_AND_UTS });
});

const ALLOWED_TESS_LANGS = new Set([
  'eng', 'tel', 'hin', 'mar', 'tam', 'kan', 'mal', 'ben', 'guj', 'pan', 'ori', 'asm',
]);

function resolveServerTessLang(ocrLang = 'eng') {
  if (!ocrLang || ocrLang === 'eng' || ocrLang === 'AUTO') return 'eng';
  return ALLOWED_TESS_LANGS.has(ocrLang) ? `eng+${ocrLang}` : 'eng';
}

app.post('/api/ocr', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    const langSpec = resolveServerTessLang(req.body?.ocrLang);
    let result;
    try {
      result = await Tesseract.recognize(req.file.buffer, langSpec);
    } catch {
      result = await Tesseract.recognize(req.file.buffer, 'eng');
    }
    const text = (result?.data?.text || '').replace(/\n{3,}/g, '\n\n').trim();
    return res.json({ text, confidence: result?.data?.confidence || 0 });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to read text from image.' });
  }
});

app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    const {
      inputType = 'text',
      text = '',
      url = '',
      ocrText = '',
      ocrLang = 'eng',
      region = 'global',
      stateCode = 'ALL',
      geminiApiKey = '',
    } = req.body || {};

    let combinedOcrText = ocrText || '';
    let mediaAttachment = null;

    if (req.file) {
      const mime = req.file.mimetype || '';
      if (mime.startsWith('image/')) {
        if (!combinedOcrText.trim()) {
          try {
            const langSpec = resolveServerTessLang(ocrLang);
            const ocr = await Tesseract.recognize(req.file.buffer, langSpec).catch(() =>
              Tesseract.recognize(req.file.buffer, 'eng')
            );
            combinedOcrText = (ocr?.data?.text || '').trim();
          } catch {
            // Continue even if OCR fails
          }
        }
        if (req.file.size <= 10 * 1024 * 1024) {
          mediaAttachment = {
            mimeType: mime,
            base64: req.file.buffer.toString('base64'),
          };
        }
      } else if (mime.startsWith('video/') && req.file.size <= 15 * 1024 * 1024) {
        mediaAttachment = {
          mimeType: mime,
          base64: req.file.buffer.toString('base64'),
        };
      }
    }

    const result = await analyzeSubmission({
      inputType,
      text,
      url,
      ocrText: combinedOcrText,
      region,
      stateCode,
      geminiApiKey,
      mediaAttachment,
    });

    if (result.error) {
      return res.status(400).json(result);
    }

    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Something went wrong while checking that content. Please try again.',
    });
  }
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`VeriFamily server running at http://localhost:${PORT}`);
});
