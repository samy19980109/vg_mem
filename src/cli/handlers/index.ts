import * as context from './context.js';
import * as sessionInit from './session-init.js';
import * as observation from './observation.js';
import * as summarize from './summarize.js';

export function getEventHandler(event: string): any {
  switch (event) {
    case 'context':
      return context;
    case 'session-init':
      return sessionInit;
    case 'observation':
      return observation;
    case 'summarize':
      return summarize;
    default:
      throw new Error(`Unknown event: ${event}`);
  }
}
