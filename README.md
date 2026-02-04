# VG Claude Memory

Vanguard memory system for Claude using hooks. Provides persistent memory across Claude sessions by capturing tool usage, storing observations in SQLite, and injecting relevant context into new sessions.

## Architecture

**5 Lifecycle Hooks**: SessionStart → UserPromptSubmit → PostToolUse → Stop → SessionEnd

**Hook Pattern**: Read JSON from stdin → HTTP request to worker → Write JSON to stdout

**Worker Service**: Express HTTP server on port 37778

**Database**: SQLite at `~/.vg-mem/vg-mem.db` using Node.js v24.1.0's built-in `node:sqlite`

**MCP Search**: Internal MCP server providing search tools to Claude

## Requirements

- Node.js v24.1.0 or higher
- No external dependencies for SQLite (uses built-in `node:sqlite`)

## Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

## Usage

```bash
# Start the worker service
npm run worker:start

# Check worker status
npm run worker:status

# Stop the worker
npm run worker:stop

# Restart the worker
npm run worker:restart
```

## Data Directory

All data is stored in `~/.vg-mem/`:
- `vg-mem.db` - SQLite database
- `logs/` - Worker logs
- `archives/` - Session archives
- `backups/` - Database backups

## Configuration

Set environment variables:
- `VG_MEM_DATA_DIR` - Data directory (default: `~/.vg-mem`)
- `VG_MEM_LOG_LEVEL` - Log level: DEBUG, INFO, WARN, ERROR (default: INFO)
- `VG_MEM_WORKER_PORT` - Worker HTTP port (default: 37778)

## Development

```bash
# Build TypeScript
npm run build

# Watch mode (during development)
npx tsc --watch
```

## Project Structure

- `src/` - TypeScript source code
  - `cli/` - Hook handlers
  - `services/` - Worker service, database, context generation
  - `servers/` - MCP search server
  - `shared/` - Shared utilities
  - `utils/` - Logger and utilities
- `plugin/` - Built plugin artifacts
  - `hooks/` - Hook configuration
  - `scripts/` - Bundled JavaScript
- `dist/` - Compiled TypeScript output

## License

MIT
