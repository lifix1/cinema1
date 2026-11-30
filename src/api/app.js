import 'reflect-metadata';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { AppError } from './errors/app-error.js';
import { errorHandler } from './middlewares/error.middleware.js';
import healthRoutes from './routes/health.routes.js';
import v1Router from './routes/index.js';
import { openApiSpec } from './swagger/openapi.js';

export function createApiRouter() {
  const api = express.Router();

  api.use(express.json());

  api.get('/api-docs.json', (_req, res) => {
    res.json(openApiSpec);
  });

  api.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: 'Lumière Cinema API Docs',
    })
  );

  api.use('/api/health', healthRoutes);
  api.use('/api/v1', v1Router);

  api.use('/api', (_req, _res, next) => {
    next(new AppError(404, 'ENDPOINT_NOT_FOUND', 'Маршрут API не найден'));
  });

  api.use(errorHandler);

  return api;
}
