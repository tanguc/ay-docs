import { expect, test } from 'bun:test';
import { suggest, words } from './memory';
const sizes = [16, 24, 32, 48, 64];
test('what the browser says picks the size', () => { expect(suggest(16, sizes)).toBe(16); expect(suggest(32, sizes)).toBe(32); expect(suggest(64, sizes)).toBe(64); });
test('no answer, or the old limit of 8, picks nothing', () => { expect(suggest(undefined, sizes)).toBeUndefined(); expect(suggest(8, sizes)).toBeUndefined(); });
test('a small one gets the smallest', () => { expect(suggest(4, sizes)).toBe(16); });
test('32 can be more', () => { expect(words(32)).toContain('or more'); expect(words(16)).toContain('about 16'); });
