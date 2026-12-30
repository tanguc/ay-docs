import { expect, test } from 'bun:test';
import { read } from './gateway';

test.each([
  ['https://ay.example.com', 'https://ay.example.com'],
  ['ay.example.com', 'https://ay.example.com'],
  ['https://ay.example.com/admin/keys?new', 'https://ay.example.com'],
  ['https://example.com/ay/admin/', 'https://example.com/ay'],
  ['localhost:8417', 'http://localhost:8417'],
  ['mac-mini.local:8317', 'http://mac-mini.local:8317'],
  ['', null],
  ['javascript:alert(1)', null],
  ['ftp://ay.example.com', null],
  ['https://a:b@ay.example.com', null],
])('%s', (typed, want) => expect(read(typed)).toBe(want as string));
