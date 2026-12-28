import React from 'react';
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryStore, memoryWeight} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';
import type {DiaryEntry} from '../domain/diary';

/**
 * What the app logs, read back off the screen.
 *
 * The scan tests checked the diary and the Today tests used round numbers, so
 * nothing put the two together: a weighed portion was saved correctly and then
 * shown as 11.417788461538462 g of protein. Every check passed and the screen
 * was unreadable. These walk whole journeys on awkward numbers and then read
 * everything drawn, so the next one does not need somebody to think of it.
 */

type Node = {type: string; props: Record<string, unknown>; children: (Node | string)[] | null};

/** Every piece of text drawn, joined the way a person reads it. */
function textsIn(node: Node | string | null): string[] {
  if (node === null || typeof node === 'string') {
    return [];
  }
  if (node.type === 'Text') {
    return [flat(node)];
  }
  return (node.children ?? []).flatMap(textsIn);
}

const flat = (node: Node | string): string =>
  typeof node === 'string' ? node : (node.children ?? []).map(flat).join('');

/** Every prop that is not a number where one belongs: a chart drawn at NaN. */
function brokenProps(node: Node | string | null): string[] {
  if (node === null || typeof node === 'string') {
    return [];
  }
  const here = Object.entries(node.props)
    .filter(([, value]) =>
      typeof value === 'number'
        ? !Number.isFinite(value)
        : typeof value === 'string' && /\bNaN\b|\bInfinity\b/.test(value),
    )
    .map(([name, value]) => `${node.type} ${name}=${String(value)}`);
  return [...here, ...(node.children ?? []).flatMap(brokenProps)];
}

/** Nothing on this screen shows more than two decimals, or a number that is not one. */
function expectReadable() {
  const drawn = screen.toJSON() as unknown as Node | Node[] | null;
  const roots = Array.isArray(drawn) ? drawn : [drawn];
  const texts = roots.flatMap(textsIn);
  // Guards the guard: an empty tree has nothing wrong with it.
  expect(texts.length).toBeGreaterThan(3);
  expect(
    texts.filter(text => /\d\.\d{3,}|\bNaN\b|\bInfinity\b|\bundefined\b/.test(text)),
  ).toEqual([]);
  expect(roots.flatMap(brokenProps)).toEqual([]);
}

const setUp = () => memoryStore({profile: kyel, goal: kyelsGoal});

const launch = async (element: React.ReactElement) => {
  await render(element);
  await waitFor(() =>
    expect(screen.queryByLabelText('Getting your day ready')).toBeNull(),
  );
};

const walkToMatch = async () => {
  for (const ms of [1500, 1500]) {
    await act(async () => {
      jest.advanceTimersByTime(ms);
    });
  }
  await screen.findByText('Mature Cheddar');
};

describe('numbers, as they are read', () => {
  it('stay readable from a scan, through a weighed portion, to Today', async () => {
    const diary = memoryDiary();
    await launch(<Root store={setUp()} diary={diary} initialRoute="Today" />);

    await fireEvent.press(screen.getByText('Scan'));
    await walkToMatch();
    expectReadable();

    await fireEvent.press(screen.getByLabelText('Change the serving'));
    expectReadable();

    await fireEvent.press(screen.getByText('Weigh it — enter grams'));
    await fireEvent.press(screen.getByLabelText('Edit amount'));
    await fireEvent.changeText(screen.getByLabelText('Amount in grams'), '37');
    expectReadable();
    await fireEvent.press(screen.getByText('Save this portion'));

    await waitFor(() => expect(screen.getByText('37 g')).toBeTruthy());
    // The premise: what was saved really is an awkward number.
    const [entry] = await diary.read();
    expect(Number.isInteger(entry.proteinG)).toBe(false);
    expectReadable();
  });

  it('stay readable when a day adds up several fractions', async () => {
    // 0.1 + 0.2 is 0.30000000000000004, and a day is a long way of doing that.
    const entries: DiaryEntry[] = [0.1, 0.2, 11.417788461538462].map((g, i) => ({
      id: `e${i}`,
      date: '2026-09-16',
      name: `Food ${i}`,
      portion: '45 g',
      kcal: 187,
      proteinG: g,
      carbsG: g,
      fatG: g,
      fibreG: g,
      meal: 'Lunch',
    }));
    await launch(
      <Root store={setUp()} diary={memoryDiary(entries)} initialRoute="Today" />,
    );

    expect(screen.getByText('Food 2')).toBeTruthy();
    expectReadable();
  });

  it('stay readable on a food opened from the list', async () => {
    await launch(<Root store={setUp()} diary={memoryDiary()} initialRoute="Today" />);

    await fireEvent.press(screen.getByText('Log food'));
    expectReadable();
    await fireEvent.changeText(screen.getByLabelText('Search foods and brands'), 'oats');
    await fireEvent.press(screen.getByText('Porridge oats'));
    expectReadable();
  });

  it.each([1, 2, 6, 8, 30])('stay readable on Weight after %i weigh-ins', async count => {
    const weighIns = Array.from({length: count}, (_, i) => ({
      date: new Date(Date.UTC(2026, 8, 16 - (count - 1 - i))).toISOString().slice(0, 10),
      kg: 83 - i * 0.07,
    }));
    await launch(
      <Root
        store={setUp()}
        diary={memoryDiary()}
        weight={memoryWeight(weighIns)}
        initialRoute="Weight"
      />,
    );

    expect(screen.getByText('On-pace line')).toBeTruthy();
    // A verdict from the eighth morning, and only the wait for one before it.
    expect(screen.queryByText('Too early to call') === null).toBe(count > 7);
    expectReadable();
  });
});
