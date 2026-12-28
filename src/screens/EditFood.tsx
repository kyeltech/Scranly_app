import React, {useState} from 'react';
import {Text, View} from 'react-native';
import {DeleteButton, Problem} from '../ui/SheetPage';
import {useAttempt} from '../ui/useAttempt';
import {Button, Field, Header, Screen, useActionBarInset} from '../ui';
import {FormScroll, leaving} from '../ui/KeyboardRoom';
import {correctFood} from '../domain/food';
import type {FoodItem, NewFood} from '../domain/food';
import {toForm} from '../domain/portion';
import {type as type_, useTheme} from '../theme';

import {editFood as styles, savedMeal} from '../styles';

/** '6 times', as it reads in a sentence. */
export const times = (n: number) => (n === 1 ? 'The one time' : `The ${n} times`);

/** Left blank, these are not known, which is not the same as none. */
const OPTIONAL: (keyof NewFood)[] = ['brand', 'fibreG', 'sugarsG', 'satFatG', 'saltG'];

/** A food kept on the phone, corrected or removed. Past days keep what they said. */
export default function EditFood({
  food,
  logged,
  uses,
  onSave,
  onRemove,
  onBack,
}: {
  food: FoodItem;
  /** How many times it is in the diary. */
  logged: number;
  /** How many saved meals link to it. */
  uses: number;
  /** Rejects when it could not be saved, and this screen says so. */
  onSave?: (next: FoodItem) => Promise<void>;
  onRemove?: () => void;
  onBack?: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const [form, setForm] = useState<NewFood>(() => toForm(food));
  const [focus, setFocus] = useState<keyof NewFood | undefined>();
  const {failed, attempt} = useAttempt<'save'>();
  const next = correctFood(food, form);

  const field = (key: keyof NewFood, label: string, suffix?: string) => (
    <Field
      label={label}
      shape="sheet"
      value={form[key]}
      onChangeText={text => setForm(current => ({...current, [key]: text}))}
      suffix={suffix}
      // A food sold by the glass has no grams to show. Blank keeps what it has.
      placeholder={
        key === 'servingG' ? food.portion : OPTIONAL.includes(key) ? 'Optional' : '0'
      }
      keyboardType={suffix ? 'decimal-pad' : 'default'}
      invalid={(key === 'name' || key === 'kcal') && form[key].trim() === ''}
      focused={focus === key}
      onFocus={() => setFocus(key)}
      onBlur={() => setFocus(undefined)}
    />
  );

  return (
    <Screen lifts insetBottom={false}>
      <Header title="Edit food" onBack={onBack} />
      <FormScroll
        covered={78 + barInset}
        contentContainerStyle={[styles.body, {paddingBottom: 116 + barInset}]}>
        <Text style={[styles.lede, {color: t.textMuted}]}>
          {logged === 0
            ? 'Changing these changes the food from now on.'
            : `Changing these changes the food from now on. ${times(logged)} you have already logged it keep${logged === 1 ? 's' : ''} the numbers ${logged === 1 ? 'it was' : 'they were'} logged with.`}
        </Text>
        <View style={styles.row}>{field('name', 'NAME')}</View>
        <View style={styles.row}>
          {field('brand', 'BRAND')}
          {field('servingG', 'SERVING', 'g')}
        </View>
        <View style={styles.row}>{field('kcal', 'CALORIES', 'kcal')}</View>
        <View style={styles.row}>
          {field('proteinG', 'PROTEIN', 'g')}
          {field('carbsG', 'CARBS', 'g')}
          {field('fatG', 'FAT', 'g')}
        </View>
        <View style={styles.row}>
          {field('fibreG', 'FIBRE', 'g')}
          {field('sugarsG', 'SUGARS', 'g')}
        </View>
        <View style={styles.row}>
          {field('satFatG', 'SATURATED FAT', 'g')}
          {field('saltG', 'SALT', 'g')}
        </View>
        {uses > 0 ? (
          <View style={[styles.uses, {backgroundColor: t.fill}]}>
            <Text style={[type_.caption, styles.usesText, {color: t.text}]}>
              {`${uses} saved ${uses === 1 ? 'meal uses' : 'meals use'} this food and will show the new numbers. Days you have already logged won’t change.`}
            </Text>
          </View>
        ) : null}
        <View style={styles.remove}>
          <DeleteButton label="Remove this food" onPress={leaving(onRemove)} />
        </View>
        {failed ? (
          <Problem>That did not save, so nothing has changed. Your edit is still here.</Problem>
        ) : null}
      </FormScroll>
      <View
        style={[
          savedMeal.actions,
          {backgroundColor: t.bg, borderTopColor: t.line, paddingBottom: barInset},
        ]}>
        <Button
          label={failed ? 'Try again' : 'Save changes'}
          disabled={next === undefined}
          onPress={() => {
            attempt('save', onSave && next ? () => onSave(next) : undefined);
          }}
        />
      </View>
    </Screen>
  );
}
