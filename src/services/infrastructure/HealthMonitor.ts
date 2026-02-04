/**
 * HealthMonitor - Worker health checking and version validation
 */

import { logger } from '../../utils/logger.js';
import { getWorkerPort, getWorkerHost } from '../../shared/worker-utils.js';

/**
 * Check if a port is in use
 */
export async function isPortInUse(port: number): Promise<boolean> {
  const host = getWorkerHost();

  try {
    const response = await fetch(`http://${host}:${port}/api/health`, {
      signal: AbortSignal.timeout(1000)
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Wait for worker to become healthy
 */
export async function waitForHealth(port: number, timeoutMs: number): Promise<boolean> {
  const host = getWorkerHost();
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(`http://${host}:${port}/api/health`, {
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        return true;
      }
    } catch (error) {
      // Not ready yet
    }
    await new Promise(r => setTimeout(r, 200));
  }

  return false;
}

/**
 * Wait for port to become free
 */
export async function waitForPortFree(port: number, timeoutMs: number): Promise<boolean> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const inUse = await isPortInUse(port);
    if (!inUse) {
      return true;
    }
    await new Promise(r => setTimeout(r, 200));
  }

  return false;
}

/**
 * Send shutdown request to worker via HTTP
 */
export async function httpShutdown(port: number): Promise<void> {
  const host = getWorkerHost();

  try {
    await fetch(`http://${host}:${port}/api/shutdown`, {
      method: 'POST',
      signal: AbortSignal.timeout(5000)
    });
  } catch (error) {
    // Worker may have already shut down
    logger.debug('SYSTEM', 'Shutdown request failed (worker may have already exited)', {}, error as Error);
  }
}

/**
 * Check if worker version matches plugin version
 */
export async function checkVersionMatch(port: number): Promise<{ matches: boolean; pluginVersion: string; workerVersion: string }> {
  const host = getWorkerHost();

  try {
    const response = await fetch(`http://${host}:${port}/api/version`, {
      signal: AbortSignal.timeout(1000)
    });

    if (!response.ok) {
      return { matches: false, pluginVersion: '1.0.0', workerVersion: 'unknown' };
    }

    const data = await response.json() as { version: string };
    const pluginVersion = '1.0.0'; // TODO: Read from package.json
    const matches = data.version === pluginVersion;

    return { matches, pluginVersion, workerVersion: data.version };
  } catch (error) {
    return { matches: false, pluginVersion: '1.0.0', workerVersion: 'unknown' };
  }
}
