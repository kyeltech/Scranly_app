import React, {useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {DeleteButton, Problem} from '../ui/SheetPage';
import Totals from '../ui/Totals';
import {useAttempt} from '../ui/useAttempt';
import {Button, Field, Header, Screen, useActionBarInset} from '../ui';
import {FormScroll, leaving} from '../ui/KeyboardRoom';
import {Close, Plus} from '../ui/icons';
import type {MealFoods} from '../domain/meals';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {mealForm as styles, savedMeal} from '../styles';

/** Make a meal, or change one. The amounts and the picking are screens of their own. */
export default function MealForm({
  meal,
  isNew,
  fixed,
  onName,
  onAdd,
  onAmount,
  onTakeOut,
  onSave,
  onDelete,
  onBack,
}: {
  /** As it would be if it were saved now. */
  meal: MealFoods;
  isNew: boolean;
  /** Foods that never said what they weigh, so their amount cannot be changed. */
  fixed: string[];
  onName?: (next: string) => void;
  onAdd?: () => void;
  onAmount?: (foodId: string) => void;
  onTakeOut?: (foodId: string) => void;
  /** Rejects when it could not be saved, and this screen says so. */
  onSave?: () => Promise<void>;
  onDelete?: () => void;
  onBack?: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const [focused, setFocused] = useState(false);
  const {failed, attempt} = useAttempt<'save'>();

  const empty = meal.foods.length === 0;
  const nameless = meal.name.trim() === '';
  // Not while there is nothing to name: that is just the start of the form.
  const nag = nameless && !empty;

  return (
    <Screen lifts insetBottom={false}>
      <Header title={isNew ? 'Make a meal' : 'Edit meal'} onBack={onBack} />
      <FormScroll
        covered={78 + barInset}
        contentContainerStyle={[styles.body, {paddingBottom: 116 + barInset}]}>
        <View style={styles.name}>
          <Field
            label="NAME"
            shape="sheet"
            value={meal.name}
            onChangeText={onName}
            placeholder="Such as Usual breakfast"
            focused={focused}
            invalid={nag}
            autoFocus={isNew && nameless}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </View>
        {nag ? (
          <Text style={[styles.missing, {color: t.status.over}]}>
            Give it a name so you can find it again.
          </Text>
        ) : null}

        <Text style={[type_.label, styles.label, {color: t.textMuted}]}>FOODS</Text>
        {empty ? (
          <View style={[styles.none, {borderColor: t.controlLine}]}>
            <Text style={[styles.noneText, {color: t.textMuted}]}>
              Add at least one food to save this meal.
            </Text>
          </View>
        ) : null}
        {meal.foods.map(food => (
          <View key={food.id} style={[savedMeal.row, {borderBottomColor: t.line}]}>
            <View style={savedMeal.words}>
              <Text style={[type_.bodyStrong, {color: t.text}]}>{food.name}</Text>
              <Text style={[type_.caption, {color: t.textMuted}]}>
                {`${withThousands(food.kcal)} kcal`}
              </Text>
            </View>
            {fixed.includes(food.id) ? (
              <Text style={[type_.caption, {color: t.textMuted}]}>{food.portion}</Text>
            ) : (
              <Pressable
                onPress={() => onAmount?.(food.id)}
                accessibilityRole="button"
                accessibilityLabel={`${food.name}, ${food.portion}, change`}
                style={[styles.amount, {backgroundColor: t.fill}]}>
                <Text style={[styles.amountLabel, {color: t.text}]}>{food.portion}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => onTakeOut?.(food.id)}
              accessibilityRole="button"
              accessibilityLabel={`Take out ${food.name}`}
              hitSlop={6}
              style={styles.out}>
              <Close colour={t.textMuted} size={15} />
            </Pressable>
          </View>
        ))}

        <View style={styles.add}>
          <Button
            label="Add a food"
            variant="ghost"
            icon={<Plus colour={t.text} size={16} />}
            onPress={leaving(onAdd)}
          />
        </View>
        {empty ? null : <Totals of={meal} />}
        {isNew ? null : (
          <View style={styles.delete}>
            <DeleteButton label="Delete this meal" onPress={leaving(onDelete)} />
          </View>
        )}
        {failed ? (
          <Problem>That did not save, so nothing has changed. Your meal is still here.</Problem>
        ) : null}
      </FormScroll>
      <View
        style={[
          savedMeal.actions,
          {backgroundColor: t.bg, borderTopColor: t.line, paddingBottom: barInset},
        ]}>
        <Button
          label={failed ? 'Try again' : isNew ? 'Save meal' : 'Save changes'}
          disabled={empty || nameless}
          onPress={() => {
            attempt('save', onSave);
          }}
        />
      </View>
    </Screen>
  );
}
