/**
 * Correcting a portion the photo guessed.
 *
 * The screen the design promises when it says a plate reading is "a starting
 * guess — correct one and Scranly remembers it". Its controls had never been
 * pressed: the stepper, the presets and the save.
 */
import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import PortionEdit from './PortionEdit';
import type {Product} from '../readers/product';

/** A scanned pot, the shape the serving sheet hands over. */
const yoghurt: Product = {
  barcode: '7310130004643',
  name: 'Greek style yoghurt',
  brand: 'Lindahls',
  kcal: 60,
  proteinG: 10,
  carbsG: 4,
  fatG: 0.2,
  serving: {grams: 150, kcal: 90},
};

describe('PortionEdit', () => {
  it('opens on the number the photo guessed, and says it was a guess', async () => {
    await render(<PortionEdit guessG={150} />);

    expect(screen.getByText('The photo guessed 150 g')).toBeTruthy();
  });

  it('steps up and down in fives', async () => {
    await render(<PortionEdit guessG={150} />);

    await fireEvent.press(screen.getByLabelText('More'));
    expect(screen.getByText('155')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Less'));
    await fireEvent.press(screen.getByLabelText('Less'));
    expect(screen.getByText('145')).toBeTruthy();
  });

  it('will not step below nothing', async () => {
    // Negative grams is not a portion, and a stepper is easy to lean on.
    await render(<PortionEdit guessG={5} />);

    await fireEvent.press(screen.getByLabelText('Less'));
    await fireEvent.press(screen.getByLabelText('Less'));
    await fireEvent.press(screen.getByLabelText('Less'));

    // The figure and the live kcal both read 0, which is the point.
    expect(screen.getAllByText('0').length).toBeGreaterThan(0);
    expect(screen.queryByText('-5')).toBeNull();
    expect(screen.queryByText('-10')).toBeNull();
  });

  it('jumps to a preset, and marks it as the one chosen', async () => {
    await render(<PortionEdit guessG={150} />);

    await fireEvent.press(screen.getByText('200 g'));

    // The figure follows the preset...
    expect(screen.getByText('200')).toBeTruthy();
    // ...and that chip, not another, reports itself selected to a screen reader.
    expect(screen.getByRole('button', {name: '200 g'}).props.accessibilityState)
      .toMatchObject({selected: true});
    expect(screen.getByRole('button', {name: '150 g'}).props.accessibilityState)
      .toMatchObject({selected: false});
  });

  it('recomputes the calories as the portion changes', async () => {
    await render(<PortionEdit guessG={150} />);
    expect(screen.getByText('261')).toBeTruthy();

    await fireEvent.press(screen.getByText('100 g'));
    // 261 kcal at 150 g is 1.74 per gram, so 100 g is 174.
    expect(screen.getByText('174')).toBeTruthy();
  });

  it('hands the corrected number back, not the guess', async () => {
    const onSave = jest.fn();
    await render(<PortionEdit guessG={150} onSave={onSave} />);

    await fireEvent.press(screen.getByLabelText('More'));
    await fireEvent.press(screen.getByText('Save this portion'));

    expect(onSave).toHaveBeenCalledWith(155);
  });

  describe('given the product that was scanned', () => {
    it('puts that product in the header, not the fixture', async () => {
      // The bug this comes from: every scan showed the chicken the screen was
      // drawn with, because nothing ever passed the scanned product in.
      await render(<PortionEdit product={yoghurt} />);

      expect(screen.getByText('Greek style yoghurt')).toBeTruthy();
      expect(screen.queryByText('Chicken thigh, grilled')).toBeNull();
    });

    it('counts that product, not the fixture', async () => {
      // The quieter half of the same bug: the calories were chicken's too.
      // 60 kcal per 100 g, so a 150 g pot is 90.
      await render(<PortionEdit product={yoghurt} />);

      expect(screen.getByText('90')).toBeTruthy();
      expect(screen.queryByText('261')).toBeNull();
    });

    it('opens on the pack serving and says that is where it came from', async () => {
      await render(<PortionEdit product={yoghurt} />);

      expect(screen.getByText('150')).toBeTruthy();
      expect(screen.getByText('The pack says 150 g')).toBeTruthy();
      expect(screen.queryByText(/photo guessed/)).toBeNull();
    });

    it('offers whole pots as chips, so a tub is one tap', async () => {
      await render(<PortionEdit product={yoghurt} />);

      await fireEvent.press(screen.getByText('450 g'));

      // Three pots. The stepper would have been sixty presses.
      expect(screen.getByText('450')).toBeTruthy();
    });
  });

  describe('typing the amount', () => {
    it('opens a keyboard on the number itself', async () => {
      await render(<PortionEdit guessG={150} />);

      await fireEvent.press(screen.getByLabelText('Edit amount'));

      expect(screen.getByTestId('amount-input')).toBeTruthy();
    });

    it('takes the typed amount', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await fireEvent.press(screen.getByLabelText('Edit amount'));
      await fireEvent.changeText(screen.getByTestId('amount-input'), '450');
      await fireEvent(screen.getByTestId('amount-input'), 'submitEditing');

      expect(screen.getByText('450')).toBeTruthy();
      await fireEvent.press(screen.getByText('Save this portion'));
      expect(onSave).toHaveBeenCalledWith(450);
    });

    it('ignores anything that is not a number', async () => {
      // A numeric keyboard still offers punctuation, and some offer a paste.
      await render(<PortionEdit guessG={150} />);

      await fireEvent.press(screen.getByLabelText('Edit amount'));
      await fireEvent.changeText(screen.getByTestId('amount-input'), '4a5-0.');
      await fireEvent(screen.getByTestId('amount-input'), 'submitEditing');

      expect(screen.getByText('450')).toBeTruthy();
    });

    it('keeps the last good amount when the field is left empty', async () => {
      await render(<PortionEdit guessG={150} />);

      await fireEvent.press(screen.getByLabelText('Edit amount'));
      await fireEvent.changeText(screen.getByTestId('amount-input'), '');
      await fireEvent(screen.getByTestId('amount-input'), 'submitEditing');

      // Clearing the field is how you start typing, not a request for nothing.
      expect(screen.getByText('150')).toBeTruthy();
    });
  });

  describe('leaving the field without closing it', () => {
    // An iPhone's number pad has no Done key, and tapping a button does not
    // take the focus away. So these are the ordinary way out, not the odd one.
    const typeIn = async (text: string) => {
      await fireEvent.press(screen.getByLabelText('Edit amount'));
      await fireEvent.changeText(screen.getByTestId('amount-input'), text);
    };

    it('saves what was typed, not what was there before', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await typeIn('450');
      await fireEvent.press(screen.getByText('Save this portion'));

      expect(onSave).toHaveBeenCalledWith(450);
    });

    it('counts the calories as you type', async () => {
      await render(<PortionEdit product={yoghurt} />);

      await typeIn('450');

      // 60 kcal per 100 g.
      expect(screen.getByText('270')).toBeTruthy();
    });

    it('keeps the typed amount when the unit changes', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await typeIn('450');
      await fireEvent.press(screen.getByRole('button', {name: 'Ounces'}));
      await fireEvent.press(screen.getByText('Save this portion'));

      expect(onSave).toHaveBeenCalledWith(450);
    });

    it('lets a chip win over a half-typed number', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await typeIn('45');
      await fireEvent.press(screen.getByText('200 g'));
      await fireEvent.press(screen.getByText('Save this portion'));

      expect(onSave).toHaveBeenCalledWith(200);
    });

    it('steps from the typed number', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await typeIn('450');
      await fireEvent.press(screen.getByLabelText('More'));
      await fireEvent.press(screen.getByText('Save this portion'));

      expect(onSave).toHaveBeenCalledWith(455);
    });
  });

  describe('switching units', () => {
    it('settles on ounces, and says the same amount in them', async () => {
      // The complaint: the tabs looked like controls and behaved like a label.
      await render(<PortionEdit guessG={150} />);

      await fireEvent.press(screen.getByRole('button', {name: 'Ounces'}));

      expect(screen.getByRole('button', {name: 'Ounces'}).props.accessibilityState)
        .toMatchObject({selected: true});
      // 150 g is 5.3 oz. The portion has not changed, only the words.
      expect(screen.getByText('5.3')).toBeTruthy();
      expect(screen.getByText('oz')).toBeTruthy();
    });

    it('still logs grams, whatever unit was on screen', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await fireEvent.press(screen.getByRole('button', {name: 'Ounces'}));
      await fireEvent.press(screen.getByText('Save this portion'));

      // The diary counts grams. An ounce is a way of saying one.
      expect(onSave).toHaveBeenCalledWith(150);
    });

    it('takes an amount typed in ounces and stores the grams', async () => {
      const onSave = jest.fn();
      await render(<PortionEdit guessG={150} onSave={onSave} />);

      await fireEvent.press(screen.getByRole('button', {name: 'Ounces'}));
      await fireEvent.press(screen.getByLabelText('Edit amount'));
      await fireEvent.changeText(screen.getByTestId('amount-input'), '8');
      await fireEvent(screen.getByTestId('amount-input'), 'submitEditing');
      await fireEvent.press(screen.getByText('Save this portion'));

      // 8 oz is 226.796 g.
      expect(onSave).toHaveBeenCalledWith(227);
    });

    it('counts a pack serving as one piece', async () => {
      await render(<PortionEdit product={yoghurt} />);

      await fireEvent.press(screen.getByRole('button', {name: 'Pieces'}));

      // One 150 g pot.
      expect(screen.getByText('1')).toBeTruthy();
      expect(screen.getByText('pcs')).toBeTruthy();
    });

    it('does not offer pieces when no pack says what a piece is', async () => {
      // A piece of a food nobody weighed is not a unit, it is a guess.
      await render(<PortionEdit guessG={150} />);

      expect(screen.getByRole('button', {name: 'Grams'})).toBeTruthy();
      expect(screen.getByRole('button', {name: 'Ounces'})).toBeTruthy();
      expect(screen.queryByRole('button', {name: 'Pieces'})).toBeNull();
    });
  });

  it('lifts the sheet clear of the keyboard', async () => {
    // Asserted as a prop, like the other keyboard guards: the effect needs a
    // real keyboard, so there is nothing here to press. The bug it pins is a
    // field at the bottom of the screen typed into behind the keyboard.
    await render(<PortionEdit guessG={150} />);

    expect(screen.getByTestId('sheet-lift')).toBeTruthy();
  });

  it('closes from the viewfinder without saving', async () => {
    const onClose = jest.fn();
    const onSave = jest.fn();
    await render(<PortionEdit onClose={onClose} onSave={onSave} />);

    await fireEvent.press(screen.getByLabelText('Close'));

    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
