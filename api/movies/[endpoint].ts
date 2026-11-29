import express from 'express';

import { moviesRouter } from '../../src/server/routes/movies.routes';
import { errorMiddleware } from '../../src/server/middlewares/error.middleware';

const app = express();

app.disable('x-powered-by');

app.use('/api/movies', moviesRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({
    message: 'Endpoint não encontrado.',
  });
});

app.use(errorMiddleware);

export default app;
