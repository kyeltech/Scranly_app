export {}; // a module, so the declarations below stay in this file

/*
 * Node's own modules, typed here for the same reason as prepush.test.ts.
 */
const {execFileSync} = require('child_process') as {
  execFileSync: (file: string, args: string[], opts: object) => string;
};
const {mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync, mkdirSync} =
  require('fs') as {
    mkdtempSync: (prefix: string) => string;
    writeFileSync: (path: string, data: string, opts?: object) => void;
    readFileSync: (path: string, encoding: string) => string;
    existsSync: (path: string) => boolean;
    rmSync: (path: string, opts: object) => void;
    mkdirSync: (path: string, opts: object) => void;
  };
const {tmpdir} = require('os') as {tmpdir: () => string};
const {join, resolve} = require('path') as {
  join: (...parts: string[]) => string;
  resolve: (...parts: string[]) => string;
};

/**
 * The hook that stops a commit whose unit tests fail, or were never run.
 *
 * Jest is a stand-in here that writes down what it was asked and answers as it
 * is told, so this checks the hook and not jest. The commits are real ones, with
 * the hook switched on, because git decides which hooks a flag skips.
 */
describe('the commit hook', () => {
  let dir = '';

  const git = (...args: string[]) =>
    execFileSync('git', ['-C', dir, ...args], {stdio: 'pipe', encoding: 'utf8'});
  const write = (path: string, text: string) => writeFileSync(join(dir, path), text);
  const works = (...args: string[]): boolean => {
    try {
      git(...args);
      return true;
    } catch {
      return false;
    }
  };
  const commits = (...flags: string[]) => works('commit', '-qm', 'change', ...flags);
  const jestSays = (code: number) =>
    writeFileSync(
      join(dir, 'node_modules/.bin/jest'),
      `#!/bin/sh\nfor a in "$@"; do echo "$a"; done > "${dir}/asked"\n` +
        `echo "\${GIT_INDEX_FILE:-clean}" > "${dir}/env"\nexit ${code}\n`,
      {mode: 0o755},
    );
  /** What jest was asked for, or nothing when it was never run. */
  const asked = () =>
    existsSync(join(dir, 'asked'))
      ? readFileSync(join(dir, 'asked'), 'utf8').trim().split('\n')
      : undefined;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'commithook-'));
    git('init', '-q');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test');
    mkdirSync(join(dir, 'node_modules/.bin'), {recursive: true});
    mkdirSync(join(dir, 'src'), {recursive: true});
    mkdirSync(join(dir, '.maestro'), {recursive: true});
    write('.gitignore', 'node_modules\nasked\nenv\n');
    write('src/food.ts', 'one');
    git('add', '.');
    git('commit', '-qm', 'one');
    git('config', 'core.hooksPath', resolve('.githooks'));
    jestSays(0);
  });

  afterEach(() => rmSync(dir, {recursive: true, force: true}));

  it('runs the tests for the files being committed, and lets a pass through', () => {
    write('src/food.ts', 'two');
    write('src/a meal.tsx', 'new');
    git('add', '.');

    expect(commits()).toBe(true);
    expect(asked()).toEqual(['--ci', '--findRelatedTests', 'src/a meal.tsx', 'src/food.ts']);
  });

  it('refuses the commit when they fail, or when there are none', () => {
    jestSays(1);
    write('src/food.ts', 'two');
    git('add', '.');

    expect(commits()).toBe(false);
  });

  it.each(['--no-verify', '-n'])('takes no notice of %s', flag => {
    jestSays(1);
    write('src/food.ts', 'two');
    git('add', '.');

    expect(commits(flag)).toBe(false);
    expect(commits('--amend', flag)).toBe(false);
    expect(git('rev-list', '--count', 'HEAD').trim()).toBe('1');
  });

  it('refuses an attribution trailer with the flag on, too', () => {
    write('notes.md', 'words');
    git('add', '.');

    const message = 'words\n\nCo-Authored-By: Claude <noreply@anthropic.com>';
    expect(works('commit', '-qm', message, '--no-verify')).toBe(false);
  });

  it('sees what `commit -a` is about to commit, which was never staged', () => {
    jestSays(1);
    write('src/food.ts', 'two');

    expect(commits('-a')).toBe(false);
    expect(asked()).toEqual(['--ci', '--findRelatedTests', 'src/food.ts']);
  });

  it('tests a merge, because that is a commit as well', () => {
    const main = git('branch', '--show-current').trim();
    git('checkout', '-qb', 'side');
    write('src/food.ts', 'two');
    git('commit', '-qam', 'side');
    git('checkout', '-q', main);
    write('notes.md', 'words');
    git('add', '.');
    git('commit', '-qm', 'main');

    jestSays(1);
    expect(works('merge', '--no-verify', '--no-edit', 'side')).toBe(false);
  });

  it('refuses a file edited after it was staged, which would test the wrong code', () => {
    write('src/food.ts', 'two');
    git('add', '.');
    write('src/food.ts', 'three');

    expect(commits()).toBe(false);
    expect(asked()).toBeUndefined();
  });

  it('runs everything when a file has gone, or tests read it without importing it', () => {
    write('.maestro/scan.yaml', 'flow');
    git('add', '.');
    expect(commits()).toBe(true);
    expect(asked()).toEqual(['--ci']);

    rmSync(join(dir, 'asked'), {force: true});
    git('rm', '-q', 'src/food.ts');
    expect(commits()).toBe(true);
    expect(asked()).toEqual(['--ci']);
  });

  it('leaves a commit of nothing but words alone', () => {
    write('notes.md', 'words');
    git('add', '.');

    expect(commits()).toBe(true);
    expect(asked()).toBeUndefined();
  });

  it('refuses when jest is not there, rather than passing untested', () => {
    rmSync(join(dir, 'node_modules'), {recursive: true, force: true});
    write('src/food.ts', 'two');
    git('add', '.');

    expect(commits()).toBe(false);
  });

  it('does not hand git’s own settings on to the tests', () => {
    write('src/food.ts', 'two');
    git('add', '.');
    commits();

    expect(readFileSync(join(dir, 'env'), 'utf8').trim()).toBe('clean');
  });
});
