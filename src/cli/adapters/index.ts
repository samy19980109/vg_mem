import { VanguardAdapter } from './vanguard.js';

export function getPlatformAdapter(platform: string): any {
  switch (platform) {
    case 'vanguard':
    case 'claude-code':
      return new VanguardAdapter();
    default:
      return new VanguardAdapter();
  }
}
