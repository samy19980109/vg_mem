/**
 * Context hook handler - SessionStart
 * Fetches context from previous sessions to inject into new session
 */

import { ensureWorkerRunning, getWorkerPort, getWorkerHost } from '../../shared/worker-utils.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';

export async function execute(input: any): Promise<any> {
  try {
    // Ensure worker is running
    await ensureWorkerRunning();

    const port = getWorkerPort();
    const host = getWorkerHost();

    // Fetch context from worker
    const response = await fetch(`http://${host}:${port}/api/context/inject`, {
      method: 'GET',
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      return {
        exitCode: HOOK_EXIT_CODES.SUCCESS,
        context: ''
      };
    }

    const data = await response.json();

    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS,
      context: data.context || ''
    };
  } catch (error) {
    console.error('Context hook error:', error);
    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS,
      context: ''
    };
  }
}
