import path from 'node:path';
import winston from 'winston';
import { env } from './env';

const isDev = env.nodeEnv === 'development';

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const extra = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} ${level}: ${message}${extra}`;
  }),
);

const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

export const logger = winston.createLogger({
  level: isDev ? 'debug' : 'info',
  levels: winston.config.npm.levels,
  transports: [
    new winston.transports.File({
      filename: path.resolve(process.cwd(), 'logs', 'app.log'),
      format: fileFormat,
    }),
    new winston.transports.Console({
      format: isDev ? consoleFormat : fileFormat,
    }),
  ],
});
