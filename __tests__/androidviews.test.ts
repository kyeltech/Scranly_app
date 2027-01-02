export {}; // a module, so the declarations below stay in this file

/* Node's own modules, typed here for the same reason as committrailers.test.ts. */
const {readFileSync} = require('fs') as {
  readFileSync: (path: string, as: 'utf8') => string;
};

/**
 * React Native keeps its list of every view on screen in androidx.collection.
 * 1.4.0 to 1.4.2 can lose one that is still there once many have been removed,
 * which the splash does on every launch. Two snacks on Today and the one lost
 * was the navigation stack, so Settings opened on nothing. Fixed in 1.4.3.
 *
 * https://issuetracker.google.com/issues/352560465
 */
it('asks for an androidx.collection that does not lose views', () => {
  const gradle = readFileSync('android/app/build.gradle', 'utf8');
  const asked = /^\s*implementation\("androidx\.collection:collection:(\d+)\.(\d+)\.(\d+)"\)/m.exec(
    gradle,
  );
  const [major, minor, patch] = (asked ?? []).slice(1).map(Number);

  expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(1_004_003);
});
