/**
 * SDKAgent - Claude Agent SDK integration
 * TODO: Port full implementation from claude-mem
 */

import { DatabaseManager } from './DatabaseManager.js';
import { SessionManager } from './SessionManager.js';

export class SDKAgent {
  private dbManager: DatabaseManager;
  private sessionManager: SessionManager;

  constructor(dbManager: DatabaseManager, sessionManager: SessionManager) {
    this.dbManager = dbManager;
    this.sessionManager = sessionManager;
  }

  async startSession(session: any, worker: any): Promise<void> {
    // TODO: Implement SDK agent session processing
  }
}
