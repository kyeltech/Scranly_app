/**
 * The dark theme has its own regressions, and they are invisible to every
 * other test in here: Jest renders light unless told otherwise, so a colour
 * that inverts when it should not passes everywhere else.
 */
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: () => 'dark',
}));

import React from 'react';
import {processColor, StyleSheet} from 'react-native';
import {render, screen} from '@testing-library/react-native';
import Today from './Today';
import ServingGuide from './ServingGuide';
import ComingSoon from './ComingSoon';
import FailureSheet from './scan/FailureSheet';
import UpdateNotice from '../components/UpdateNotice';
import {food} from '../domain/food';
import {aFreshDay, aNormalDay, anOverBudgetDay} from '../fixtures/days';
import FastCard from '../components/FastCard';
import {palettes} from '../theme';

const dark = palettes.dark;

function backgroundOf(name: string) {
  const node = screen.getByRole('button', {name});
  return StyleSheet.flatten(node.props.style).backgroundColor;
}

describe('Today in the dark', () => {
  it('keeps Scan a bordered surface rather than inverting it to near-white', async () => {
    await render(<Today day={aNormalDay} />);

    // The chip colours invert between themes, and a selected chip should. This
    // button must not: inverted it is a white slab beside the lime one.
    expect(backgroundOf('Scan')).toBe(dark.secondaryButton.bg);
    expect(backgroundOf('Scan')).not.toBe(dark.chipOnBg);
  });

  it('leaves Log food lime in both themes', async () => {
    await render(<Today day={aNormalDay} />);
    expect(backgroundOf('Log food')).toBe('#C2F24D');
  });
});

/**
 * The two Today variants, in the dark. Both were built from the light boards
 * and their dark colours never checked — which is how the Scan button came to
 * be a white slab. Every value below is read off the dark board.
 */
function textColour(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style).color;
}

/** react-native-svg normalises a colour prop to a processed int, so match that. */
function strokeOf(node: {props: {stroke?: {payload?: number} | string}}) {
  const stroke = node.props.stroke;
  return typeof stroke === 'object' ? stroke?.payload : stroke;
}

describe('A day over budget, in the dark', () => {
  it('turns the figure and its caption red, not the plain body colour', async () => {
    await render(<Today day={anOverBudgetDay} />);

    expect(textColour('\u2212142')).toBe(dark.status.over);
    expect(textColour('kcal over')).toBe(dark.status.over);
  });

  it('draws the overflow over a pale full lap, so being past has a size', async () => {
    await render(<Today day={anOverBudgetDay} />);

    // A colour alone cannot say how far past; the second arc's length does.
    const arcs = screen.getAllByTestId('ring-arc');
    expect(arcs).toHaveLength(2);
    expect(strokeOf(arcs[0])).toBe(processColor(dark.status.overSoft));
    expect(strokeOf(arcs[1])).toBe(processColor(dark.status.over));
  });

  it('colours the week figure, because that word is the whole point of the pill', async () => {
    await render(<Today day={anOverBudgetDay} />);

    // Green inside a red day: the week is still under, and the pill says so.
    expect(textColour('320 under')).toBe(dark.status.under);
  });
});

describe('A day with nothing logged, in the dark', () => {
  it('keeps the caption muted — a full budget is not an achievement yet', async () => {
    await render(<Today day={aFreshDay} />);

    expect(textColour('kcal to spend')).toBe(dark.textMuted);
    expect(textColour('Nothing logged yet')).toBe(dark.textMuted);
  });

  it('draws the track and no arc at all', async () => {
    await render(<Today day={aFreshDay} />);
    expect(screen.queryAllByTestId('ring-arc')).toHaveLength(0);
  });

  it('offers the starters rather than an empty list', async () => {
    await render(<Today day={aFreshDay} />);
    expect(screen.getByText('Start with what you usually have')).toBeTruthy();
    expect(screen.getByLabelText('Log Porridge oats')).toBeTruthy();
  });
});

/**
 * The meal sections, in the dark.
 *
 * Four of these + buttons sit on every day, so they are deliberately the
 * surface fill rather than the lime of the starter rows — and a fill that
 * inverted would be four white discs down a dark screen.
 */
describe('the meal sections, in the dark', () => {
  it('keeps each meal + a surface disc rather than inverting it', async () => {
    await render(<Today day={aNormalDay} />);

    expect(backgroundOf('Add to Breakfast')).toBe(dark.fill);
    expect(backgroundOf('Add to Snack')).toBe(dark.fill);
  });

  it('stays legible on a meal with nothing in it', async () => {
    await render(<Today day={aNormalDay} />);

    const [nothing] = screen.getAllByText('Nothing yet');
    expect(StyleSheet.flatten(nothing.props.style).color).toBe(dark.textMuted);
  });
});

/**
 * The serving guide, in the dark. The drawings are strokes in the text colour
 * rather than fixed black, and the lime that marks what is being measured is
 * the bright one here — the deeper lime it uses in the light would sink.
 */
describe('the serving guide, in the dark', () => {
  const almonds = food({
    id: 'off-1',
    name: 'Almonds',
    portion: '100 g',
    portionG: 100,
    kcal: 597,
    proteinG: 21.2,
    carbsG: 9.1,
    fatG: 49.9,
    source: {from: 'Open Food Facts', category: 'Whole almonds'},
  });

  it('keeps the caveat on its own surface rather than on the sheet', async () => {
    await render(<ServingGuide food={almonds} />);

    const caveat = screen.getByText(/British Nutrition Foundation/);
    expect(StyleSheet.flatten(caveat.props.style).color).toBe(dark.caveat.text);
  });

  it('draws the measure in the text colour, so it is not a black shape on a dark card', async () => {
    const view = await render(<ServingGuide food={almonds} />);

    expect(JSON.stringify(view.toJSON())).toContain(dark.text);
  });
});

/** The coming soon sheet, in the dark — a lifted surface, not an inverted one. */
describe('coming soon, in the dark', () => {
  it('sets the sheet on the dark surface and keeps the text readable', async () => {
    await render(<ComingSoon title="Saved meals" body="Not built yet." />);

    const title = screen.getByText('Saved meals');
    expect(StyleSheet.flatten(title.props.style).color).toBe(dark.text);
  });
});

describe('A failure in the dark', () => {
  it('keeps the warning tile a pale ground with a red glyph, not a red slab', async () => {
    await render(
      <FailureSheet failure={{code: 'offline'}} on={{retry: jest.fn(), typeItIn: jest.fn()}} />,
    );

    // The tile is the one fixed part of every variant. On dark its ground is
    // the dark palette's own, not the light one's and not the sheet's — a tile
    // the same colour as the sheet is no tile at all.
    const tile = screen.getByTestId('failure-tile');
    expect(StyleSheet.flatten(tile.props.style).backgroundColor).toBe(dark.verdict.fast);
    expect(StyleSheet.flatten(tile.props.style).backgroundColor).not.toBe(dark.bg);
  });

  it('leaves the way out lime and the ghost a surface, as in the light', async () => {
    await render(
      <FailureSheet failure={{code: 'offline'}} on={{retry: jest.fn(), typeItIn: jest.fn()}} />,
    );

    expect(backgroundOf('Try again')).toBe('#C2F24D');
    expect(backgroundOf('Type the food in instead')).toBe(dark.fill);
  });
});

describe('the update notice in the dark', () => {
  it('keeps the deadline on the dark warm ground, not the light one', async () => {
    await render(
      <UpdateNotice
        notice={{
          kind: 'deadline',
          line: 'This build stops working on 13 February',
          sub: 'Open TestFlight for the newest one',
        }}
      />,
    );

    const row = screen.getByLabelText(
      'This build stops working on 13 February. Open TestFlight for the newest one',
    );
    expect(StyleSheet.flatten(row.props.style).backgroundColor).toBe(dark.caveat.bg);
  });

  it('keeps the signpost a surface, so it does not read as a warning', async () => {
    // The whole point of the three tones is that only one of them is alarming.
    await render(
      <UpdateNotice
        notice={{kind: 'signpost', line: 'Get the newest build', sub: 'New ones land in TestFlight'}}
      />,
    );

    const row = screen.getByLabelText('Get the newest build. New ones land in TestFlight');
    expect(StyleSheet.flatten(row.props.style).backgroundColor).toBe(dark.fill);
    expect(StyleSheet.flatten(row.props.style).backgroundColor).not.toBe(dark.verdict.fast);
  });
});

describe('the fasting card in the dark', () => {
  it('turns End over with the theme, and leaves Start lime', async () => {
    const view = await render(
      <FastCard card={{kind: 'running', title: 'Fasting', sub: '', part: 0.5}} />,
    );
    expect(backgroundOf('End fast')).toBe(dark.chipOnBg);
    await view.rerender(<FastCard card={{kind: 'idle', title: 'Not fasting', sub: ''}} />);
    expect(backgroundOf('Start fast')).toBe('#C2F24D');
  });
});
