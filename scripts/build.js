import { build } from 'esbuild';
import { glob } from 'glob';

/**
 * Build script for vg-claude-mem
 * Bundles TypeScript to standalone JavaScript for Node.js v24.1.0
 */

const sharedConfig = {
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'esm',
  external: ['node:sqlite'],
  sourcemap: true,
};

async function buildAll() {
  console.log('Building vg-claude-mem...\n');

  try {
    // Build worker service
    console.log('📦 Building worker service...');
    await build({
      ...sharedConfig,
      entryPoints: ['src/services/worker-service.ts'],
      outfile: 'plugin/scripts/worker-service.js',
    });
    console.log('✓ Worker service built\n');

    // Build MCP server
    console.log('📦 Building MCP server...');
    await build({
      ...sharedConfig,
      entryPoints: ['src/servers/mcp-server.ts'],
      outfile: 'plugin/scripts/mcp-server.js',
    });
    console.log('✓ MCP server built\n');

    // Build hook handlers
    console.log('📦 Building hook handlers...');
    const hooks = ['context', 'session-init', 'observation', 'summarize'];
    for (const hook of hooks) {
      const entryPoint = `src/cli/handlers/${hook}.ts`;

      // Create a wrapper entry point
      const wrapperContent = `
import { hookCommand } from '../hook-command.js';
hookCommand('vanguard', '${hook}');
      `.trim();

      await build({
        ...sharedConfig,
        stdin: {
          contents: wrapperContent,
          resolveDir: './src/cli/handlers',
          loader: 'ts',
        },
        outfile: `plugin/scripts/hooks/${hook}-hook.js`,
      });
      console.log(`  ✓ ${hook}-hook.js`);
    }
    console.log('✓ All hooks built\n');

    console.log('✅ Build complete!');
    console.log('\nNext steps:');
    console.log('  1. npm install');
    console.log('  2. npm run worker:start');
    console.log('  3. Check status: npm run worker:status');

  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

buildAll();
