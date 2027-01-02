# Scranly

A free, invite-only food and calorie tracker for iOS and Android. No adverts, no subscription.
React Native (bare CLI) + TypeScript. Product spec: `docs/PRD.md`.

## Agent skills

### Issue tracker

Issues live as GitHub issues on `kyeltech/Scranly_app`, driven by the `gh` CLI.
See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, each label named after itself. See `docs/agents/triage-labels.md`.

### Domain docs

Decisions live in `docs/adr/`, numbered and dated, written when a decision is actually made rather
than in advance. A decision that changes later gets an **amendment appended to its own ADR** — the
original reasoning stays readable, because why it was right then is part of why it changed. See
`docs/agents/domain.md`.

## Working rules

- **Architectural decisions are Kyel's.** Surface the options and what each costs; do not pick one.
- **Flag every third-party dependency before installing it** — what it is, why it is needed, what it costs.
- **Vertical slices only.** One seam, one failing test, the minimal code to pass it. Never all tests first.
- **Confirm the seams before writing any test** (`tdd` skill). No test at an unconfirmed seam.
- Every slice ships with unit tests. End-to-end flows are covered once there is a flow worth walking.
- **No network calls yet.** The food database runs on mocks until ADR-0010 is decided.
- **Do not commit.** Leave it to Kyel, and list what is uncommitted at the end of each chunk.
- **Nothing in this repository says who helped write it.** No `Co-Authored-By: Claude`, no
  `Claude-Session`, no "Generated with" line — in a commit message, a PR body or a file. The
  `.githooks/commit-msg` hook refuses them; a fresh clone turns it on with
  `git config core.hooksPath .githooks`. This cost a history rewrite and a force-push over master
  once already, to take one line out of one September commit.
- **The end-to-end suite runs before a push.** `.githooks/pre-push` refuses a branch whose
  Maestro run is missing or belongs to an older commit. `yarn e2e` runs the flows against the
  attached device and writes the receipt it reads. Same `core.hooksPath` switch as above.
- **The unit tests for a change run before it is committed.** `.githooks/prepare-commit-msg` runs
  every test that reaches a changed file, and refuses the commit if one fails or if no test reaches
  it. A change to config, a flow, a hook or a script runs the whole suite. Same `core.hooksPath`
  switch. Being reached by a test is not the same as being checked by one: new behaviour still needs
  its own.
- **Never `--no-verify`.** On a commit it does nothing: the tests sit in the one hook it cannot
  skip. On a push git does skip the check, so do not use it.
- **Light and dark, happy and unhappy.** Both themes, and the path where the read fails or the form
  is empty, not only the one where it works.
- Follow the design unless Kyel has said otherwise. The approved boards are the fixtures in
  `src/fixtures/`; `design/` holds the brand files.

## Decisions so far

| Area | Choice |
| --- | --- |
| Framework | React Native 0.87, bare CLI (not Expo), TypeScript |
| Theming | `src/theme.ts` — light and dark palettes read through `useTheme()`, follows the device setting |
| Typeface | Archivo, bundled and linked into both native projects |
| Vector drawing | `react-native-svg` (the ring, the trend chart, every icon) |
| Unit tests | Jest + `@testing-library/react-native` |
| End-to-end | Maestro, against the **Android emulator** — Maestro does not drive physical iOS devices and this app cannot run on an iOS simulator. Flows in `.maestro/` |
| Navigation | React Navigation, native stack, no tab bar — `docs/adr/0002-navigation.md` |
| Camera | `react-native-vision-camera`. One screen, three readers — `docs/adr/0003` |
| Reading a label | `@react-native-ml-kit/text-recognition`, on device. Parsing is in `src/readers/label.ts` and owes nothing to the OCR library |
| Reading a plate | **Not chosen.** `docs/adr/0009-plate-reader.md` is open |
| Persistence | MMKV (`react-native-mmkv`, built on Nitro) — `docs/adr/0007-onboarding-once.md`. One opener, and a store for each thing kept: setup, diary, foods, saved meals, weigh-ins, fasting |
| Where the data lives | **Not chosen.** `docs/adr/0010-where-the-data-lives.md` is open: the food database, the API and accounts all wait on it |
| The food database | Mocks in `src/fixtures/foods.ts`. What you log and what you create are real and on disk |

## Testing gotchas that cost an hour each

`@testing-library/react-native` 14 is async throughout, and the failures it gives are misleading:

- **`render()` returns a promise.** Without `await`, `screen` is empty and the error reads
  "render function has not been called", which points nowhere near the cause.
- **`fireEvent.press()` and `fireEvent.changeText()` return promises too.** Without `await`, the
  state update has not landed on the next line — and once one test fails this way, every later
  test in the file fails to find anything.
- **Never `await waitFor(async () => …)`.** The async callback leaves a promise running past the end
  of the test and poisons the next one. Wait on the screen, then read the store once.
- **The render result has `root`, not `UNSAFE_root`,** and `UNSAFE_getAllByType` is gone. To assert a
  prop that has no visible effect, walk `view.toJSON()`.
- It needs a peer package called `test-renderer`, which is not installed automatically.
- React Navigation and `react-native-screens` ship untranspiled ES modules, so they are listed in
  `transformIgnorePatterns` in `jest.config.js`. Adding another such library means adding it there.

## Native gotchas that cost a day each

- **MMKV 4 is `createMMKV({id})`,** not `new MMKV()`. It is built on Nitro, and Nitro's generated C++
  is version-coupled, so the pinned `react-native-nitro-modules` and what MMKV expects have to agree.
- **A missing pod used to fail silently.** `src/store/mmkv.ts` now reports why it could not open
  (`storeFailure()`), a dev-only strip shows it, and a write to a store that is not there is rejected
  rather than swallowed. The first version hid a missing pod for an entire build.
- **The iOS simulator cannot run this app.** ML Kit ships fat frameworks with no arm64-simulator
  slice, so CocoaPods writes `EXCLUDED_ARCHS[sdk=iphonesimulator*] = arm64` into
  `Pods-Scranly.debug.xcconfig` and an Apple-silicon simulator has nothing to run. **Build to a
  device from Xcode.** This is why there are no simulators in the scheme list; nothing is broken.
- **The Maestro suite therefore runs on Android.** Maestro's own README says physical iOS devices
  are not supported, and the line above rules out the simulator — so there is no iOS target for a
  flow, on a desk or in CI. The emulator runs the same JavaScript, navigation and stores, and the
  app id is `com.scranly` on both. It proves nothing iOS-native: the boot splash, the camera and
  the share sheet stay a device walk. Nor does it read a barcode: vision-camera's reader is iOS
  only, so on Android the scanner shows its drawn stand-in
  (`docs/adr/0013-barcodes-on-android.md`, open).

## A flow must not step round a bug

Twelve flows passed while the Android keyboard covered half of Quick add, because each of them
closed it before the next tap. `__tests__/flows.test.ts` now refuses the first two of these:

- **Leave the keyboard open.** `hideKeyboard` only where closing it is what is being tested, with a
  `# Closed on purpose` line above it saying why.
- **No step that is skipped when something is missing** (`when: visible`, `optional`). If it should
  be there, its absence is the failure.
- **Tap it, do not only assert it.** Maestro calls a button visible when the keyboard is over it. A
  tap is what finds out, because it lands on the keys.
- **Never write an assertion to match a known bug.** Fix it, or say it is open.
- **Name the meal when it matters.** Log food guesses the meal from the clock, so a flow that uses it
  walks a different Today after 10 pm. That hid a real fault all day: see `.maestro/reopens.yaml`.

Typing screens go through `src/ui/KeyboardRoom.tsx`: `<Screen lifts>`, or a sheet, and `FormScroll`.
Android does not resize the window for a keyboard any more, whatever the manifest says.

## Where things run

`jest`, `tsc` and `eslint` run anywhere. The iOS app needs real hardware (see above), so it is
built and walked from the Mac only — a cloud session cannot verify it, and should say so rather
than implying a screen was seen.

The Maestro suite needs an Android emulator, which is why `.github/workflows/e2e.yml` runs on a
hosted ubuntu runner: emulators need KVM, which GitHub's Linux runners have and their macOS
runners do not. Locally `yarn e2e` does the whole thing on the `Pixel_9_Pro` AVD — boots it
if it is not running, builds, installs and runs the flows.

In CI, `scripts/ready.sh` runs before the flows: it closes any part of Android that froze during
the boot and opens the app once. It never closes a box about Scranly; that fails the run.

Both build a **release** APK. A debug APK loads its JavaScript from Metro, so a flow run against
one tests whatever Metro is serving rather than what is checked out. Release carries its own
bundle, and `release` is signed with the debug keystore here, so it needs no secrets.

## Commands

Yarn 1 classic, pinned by `packageManager` in `package.json` — the lockfile is v1 and Yarn 4
cannot read it. Corepack picks the pinned version up on its own; without the pin it reaches for
the newest Yarn and every `yarn` command in this repo fails on the lockfile.

```sh
npm test              # jest
npm run lint          # eslint
npx tsc --noEmit      # typecheck
npm run ios:install   # cd ios && pod install — after any native dependency
npm run ios           # needs Xcode; a device, not a simulator
yarn flow .maestro/quick.yaml  # one flow, against a running Android emulator
yarn e2e              # the same suite, recording a pass for this commit (the pre-push gate)
```
