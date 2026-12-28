export {}; // a module, so the declarations below stay in this file

/* Node's own modules, typed here for the same reason as committrailers.test.ts. */
const {mkdtempSync, readFileSync, writeFileSync} = require('fs') as {
  mkdtempSync: (prefix: string) => string;
  readFileSync: (path: string, as: 'utf8') => string;
  writeFileSync: (path: string, text: string, opts?: {mode: number}) => void;
};
const {spawnSync} = require('child_process') as {
  spawnSync: (
    file: string,
    args: string[],
    opts: {encoding: 'utf8'; env: Record<string, string | undefined>},
  ) => {status: number; stdout: string; stderr: string};
};
const {tmpdir} = require('os') as {tmpdir: () => string};
const {join} = require('path') as {join: (...parts: string[]) => string};
const environment = (
  globalThis as unknown as {process: {env: Record<string, string | undefined>}}
).process.env;

const APP = 'com.scranly';
const LAUNCHER = 'com.google.android.apps.nexuslauncher';

/** Runs scripts/ready.sh against a pretend phone, and says what it did to it. */
function ready(phone: {
  frozen?: string;
  freezesOnOpen?: string;
  staysFrozen?: boolean;
  crashes?: boolean;
}) {
  const dir = mkdtempSync(join(tmpdir(), 'ready-'));
  const log = join(dir, 'log');
  const box = join(dir, 'box');
  writeFileSync(log, '');
  writeFileSync(box, phone.frozen ?? '');
  writeFileSync(join(dir, 'sleep'), '#!/bin/sh\n', {mode: 0o755});
  writeFileSync(
    join(dir, 'adb'),
    `#!/bin/sh
echo "$*" >> "${log}"
case "$*" in
  *"dumpsys window"*)
    echo "  Window #1 Window{c594062 u0 ${APP}/${APP}.MainActivity}:"
    [ -s "${box}" ] && echo "  mCurrentFocus=Window{da84 u0 Application Not Responding: $(cat "${box}")}"
    ;;
  *monkey*) printf '%s' "${phone.freezesOnOpen ?? ''}" > "${box}" ;;
  *pidof*) ${phone.crashes ? 'exit 1' : 'echo 4883'} ;;
  *force-stop*) ${phone.staysFrozen ? ':' : `: > "${box}"`} ;;
esac
exit 0
`,
    {mode: 0o755},
  );
  const run = spawnSync('sh', ['scripts/ready.sh'], {
    encoding: 'utf8',
    env: {...environment, PATH: `${dir}:${environment.PATH}`},
  });
  return {...run, did: readFileSync(log, 'utf8')};
}

it('opens the app once on a phone with nothing wrong, and leaves it closed', () => {
  const {status, did} = ready({});
  expect(status).toBe(0);
  expect(did).toContain(`monkey -p ${APP}`);
  expect(did.trim().split('\n').pop()).toBe(`shell am force-stop ${APP}`);
});

it('closes a frozen home screen before the flows start', () => {
  const {status, stdout, did} = ready({frozen: LAUNCHER});
  expect(status).toBe(0);
  expect(stdout).toContain(`${LAUNCHER} is not responding`);
  expect(did.indexOf(`force-stop ${LAUNCHER}`)).toBeLessThan(did.indexOf('monkey'));
  expect(did).toContain(`force-stop ${LAUNCHER}`);
});

it('closes one that freezes while the app is opening', () => {
  const {status, did} = ready({freezesOnOpen: LAUNCHER});
  expect(status).toBe(0);
  expect(did).toContain(`force-stop ${LAUNCHER}`);
});

it('stops the run when it is Scranly that is not responding', () => {
  const {status, stderr, did} = ready({freezesOnOpen: APP});
  expect(status).toBe(1);
  expect(stderr).toContain('That is the app, not the emulator');
  expect(did).not.toContain('force-stop');
});

it('stops the run when Scranly does not stay open', () => {
  const {status, stderr} = ready({crashes: true});
  expect(status).toBe(1);
  expect(stderr).toContain('did not stay open');
});

it('gives up, by name, on something that will not close', () => {
  const {status, stderr} = ready({frozen: LAUNCHER, staysFrozen: true});
  expect(status).toBe(1);
  expect(stderr).toContain(LAUNCHER);
});

it('runs in CI after the install and before the flows', () => {
  const steps = readFileSync('.github/workflows/e2e.yml', 'utf8');
  const [install, settled, flows] = ['adb install', 'sh scripts/ready.sh', 'maestro test'].map(
    step => steps.indexOf(step),
  );
  expect(install).toBeGreaterThan(-1);
  expect(settled).toBeGreaterThan(install);
  expect(flows).toBeGreaterThan(settled);
});
