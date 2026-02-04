/**
 * Observation hook handler - PostToolUse
 * Saves tool usage observations to database
 */

import { ensureWorkerRunning, getWorkerPort, getWorkerHost } from '../../shared/worker-utils.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';

export async function execute(input: any): Promise<any> {
  try {
    // Ensure worker is running
    await ensureWorkerRunning();

    const port = getWorkerPort();
    const host = getWorkerHost();

    // Save observation
    const response = await fetch(`http://${host}:${port}/api/sessions/observations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: input.contentSessionId,
        toolName: input.toolName,
        toolInput: input.toolInput,
        toolResponse: input.toolResponse,
        cwd: input.cwd,
        promptNumber: input.promptNumber
      }),
      signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {
      console.error('Observation save failed:', response.statusText);
    }

    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  } catch (error) {
    console.error('Observation error:', error);
    return {
      exitCode: HOOK_EXIT_CODES.SUCCESS
    };
  }
}
