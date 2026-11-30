import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { notFound } from './middleware/not-found';
import { errorHandler } from './middleware/error-handler';
import healthRoutes from './routes/health.routes';
import productRoutes from './routes/product.routes';
import reportRoutes from './routes/report.routes';

export const app = express();
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json({ limit: '50kb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/', (_req, res) => res.json({ name: 'API Avaliação NoSQL DSM', version: '1.0.0' }));
app.use('/api/health', healthRoutes);
app.use('/api/products', productRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);
