import fs from 'node:fs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

// Resolve canonical disk casing on Windows so Webpack never splits React/Next contexts
// if the user launches dev from a lowercased directory path (e.g. `cd frontend`).
const canonicalCwd = fs.realpathSync.native(process.cwd());
const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next', { paths: [canonicalCwd] });

const child = spawn(process.execPath, [nextBin, 'dev', ...process.argv.slice(2)], {
  cwd: canonicalCwd,
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
