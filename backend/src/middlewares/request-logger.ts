import morgan from 'morgan';
import { logger } from '../config/logger';

export const requestLogger = morgan(
  (tokens, req, res) => {
    return JSON.stringify({
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: Number(tokens.status(req, res)),
      responseTimeMs: Number(tokens['response-time'](req, res)),
      contentLength: tokens.res(req, res, 'content-length'),
    });
  },
  {
    stream: {
      write: (message: string) => {
        const { method, url, status, responseTimeMs, contentLength } = JSON.parse(message);
        logger.info(`${method} ${url} ${status} ${responseTimeMs}ms`, {
          method,
          url,
          status,
          responseTimeMs,
          contentLength,
        });
      },
    },
  },
);
