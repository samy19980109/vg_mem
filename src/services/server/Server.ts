/**
 * Express HTTP Server setup
 */

import express, { Express } from 'express';
import type { Server as HttpServer } from 'http';
import { logger } from '../../utils/logger.js';

export interface ServerOptions {
  getInitializationComplete: () => boolean;
  getMcpReady: () => boolean;
  onShutdown: () => Promise<void>;
  onRestart: () => Promise<void>;
}

export class Server {
  public app: Express;
  private httpServer: HttpServer | null = null;
  private options: ServerOptions;

  constructor(options: ServerOptions) {
    this.options = options;
    this.app = express();

    // Basic middleware
    this.app.use(express.json({ limit: '50mb' }));

    // Health check endpoint
    this.app.get('/api/health', (req, res) => {
      res.json({ status: 'ok' });
    });

    // Readiness check endpoint
    this.app.get('/api/readiness', (req, res) => {
      const ready = this.options.getInitializationComplete() && this.options.getMcpReady();
      res.json({ ready });
    });

    // Version endpoint
    this.app.get('/api/version', (req, res) => {
      res.json({ version: '1.0.0' });
    });

    // Shutdown endpoint
    this.app.post('/api/shutdown', async (req, res) => {
      res.json({ message: 'Shutting down' });
      setImmediate(() => this.options.onShutdown());
    });
  }

  /**
   * Register route handlers
   */
  registerRoutes(routes: any): void {
    // TODO: Implement route registration
  }

  /**
   * Start listening on port
   */
  async listen(port: number, host: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.httpServer = this.app.listen(port, host, () => {
        logger.info('HTTP', `Server listening on ${host}:${port}`);
        resolve();
      });

      this.httpServer.on('error', reject);
    });
  }

  /**
   * Get the underlying HTTP server
   */
  getHttpServer(): HttpServer {
    if (!this.httpServer) {
      throw new Error('Server not started');
    }
    return this.httpServer;
  }
}
