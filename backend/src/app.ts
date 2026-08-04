import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import { requestLogger } from './middlewares/request-logger';
import { routes } from './routes';

const app = express();

app.use(requestLogger);
app.use(express.json());
// Express 5 não achata o array `swaggerUi.serve` — precisa do spread.
app.use('/api-docs', ...swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
app.use(routes);
app.use(errorHandler);

export { app };
