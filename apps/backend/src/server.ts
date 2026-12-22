import { createApp } from '@/app';
import { APP_CONFIG, ENV } from '@/config';
import { logger } from '@/utils';

const server = createApp().listen(ENV.PORT, (error) => {
  if (error) {
    logger.error('Server failed to start', { err: error });
    process.exit(1);
  }
  logger.info('API listening', { port: ENV.PORT });
});

const shutdown = (signal: NodeJS.Signals): void => {
  logger.info('Shutting down', { signal });
  setTimeout(() => process.exit(1), APP_CONFIG.shutdownTimeoutMs).unref();
  server.close((error) => {
    if (error) logger.error('Error while closing server', { err: error });
    process.exit(error ? 1 : 0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { err: reason });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { err: error });
  process.exit(1);
});
