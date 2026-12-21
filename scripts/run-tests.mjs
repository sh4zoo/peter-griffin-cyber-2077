import { execFileSync } from 'node:child_process';
import { unlinkSync } from 'node:fs';
import { build } from 'esbuild';

const outfile = '.tmp-game-test.mjs';
try {
  await build({
    entryPoints: ['tests/game.test.ts'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'silent'
  });
  execFileSync(process.execPath, ['--test', outfile], { stdio: 'inherit' });
} finally {
  try {
    unlinkSync(outfile);
  } catch {
    // ignore cleanup errors
  }
}
