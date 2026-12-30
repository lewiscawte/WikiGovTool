import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import path from 'path';

export interface VersionInfo {
  // Short commit hash, or null when it can't be determined.
  commit: string | null;
  // The working tree had uncommitted changes when the server started (git checkouts only).
  dirty: boolean;
}

function git(args: string[], dir: string): string {
  return execFileSync('git', args, {
    cwd: path.join(dir, '..'),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
}

// Read once at startup. GIT_COMMIT overrides, for deployments where neither git nor the build can tell.
export function readVersion(dir = __dirname): VersionInfo {
  const fromEnv = process.env.GIT_COMMIT?.trim();
  if (fromEnv) return { commit: fromEnv.slice(0, 12), dirty: false };
  try {
    return { commit: git(['rev-parse', '--short', 'HEAD'], dir), dirty: git(['status', '--porcelain'], dir) !== '' };
  } catch { /* no git here: use the commit recorded by the build */ }
  try {
    // Toolforge's Build Service has git while building, but not in the image it runs.
    return { commit: readFileSync(path.join(dir, 'commit'), 'utf8').trim() || null, dirty: false };
  } catch {
    return { commit: null, dirty: false };
  }
}

export const version: VersionInfo = readVersion();
