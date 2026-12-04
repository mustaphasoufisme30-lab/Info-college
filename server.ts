import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/gemini', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          ok: false,
          code: 503,
          error:
            'Clé GEMINI_API_KEY non configurée dans les secrets du serveur. Configurez-la dans Settings > Secrets.',
        });
        return;
      }

      const rawParts = Array.isArray(req.body?.parts) ? req.body.parts : [];
      if (rawParts.length === 0) {
        res.status(400).json({
          ok: false,
          code: 400,
          error: 'Aucun contenu (parts) fourni pour la génération.',
        });
        return;
      }

      const parts = rawParts.slice(0, 8).map((part: Record<string, unknown>) => {
        if (typeof part.text === 'string') {
          return { text: part.text.slice(0, 12000) };
        }
        if (
          part.inlineData &&
          typeof part.inlineData === 'object' &&
          typeof (part.inlineData as Record<string, unknown>).mimeType === 'string' &&
          typeof (part.inlineData as Record<string, unknown>).data === 'string'
        ) {
          const inline = part.inlineData as { mimeType: string; data: string };
          return {
            inlineData: {
              mimeType: inline.mimeType,
              data: inline.data,
            },
          };
        }
        return { text: '' };
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          code: 502,
          error: 'Réponse vide renvoyée par Gemini.',
        });
        return;
      }

      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      let parsed: unknown;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        if (!jsonMatch) {
          res.status(502).json({
            ok: false,
            code: 502,
            error: 'Format JSON invalide retourné par Gemini.',
          });
          return;
        }
        parsed = JSON.parse(jsonMatch[1]);
      }

      res.json({ ok: true, data: parsed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erreur inattendue lors de l’appel Gemini.';
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        ok: false,
        code: status,
        error: `Erreur Google - Code : ${status} - ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build dist/introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INFORMATIQUE COLLÈGE server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
