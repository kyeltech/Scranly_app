import React, {useState} from 'react';
import {View} from 'react-native';
import SheetPage from '../ui/SheetPage';
import AmountPicker from '../ui/AmountPicker';
import Totals from '../ui/Totals';
import {Button} from '../ui';
import type {FoodItem} from '../domain/food';
import {amountsFor} from '../domain/logged';
import type {Measure} from '../domain/logged';

import {mealAmount as styles} from '../styles';

/** How much of one food goes into the meal. */
export default function MealAmount({
  name,
  inMeal,
  amount,
  at,
  onUse,
  onClose,
}: {
  name: string;
  /** The meal's own name. Blank until it has been given one. */
  inMeal: string;
  amount: Measure;
  /** The food at another amount, for the numbers as they move. */
  at: (value: number) => FoodItem | undefined;
  onUse?: (value: number) => void;
  onClose?: () => void;
}) {
  const [value, setValue] = useState(amount.value);
  const food = value > 0 ? at(value) : undefined;
  return (
    <SheetPage title={name} sub={`In ${inMeal.trim() || 'this meal'}`} onClose={onClose}>
      <AmountPicker
        value={value}
        onChange={setValue}
        presets={amountsFor(amount.value)}
        ml={amount.unit === 'ml'}
      />
      <Totals of={food ?? {kcal: 0, proteinG: 0, carbsG: 0, fatG: 0}} />
      <View style={styles.actions}>
        <Button
          label={food ? 'Use this amount' : 'Choose an amount'}
          disabled={food === undefined}
          onPress={() => onUse?.(value)}
        />
      </View>
    </SheetPage>
  );
}
