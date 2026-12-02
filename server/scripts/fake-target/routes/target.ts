// Every other request: answer with the configured status, delay and redirect.
import { setTimeout as sleep } from 'node:timers/promises';

import { Router } from 'express';

import type { SettingsStore } from '../settings.js';

export function targetRouter(settings: SettingsStore): Router {
  const router = Router();

  router.use(async (_req, res) => {
    const s = settings.get();

    if (s.delayMs > 0) {
      await sleep(s.delayMs);
    }

    if (s.status >= 300 && s.status < 400 && s.location !== '') {
      res.set('Location', s.location);
    }

    res.status(s.status).type('text').send(`status ${s.status}\n`);
  });

  return router;
}
