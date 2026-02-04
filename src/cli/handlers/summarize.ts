/**
 * Summarize hook handler - Stop
 * Generates session summary at end of conversation
 */

import { ensureWorkerRunning, getWorkerPort, getWorkerHost } from '../../shared/worker-utils.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';

export async function execute(input: any): Promise<any> {
  try {
    // Ensure worker is running
    await ensureWorkerRunning();

    const port = getWorkerPort();
    const host = getWorkerHost();

    // Generate summary
    const response = await fetch(`http://${host}:${port}/api/sessions/summaries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: input.contentSessionId,
        cwd: input.cwd
      }),
      signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {
      console.error('Summary generation failed:', response.statusText);
    }

    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  } catch (error) {
    console.error('Summarize error:', error);
    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  }
}
