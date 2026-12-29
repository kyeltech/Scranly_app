export {}; // a module, so the declarations below stay in this file

/* Node's own modules, typed here for the same reason as committrailers.test.ts. */
const {readdirSync, readFileSync, statSync} = require('fs') as {
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, as: 'utf8') => string;
  statSync: (path: string) => {isDirectory: () => boolean};
};
const {execFileSync} = require('child_process') as {
  execFileSync: (file: string, args: string[], opts: {encoding: 'utf8'}) => string;
};
const {join, resolve} = require('path') as {
  join: (...parts: string[]) => string;
  resolve: (...parts: string[]) => string;
};

/**
 * What a Maestro flow may not do: step round the thing it is there to find.
 *
 * Twelve flows passed while the keyboard covered half of Quick add on Android,
 * because they closed it before every tap. Nobody using the app does that.
 */
const FLOWS = resolve('.maestro');
const flows = readdirSync(FLOWS).filter(name => name.endsWith('.yaml'));
const lines = (name: string) => readFileSync(join(FLOWS, name), 'utf8').split('\n');

describe.each(flows)('%s', name => {
  it('leaves the keyboard open, unless closing it is what is being tested', () => {
    const unexplained = lines(name).filter(
      (line, at, all) =>
        /^\s*- hideKeyboard/.test(line) && !/# Closed on purpose/.test(all[at - 1] ?? ''),
    );
    expect(unexplained).toEqual([]);
  });

  it('has no step that is skipped when what it needs is missing', () => {
    const skips = lines(name).filter(
      (line, at, all) =>
        /^\s*optional:/.test(line) ||
        (/^\s*(visible|notVisible):/.test(line) && /^\s*when:/.test(all[at - 1] ?? '')),
    );
    expect(skips).toEqual([]);
  });

  it('takes the app id from the build, not a copy of it', () => {
    // eslint-disable-next-line no-template-curly-in-string
    expect(lines(name).filter(line => /^\s*appId:/.test(line))).toEqual(['appId: ${APP_ID}']);
  });
});

it('reads the app id the build is given', () => {
  const id = execFileSync('sh', ['scripts/app-id.sh'], {encoding: 'utf8'}).trim();
  expect(readFileSync('android/app/build.gradle', 'utf8')).toContain(`applicationId "${id}"`);
});

/** Every file under src, tests aside. */
const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sources(path) : [path];
  });

it('every screen that can be typed on makes room for the keyboard', () => {
  const typed = sources(resolve('src/screens'))
    .filter(path => path.endsWith('.tsx') && !path.endsWith('.test.tsx'))
    .map(path => ({path, code: readFileSync(path, 'utf8')}))
    .filter(({code}) => /<(TextInput|Field|AmountPicker|TimePicker)\b/.test(code));

  expect(typed.length).toBeGreaterThan(8);
  expect(
    typed
      .filter(({code}) => !/<Screen lifts|<Sheet lift|<SheetPage/.test(code))
      .map(({path}) => path),
  ).toEqual([]);
});
