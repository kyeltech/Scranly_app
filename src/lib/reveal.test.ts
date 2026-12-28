import {reveal} from './reveal';

const view = {offset: 100, height: 400, covered: 0};

describe('bringing a box back into view', () => {
  it('leaves the scroll alone when the box can already be seen', () => {
    expect(reveal({top: 200, height: 50}, view)).toBeUndefined();
  });

  it('scrolls down to one the keyboard pushed off the bottom', () => {
    // Its foot is at 750, with 16 to spare, in a window 400 tall.
    expect(reveal({top: 700, height: 50}, view)).toBe(366);
  });

  it('counts a button laid over the bottom of the page as not in view', () => {
    expect(reveal({top: 400, height: 50}, view)).toBeUndefined();
    expect(reveal({top: 400, height: 50}, {...view, covered: 90})).toBe(156);
  });

  it('scrolls up to one off the top, and to its label', () => {
    expect(reveal({top: 90, height: 50}, view)).toBe(50);
    expect(reveal({top: 10, height: 50}, view)).toBe(0);
  });

  it('keeps the top of a box too tall to fit', () => {
    expect(reveal({top: 700, height: 500}, view)).toBe(660);
  });
});
