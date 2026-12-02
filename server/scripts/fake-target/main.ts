import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 9000);

const server = createApp().listen(port, () => {
  console.log(`fake-target listening on :${port}`);
});

// As PID 1 in a container, Node ignores SIGTERM unless it is handled.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  });
}
