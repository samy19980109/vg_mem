/**
 * GracefulShutdown - Coordinated shutdown sequence
 */

import type { Server } from 'http';
import type { DatabaseSync } from 'node:sqlite';
import { logger } from '../../utils/logger.js';
import { removePidFile } from './ProcessManager.js';

interface ShutdownOptions {
  server: Server;
  sessionManager?: any;
  mcpClient?: any;
  dbManager?: any;
}

/**
 * Perform graceful shutdown of all services
 */
export async function performGracefulShutdown(options: ShutdownOptions): Promise<void> {
  logger.info('SYSTEM', 'Starting graceful shutdown');

  try {
    // 1. Stop accepting new connections
    if (options.server) {
      await new Promise<void>((resolve) => {
        options.server.close(() => {
          logger.info('SYSTEM', 'HTTP server closed');
          resolve();
        });
      });
    }

    // 2. Disconnect MCP client
    if (options.mcpClient) {
      try {
        await options.mcpClient.close();
        logger.info('SYSTEM', 'MCP client disconnected');
      } catch (error) {
        logger.warn('SYSTEM', 'Error closing MCP client', {}, error as Error);
      }
    }

    // 3. Close database
    if (options.dbManager) {
      try {
        options.dbManager.close();
        logger.info('SYSTEM', 'Database closed');
      } catch (error) {
        logger.warn('SYSTEM', 'Error closing database', {}, error as Error);
      }
    }

    // 4. Remove PID file
    removePidFile();

    logger.info('SYSTEM', 'Graceful shutdown complete');
  } catch (error) {
    logger.error('SYSTEM', 'Error during graceful shutdown', {}, error as Error);
    throw error;
  }
}
