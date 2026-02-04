/**
 * Session Init hook handler - UserPromptSubmit
 * Initializes session in database
 */

import { ensureWorkerRunning, getWorkerPort, getWorkerHost } from '../../shared/worker-utils.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';

export async function execute(input: any): Promise<any> {
  try {
    // Ensure worker is running
    await ensureWorkerRunning();

    const port = getWorkerPort();
    const host = getWorkerHost();

    // Initialize session
    const response = await fetch(`http://${host}:${port}/api/sessions/init`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: input.contentSessionId,
        cwd: input.cwd
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      console.error('Session init failed:', response.statusText);
    }

    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  } catch (error) {
    console.error('Session init error:', error);
    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  }
}
