import React from 'react';
import {StyleSheet} from 'react-native';
import {fireEvent, render, screen, within} from '@testing-library/react-native';
import Today from './Today';
import {aNormalDay, anOverBudgetDay, aFreshDay} from '../fixtures/days';

// render() returns a promise in @testing-library/react-native 14 — without the
// await, `screen` is still empty when the assertions run.

describe('Today', () => {
  it('leads with what is left, not what has been eaten', async () => {
    await render(<Today day={aNormalDay} />);

    expect(screen.getByText('642')).toBeTruthy();
    expect(screen.getByText('kcal left')).toBeTruthy();
    // The eaten figure is there, but as context under the headline.
    expect(screen.getByText('1,188 of 1,830')).toBeTruthy();
  });

  it('goes negative past the budget rather than stopping at zero', async () => {
    await render(<Today day={anOverBudgetDay} />);

    expect(screen.getByText('−142')).toBeTruthy();
    expect(screen.getByText('kcal over')).toBeTruthy();
    expect(screen.queryByText('kcal left')).toBeNull();
  });

  it('keeps a big number inside the ring, with its minus sign', async () => {
    const wayOver = {...anOverBudgetDay, kcalEaten: 3045, kcalRemaining: -1215};
    await render(<Today day={wayOver} />);

    const figure = screen.getByText('\u22121,215');
    expect(StyleSheet.flatten(figure.props.style).fontSize).toBeLessThan(45);
    // The ring does not grow with the text size set on the phone, so nor can this.
    expect(figure.props.allowFontScaling).toBe(false);
  });

  it('talks about the week only when there is more than a day of it', async () => {
    const said = async (days: number, past = false) => {
      const view = await render(
        <Today day={{...anOverBudgetDay, past, weekNote: {kcal: 142, under: false, days}}} />,
      );
      const words = screen.getByText(/142 over$/);
      expect(words).toBeTruthy();
      const text = screen.getByTestId('week-note');
      const line = within(text).getByText(/you (are|were)/);
      const out = String(line.props.children[0]);
      await view.unmount();
      return out;
    };

    expect(await said(3)).toBe('This week you are');
    // Alone, the week is the day, and 'this week' was the same number twice.
    expect(await said(1)).toBe('Today you are');
    expect(await said(1, true)).toBe('That day you were');
  });

  it('offers the whole budget, not a zero, on a day with nothing logged', async () => {
    await render(<Today day={aFreshDay} />);

    expect(screen.getByText('1,830')).toBeTruthy();
    expect(screen.getByText('kcal to spend')).toBeTruthy();
    expect(screen.getByText('Nothing logged yet')).toBeTruthy();
  });

  // A scanned portion is a share of a pack, so its macros arrive as fractions:
  // 45 g of a 416 kcal cheddar is 11.417788461538462 g of protein.
  it('shows macros in whole grams, however long the number behind them is', async () => {
    const scanned = {
      ...aNormalDay,
      macros: aNormalDay.macros.map(macro =>
        macro.key === 'protein'
          ? {...macro, eatenG: 11.417788461538462, targetG: 146}
          : macro,
      ),
    };
    await render(<Today day={scanned} />);

    expect(screen.getByText('11 / 146g')).toBeTruthy();
  });

  it('does not call a macro over while the number shown is on target', async () => {
    const onTarget = {
      ...aNormalDay,
      macros: aNormalDay.macros.map(macro =>
        macro.key === 'protein' ? {...macro, eatenG: 146.3, targetG: 146} : macro,
      ),
    };
    await render(<Today day={onTarget} />);
    const colourOf = (text: string) =>
      StyleSheet.flatten(screen.getByText(text).props.style).color;

    // Carbs are well under on this day, so theirs is the ordinary colour.
    expect(colourOf('146 / 146g')).toBe(colourOf('142 / 188g'));
  });

  it('draws a gear on the way to Settings, not a target', async () => {
    await render(<Today day={aNormalDay} />);

    expect(
      within(screen.getByRole('button', {name: 'Settings'})).getByTestId('gear'),
    ).toBeTruthy();
  });

  it('reaches Weight and Settings from the header, since there is no tab bar', async () => {
    const onWeek = jest.fn();
    const onSettings = jest.fn();
    await render(
      <Today day={aNormalDay} onWeek={onWeek} onSettings={onSettings} />,
    );

    await fireEvent.press(screen.getByText('Weight'));
    await fireEvent.press(screen.getByLabelText('Settings'));

    expect(onWeek).toHaveBeenCalled();
    expect(onSettings).toHaveBeenCalled();
  });

  it('always offers both ways to log', async () => {
    await render(<Today day={aNormalDay} />);

    expect(screen.getByText('Scan')).toBeTruthy();
    expect(screen.getByText('Log food')).toBeTruthy();
    // The design puts a glyph on each: at arm's length the shapes are what
    // you aim at, not the words.
    expect(screen.getByTestId('icon-scan')).toBeTruthy();
    expect(screen.getByTestId('icon-log-food')).toBeTruthy();
  });
});

/**
 * The four sections, per PRD F2 — "foods grouped by meal", and flow 2's "Tap +
 * on a meal". Before this the screen showed one flat list and the meal was
 * written into `Root` as Lunch, so every food logged anywhere landed at lunch.
 * The section you tap is what decides it now.
 */
describe('the day, by meal', () => {
  const section = (name: string) => within(screen.getByTestId(`meal-${name}`));

  it('shows all four meals, in the order they are eaten', async () => {
    await render(<Today day={aNormalDay} />);

    expect(screen.getByText('Breakfast')).toBeTruthy();
    expect(screen.getByText('Lunch')).toBeTruthy();
    expect(screen.getByText('Dinner')).toBeTruthy();
    expect(screen.getByText('Snack')).toBeTruthy();
  });

  it('puts each food under its own meal', async () => {
    await render(<Today day={aNormalDay} />);

    expect(section('Breakfast').getByText('Porridge oats')).toBeTruthy();
    expect(section('Lunch').getByText('Basmati rice')).toBeTruthy();
    expect(section('Breakfast').queryByText('Basmati rice')).toBeNull();
  });

  it('shows what each meal came to, so you can see where the day went', async () => {
    await render(<Today day={aNormalDay} />);

    // 287 + 286 at lunch; nothing at dinner, said as a nought rather than a
    // blank, so the sections read as a column of figures.
    expect(section('Lunch').getByText('573')).toBeTruthy();
    expect(section('Dinner').getByText('0')).toBeTruthy();
  });

  it('keeps a meal with nothing in it, because its + is how you log to it', async () => {
    await render(<Today day={aNormalDay} />);

    expect(section('Dinner').getByLabelText('Add to Dinner')).toBeTruthy();
    expect(section('Dinner').getByText('Nothing yet')).toBeTruthy();
  });

  it('tells the logger which meal you tapped', async () => {
    const onLogFood = jest.fn();
    await render(<Today day={aNormalDay} onLogFood={onLogFood} />);

    await fireEvent.press(section('Dinner').getByLabelText('Add to Dinner'));

    expect(onLogFood).toHaveBeenCalledWith('Dinner');
  });

  it('leaves the bottom Log food button meaning no meal in particular', async () => {
    const onLogFood = jest.fn();
    await render(<Today day={aNormalDay} onLogFood={onLogFood} />);

    await fireEvent.press(screen.getByText('Log food'));

    expect(onLogFood).toHaveBeenCalledWith(undefined);
  });

  it('still offers the sections on a day with nothing logged at all', async () => {
    await render(<Today day={aFreshDay} />);

    // The starters shortcut is there too, above them — one does not replace
    // the other.
    expect(screen.getByText('Start with what you usually have')).toBeTruthy();
    expect(section('Breakfast').getByLabelText('Add to Breakfast')).toBeTruthy();
  });
});

