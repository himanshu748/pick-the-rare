import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { seedBank } from '../server/core/seedBank';
import devvit from '../../devvit.json';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'test' ? [] : sources(path);
    return /\.(ts|tsx)$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
  });
}

test('test fixture content never enters shipped server or client source', () => {
  for (const dir of ['src/server', 'src/client', 'src/shared']) {
    for (const file of sources(dir)) {
      const text = readFileSync(file, 'utf8');
      expect(text).not.toContain('TEST FIXTURE');
      expect(text).not.toContain('bank.fixture.json');
    }
  }
});

test('the human seed pool never contains AI-assisted records', () => {
  expect(seedBank.playable.some(q => q.author.startsWith('AI-assisted'))).toBe(false);
  expect(seedBank.playable).toHaveLength(0);
});

test('the bank check moderator action is mapped', () => {
  expect(devvit.menu.items.some(item => item.endpoint === '/internal/menu/bank-check' && item.forUserType === 'moderator')).toBe(true);
});
