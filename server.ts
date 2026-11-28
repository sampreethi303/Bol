import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { ClinicStore } from './src/server/clinicsData';
import { isGeminiConfigured, processVoiceWithGemini } from './src/server/geminiService';
import { processVoiceOfflineNlu } from './src/server/voiceNlu';
import type { ConversationSessionState, EngineMode, SupportedLanguage } from './src/types';

dotenv.config();

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3200;
  const store = new ClinicStore();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'Bol',
      aiConfigured: isGeminiConfigured(),
    });
  });

  app.get('/api/doctors', (req, res) => {
    const town = typeof req.query.town === 'string' ? req.query.town : undefined;
    const specialty = typeof req.query.specialty === 'string' ? req.query.specialty : undefined;
    const language = typeof req.query.language === 'string' ? req.query.language : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const doctors = store.listDoctors({ town, specialty, language, q });
    res.json({ doctors });
  });

  app.get('/api/appointments', (_req, res) => {
    res.json({ appointments: store.appointments });
  });

  app.post('/api/appointments', (req, res) => {
    const { doctorId, slotId, patientName, language, reason } = req.body || {};
    if (!doctorId || !slotId || !patientName) {
      res.status(400).json({ error: 'doctorId, slotId, and patientName are required.' });
      return;
    }
    const lang: SupportedLanguage = ['te', 'hi', 'ta', 'en'].includes(language) ? language : 'en';
    const result = store.bookAppointment({
      doctorId: String(doctorId),
      slotId: String(slotId),
      patientName: String(patientName),
      language: lang,
      reason: typeof reason === 'string' ? reason : undefined,
    });
    if (result.error) {
      res.status(409).json({ error: result.error });
      return;
    }
    res.status(201).json({ appointment: result.appointment });
  });

  app.patch('/api/appointments/:id/cancel', (req, res) => {
    const updated = store.cancelAppointment(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    res.json({ appointment: updated });
  });

  app.patch('/api/appointments/:id/reminder', (req, res) => {
    const updated = store.toggleReminder(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    res.json({ appointment: updated });
  });

  app.post('/api/converse', async (req, res) => {
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const language: SupportedLanguage | 'auto' = ['te', 'hi', 'ta', 'en', 'auto'].includes(body.language)
      ? body.language
      : 'auto';
    const mode: EngineMode = ['auto', 'gemini', 'offline'].includes(body.mode) ? body.mode : 'auto';
    const sessionState = (body.sessionState || { step: 'idle' }) as ConversationSessionState;
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (h: unknown): h is { sender: 'user' | 'bol'; text: string } =>
              Boolean(h) &&
              typeof h === 'object' &&
              ((h as { sender?: string }).sender === 'user' ||
                (h as { sender?: string }).sender === 'bol') &&
              typeof (h as { text?: string }).text === 'string'
          )
          .slice(-12)
      : [];

    if (mode === 'offline') {
      const result = processVoiceOfflineNlu(store, message, language, sessionState);
      res.json(result);
      return;
    }

    if (mode === 'gemini' || (mode === 'auto' && isGeminiConfigured())) {
      const result = await processVoiceWithGemini(store, message, language, sessionState, history);
      res.json(result);
      return;
    }

    const result = processVoiceOfflineNlu(store, message, language, sessionState);
    res.json(result);
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Bol voice healthcare server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Bol server:', err);
  process.exit(1);
});