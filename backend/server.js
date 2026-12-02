import 'dotenv/config';
import cors from 'cors';
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3001;
const DEEPGRAM_MODEL = process.env.DEEPGRAM_MODEL || 'aura-2-thalia-en';
const DEEPGRAM_API_URL = 'https://api.deepgram.com/v2/speak';

app.use(cors());
app.use(express.json());

app.post('/api/tts', async (req, res) => {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'DEEPGRAM_API_KEY is not configured on the server.' });
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) {
    return res.status(400).json({ error: 'Text is required.' });
  }

  try {
    const url = `${DEEPGRAM_API_URL}?model=${encodeURIComponent(DEEPGRAM_MODEL)}`;
    const dgResponse = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!dgResponse.ok) {
      const errorText = await dgResponse.text();
      return res.status(dgResponse.status).json({
        error: `Deepgram API error (${dgResponse.status}): ${errorText || dgResponse.statusText}`,
      });
    }

    const contentType = dgResponse.headers.get('content-type') || 'audio/mpeg';
    const audioBuffer = Buffer.from(await dgResponse.arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', audioBuffer.length);
    return res.send(audioBuffer);
  } catch (err) {
    console.error('TTS generation error:', err);
    return res.status(500).json({ error: 'Failed to generate speech.' });
  }
});

app.listen(PORT, () => {
  console.log(`TTS backend listening on http://localhost:${PORT}`);
});

