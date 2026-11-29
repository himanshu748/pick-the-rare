import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? sources(path) : path.endsWith('.ts') ? [path] : [];
  });
}

test('local preview harness stays outside the Devvit server inputs', () => {
  expect(readFileSync('package.json', 'utf8')).toContain('"preview"');
  for (const file of sources('src/server')) {
    const text = readFileSync(file, 'utf8');
    expect(text).not.toContain('Local preview: simulated Reddit data');
    expect(text).not.toContain('tools/preview');
    expect(text).not.toContain('preview-context');
  }
  const tsconfig = readFileSync('tools/tsconfig.server.json', 'utf8');
  expect(tsconfig).not.toContain('preview.mjs');
});
