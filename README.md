# VeriFamily — Simple Fact Checker for Parents & Families

VeriFamily helps parents and families verify **YouTube videos**, **WhatsApp forwards**, **screenshots/photos**, **forwarded videos**, and **web links** against multiple legitimate news and fact-checking outlets.

## Features

- **Message / WhatsApp Forward Checker**: Detects viral hoax patterns (urgency pressure, miracle cures, scam links, anonymous insiders) and cross-references claims against trusted news and fact-checking sources.
- **YouTube Video & Link Analyzer**: Automatically reads YouTube video title, channel, description, and spoken captions/transcripts to check the specific claims made inside the video.
- **Screenshot & Photo OCR**: Upload, drag-and-drop, or paste (`Ctrl+V`) screenshots of forwarded posts to automatically read and fact-check the text.
- **Forwarded Video Frame Scanner**: Upload `.mp4`, `.mov`, or `.webm` videos; extracts keyframes and reads on-screen headlines and captions automatically.
- **Trusted News Cross-Referencing**: Queries live news & fact-check feeds across Reuters, Associated Press, BBC, NPR, WHO, CDC, Snopes, PolitiFact, FactCheck.org, AFP Fact Check, PIB Fact Check, Alt News, BOOM, Wikipedia, and more.
- **Parent-Friendly Results**: Big traffic-light verdict card, plain-English summary, practical "What you should do" guidance, and a 1-click polite reply to copy back into WhatsApp.
- **Optional Gemini Multimodal AI**: Works completely free with zero API keys, and optionally supports a Google Gemini API key in Settings for deeper audio/video synthesis.

## Run Locally

```bash
npm install
npm run build
npm start
```

Then open **http://localhost:3000** in your browser.
