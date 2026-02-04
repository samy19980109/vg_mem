import path from "path";
import { homedir } from "os";
import { logger } from "../utils/logger.js";
import { HOOK_TIMEOUTS, getTimeout } from "./hook-constants.js";

// Named constants for health checks
const HEALTH_CHECK_TIMEOUT_MS = getTimeout(HOOK_TIMEOUTS.HEALTH_CHECK);

// Cache to avoid repeated settings file reads
let cachedPort: number | null = null;
let cachedHost: string | null = null;

/**
 * Get the worker port number
 * Uses VG_MEM_WORKER_PORT environment variable or default (37778)
 */
export function getWorkerPort(): number {
  if (cachedPort !== null) {
    return cachedPort;
  }

  cachedPort = parseInt(process.env.VG_MEM_WORKER_PORT || '37778', 10);
  return cachedPort;
}

/**
 * Get the worker host address
 * Uses VG_MEM_WORKER_HOST environment variable or default (127.0.0.1)
 */
export function getWorkerHost(): string {
  if (cachedHost !== null) {
    return cachedHost;
  }

  cachedHost = process.env.VG_MEM_WORKER_HOST || '127.0.0.1';
  return cachedHost;
}

/**
 * Clear the cached port and host values
 */
export function clearPortCache(): void {
  cachedPort = null;
  cachedHost = null;
}

/**
 * Check if worker is responsive and fully initialized
 */
async function isWorkerHealthy(): Promise<boolean> {
  const port = getWorkerPort();
  const host = getWorkerHost();

  try {
    const response = await fetch(`http://${host}:${port}/api/readiness`, {
      signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT_MS)
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Ensure worker service is running
 * Polls until worker is ready
 */
export async function ensureWorkerRunning(): Promise<void> {
  const maxRetries = 75;  // 15 seconds total
  const pollInterval = 200;

  for (let i = 0; i < maxRetries; i++) {
    try {
      if (await isWorkerHealthy()) {
        return;
      }
    } catch (e) {
      logger.debug('SYSTEM', 'Worker health check failed, will retry', {
        attempt: i + 1,
        maxRetries,
        error: e instanceof Error ? e.message : String(e)
      });
    }
    await new Promise(r => setTimeout(r, pollInterval));
  }

  const port = getWorkerPort();
  throw new Error(
    `Worker did not become ready within 15 seconds.\n` +
    `Port: ${port}\n` +
    `Please check logs at ~/.vg-mem/logs/ for details.`
  );
}

/**
 * Get PID file path
 */
export function getPidFilePath(): string {
  const dataDir = process.env.VG_MEM_DATA_DIR || path.join(homedir(), '.vg-mem');
  return path.join(dataDir, 'worker.pid');
}
