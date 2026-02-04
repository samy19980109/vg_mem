/**
 * DatabaseManager - Coordinates all database operations
 * TODO: Port full implementation from claude-mem
 */

import { VGMemDatabase, DatabaseSync } from '../sqlite/Database.js';
import { logger } from '../../utils/logger.js';

export class DatabaseManager {
  private database: VGMemDatabase | null = null;

  async initialize(): Promise<void> {
    logger.info('DB', 'Initializing database');
    this.database = new VGMemDatabase();
    logger.info('DB', 'Database initialized');
  }

  getConnection(): DatabaseSync {
    if (!this.database) {
      throw new Error('Database not initialized');
    }
    return this.database.db;
  }

  getSessionStore(): { db: DatabaseSync } {
    return { db: this.getConnection() };
  }

  getSessionSearch(): any {
    // TODO: Implement session search
    return null;
  }

  getChromaSync(): any {
    // TODO: Implement chroma sync (or skip for MVP)
    return null;
  }

  close(): void {
    if (this.database) {
      this.database.close();
      this.database = null;
    }
  }
}
