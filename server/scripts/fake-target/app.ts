// A tiny HTTP server whose status code, delay and redirect target can be
// switched at runtime, so a monitor can be made to fail on demand.
//
//   POST /_control {"status": 503, "delay_ms": 0}                    -> every other request answers 503
//   POST /_control {"status": 302, "location": "http://127.0.0.1/"} -> redirect
//   POST /_control {"status": 200, "delay_ms": 10000}               -> slow enough to time out

import express, { type ErrorRequestHandler } from 'express';

import { controlRouter } from './routes/control.js';
import { targetRouter } from './routes/target.js';
import { createSettingsStore } from './settings.js';

// express.json() reports a malformed body through the error handler.
const errorHandler: ErrorRequestHandler = (err: { type?: string }, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err.type === 'entity.parse.failed') {
    res.status(400).type('text').send('invalid JSON\n');
    return;
  }
  res.status(500).type('text').send('internal error\n');
};

export function createApp(settings = createSettingsStore()) {
  const app = express();

  app.use('/_control', controlRouter(settings));
  app.use(targetRouter(settings)); // catch-all: must stay after the control routes
  app.use(errorHandler);

  return app;
}
