// POST /_control {"status": 503, "delay_ms": 0, "location": ""}
import express, { Router } from 'express';
import { z } from 'zod';

import type { SettingsStore } from '../settings.js';

const controlBody = z.object({
  status: z.number().int().min(200).max(599),
  delay_ms: z.number().int().nonnegative().default(0),
  location: z.string().default(''),
});

export function controlRouter(settings: SettingsStore): Router {
  const router = Router();

  router.post('/', express.json(), (req, res) => {
    const parsed = controlBody.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ');
      res.status(400).type('text').send(`${message}\n`);
      return;
    }

    const { status, delay_ms: delayMs, location } = parsed.data;
    settings.set({ status, delayMs, location });
    console.log('control', settings.get());
    res.status(200).end();
  });

  return router;
}
