import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readVersion } from '../src/version';

test('without git, the version is the commit recorded by the build', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'wgt-version-'));
  const { PATH, GIT_COMMIT } = process.env;
  process.env.PATH = '';
  delete process.env.GIT_COMMIT;
  try {
    assert.deepEqual(readVersion(dir), { commit: null, dirty: false });
    writeFileSync(path.join(dir, 'commit'), 'abc1234\n');
    assert.deepEqual(readVersion(dir), { commit: 'abc1234', dirty: false });
  } finally {
    process.env.PATH = PATH;
    if (GIT_COMMIT !== undefined) process.env.GIT_COMMIT = GIT_COMMIT;
    rmSync(dir, { recursive: true });
  }
});
