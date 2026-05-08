import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { requestId } from './middleware/requestId';
import { errorHandler, notFound } from './middleware/error';
import { authRouter } from './routes/auth.routes';
import { taskRouter } from './routes/task.routes';
import { aiRouter } from './routes/ai.routes';
import { frameRouter } from './routes/frame.routes';
import { userRouter } from './routes/user.routes';
import { syncRouter } from './routes/sync.routes';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestId);
  app.use(helmet());
  app.use(cors({ origin: env.mobileAppOrigin === '*' ? true : env.mobileAppOrigin, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(rateLimit({ windowMs: env.rateLimitWindowMs, limit: env.rateLimitMax, standardHeaders: true, legacyHeaders: false }));

  app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use('/auth', authRouter);
  app.use('/users', userRouter);
  app.use('/tasks', taskRouter);
  app.use('/ai', aiRouter);
  app.use('/frames', frameRouter);
  app.use('/sync', syncRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
