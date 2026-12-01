import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { apiRouter } from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { serveClient } from './middlewares/staticClient.js';

/** Crea la aplicación Express (separada de server.js para poder testearla). */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRouter);
  serveClient(app, config.clientDir);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
