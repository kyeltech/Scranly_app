import {sizeToFit} from './fit';

/** The room inside the ring, at the height the number sits. */
const ROOM = 138;

describe('a number that has to fit where it is put', () => {
  it('stays full size when it already does', () => {
    expect(sizeToFit('642', ROOM, 54)).toBe(54);
    expect(sizeToFit('1,830', ROOM, 54)).toBe(54);
    expect(sizeToFit('\u2212142', ROOM, 54)).toBe(54);
  });

  it('comes down until it does, minus sign and all', () => {
    // Measured in Archivo Bold: at 54 this one is 168 wide, and ran into the ring.
    expect(sizeToFit('\u22121,215', ROOM, 54)).toBe(43);
    expect(sizeToFit('\u221212,345', ROOM, 54)).toBe(37);
  });
});
