export {}; // a module, so the declarations below stay in this file

/*
 * Node's own modules, reached through `require` and typed here rather than by
 * adding `@types/node` — the same reason as committrailers.test.ts.
 */
type Bytes = {toString: (encoding: string) => string};
const {execFileSync} = require('child_process') as {
  execFileSync: (file: string, args: string[], opts: object) => Bytes;
};
const {readFileSync} = require('fs') as {
  readFileSync: (path: string) => Bytes;
};

/**
 * The other way this repository ends up saying who helped write it.
 *
 * The commit-msg hook watches messages. Nothing was watching the files, and a
 * run of app icons went in carrying a `caBX` chunk — C2PA content credentials,
 * 5.7 KB a file — naming the assistant that produced them. They were merged
 * before anyone looked inside the bytes, because a PNG diff shows a picture.
 *
 * An image is not only its pixels. This reads the files.
 */

/** Binary assets ship as-is, so whatever is inside them ships too. */
const BINARY = /\.(png|jpe?g|webp|gif|pdf|mp4|mov|ttf|otf)$/i;

/**
 * Markers, as bytes. Written in pieces so that this file — which is itself a
 * tracked file — cannot match its own rule.
 */
const MARKERS = ['ca' + 'BX', 'Cla' + 'ude', 'Anth' + 'ropic', 'C2' + 'PA'];

const tracked = (): string[] =>
  execFileSync('git', ['ls-files', '-z'], {maxBuffer: 64 * 1024 * 1024})
    .toString('utf8')
    .split('\0')
    .filter(Boolean);

describe('tracked assets', () => {
  it('carry no provenance metadata', () => {
    const offenders: string[] = [];

    for (const path of tracked().filter(p => BINARY.test(p))) {
      const bytes = readFileSync(path).toString('latin1');
      const found = MARKERS.filter(marker => bytes.includes(marker));
      if (found.length > 0) {
        offenders.push(`${path} — ${found.join(', ')}`);
      }
    }

    // Named, so the fix is obvious: strip the chunk, keep the pixels.
    expect(offenders).toEqual([]);
  });
});
