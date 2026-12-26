export {}; // a module, so the declarations below stay in this file

/*
 * Node's own modules, reached through `require` and typed here rather than by
 * adding `@types/node` — the same reason as committrailers.test.ts.
 */
const {execFileSync} = require('child_process') as {
  execFileSync: (file: string, args: string[], opts: object) => void;
};
const {mkdtempSync, writeFileSync, rmSync, mkdirSync} = require('fs') as {
  mkdtempSync: (prefix: string) => string;
  writeFileSync: (path: string, data: string) => void;
  rmSync: (path: string, opts: object) => void;
  mkdirSync: (path: string, opts: object) => void;
};
const {tmpdir} = require('os') as {tmpdir: () => string};
const {join, resolve} = require('path') as {
  join: (...parts: string[]) => string;
  resolve: (...parts: string[]) => string;
};

/**
 * The hook that stops a branch being pushed on an end-to-end suite nobody ran.
 *
 * Eight Maestro flows sat here for months with nothing running them: no CI job
 * (this app needs a physical device — AGENTS.md) and no habit. A stale `tapOn`
 * would not have been found until someone walked the app by hand.
 *
 * `yarn e2e` writes .maestro/.passed naming the commit it passed for. The hook
 * reads it. Tying the receipt to a commit is the whole point — a pass must not
 * carry over to code that changed after it.
 */
const HOOK = resolve('.githooks/pre-push');

/** A throwaway git repo with one commit, so HEAD is real. */
function repo(): {dir: string; head: string} {
  const dir = mkdtempSync(join(tmpdir(), 'prepush-'));
  const git = (...args: string[]) =>
    execFileSync('git', ['-C', dir, ...args], {stdio: 'pipe'});
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  writeFileSync(join(dir, 'a.txt'), 'a');
  git('add', '.');
  git('commit', '-qm', 'one');
  const head = require('child_process')
    .execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], {encoding: 'utf8'})
    .trim();
  mkdirSync(join(dir, '.maestro'), {recursive: true});
  return {dir, head};
}

/** Run the hook inside that repo, and say whether it let the push through. */
function accepts(dir: string): boolean {
  try {
    execFileSync(HOOK, [], {stdio: 'pipe', cwd: dir});
    return true;
  } catch {
    return false;
  }
}

describe('the pre-push hook', () => {
  let dir = '';
  let head = '';

  beforeEach(() => {
    const made = repo();
    dir = made.dir;
    head = made.head;
  });

  afterEach(() => rmSync(dir, {recursive: true, force: true}));

  it('refuses a push when the suite has never been run', () => {
    expect(accepts(dir)).toBe(false);
  });

  it('refuses a push when the suite passed for an earlier commit', () => {
    // The failure that matters: a green run, then a change, then a push. The
    // receipt is still there and means nothing.
    writeFileSync(
      join(dir, '.maestro/.passed'),
      '0000000000000000000000000000000000000000 2026-12-18T00:00:00Z\n',
    );

    expect(accepts(dir)).toBe(false);
  });

  it('lets a push through when the suite passed for this commit', () => {
    writeFileSync(join(dir, '.maestro/.passed'), `${head} 2026-12-18T00:00:00Z\n`);

    expect(accepts(dir)).toBe(true);
  });
});
