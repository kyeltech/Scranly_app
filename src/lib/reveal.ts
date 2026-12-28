/** Room left under a box, and over it for the label it sits beneath. */
const UNDER = 16;
const OVER = 40;

/**
 * Where to scroll so a box can be seen, or undefined when it already can.
 *
 * `covered` is how much of the bottom has a button laid over it: a box behind
 * that is inside the page and still out of sight.
 */
export function reveal(
  box: {top: number; height: number},
  view: {offset: number; height: number; covered: number},
): number | undefined {
  const highest = Math.max(0, box.top - OVER);
  const lowest = box.top + box.height + UNDER - (view.height - view.covered);
  if (view.offset < lowest) {
    return Math.min(lowest, highest);
  }
  return view.offset > box.top ? highest : undefined;
}
