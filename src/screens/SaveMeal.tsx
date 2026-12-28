import React, {useState} from 'react';
import {Text, View} from 'react-native';
import SheetPage, {Problem} from '../ui/SheetPage';
import Totals from '../ui/Totals';
import {useAttempt} from '../ui/useAttempt';
import {Button, Field, Note} from '../ui';
import {foodCount} from '../domain/copy';
import type {MealName} from '../domain/day';
import type {MealFoods} from '../domain/meals';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {savedMeal, saveMeal as styles} from '../styles';

/** Turn what is logged to one meal on Today into a saved meal. */
export default function SaveMeal({
  from,
  when,
  meal,
  leftOut,
  onSave,
  onClose,
}: {
  from: MealName;
  /** 'today’s', or '13 September’s' for a past day. */
  when: string;
  meal: MealFoods;
  /** Quick adds, by name. There is no food in them to link to. */
  leftOut: string[];
  /** Rejects when it could not be saved, and this sheet says so. */
  onSave?: (name: string) => Promise<void>;
  onClose?: () => void;
}) {
  const t = useTheme();
  const [name, setName] = useState(`Usual ${from.toLowerCase()}`);
  const [focused, setFocused] = useState(false);
  const {failed, attempt} = useAttempt<'save'>();
  const nameless = name.trim() === '';
  const one = leftOut.length === 1;

  return (
    <SheetPage
      title="Save as a meal"
      sub={`From ${when} ${from.toLowerCase()}`}
      onClose={onClose}>
      <View style={styles.name}>
        <Field
          label="NAME"
          shape="sheet"
          value={name}
          onChangeText={setName}
          placeholder="Such as Usual breakfast"
          focused={focused}
          invalid={nameless}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
      {nameless ? (
        <Text style={[styles.missing, {color: t.status.over}]}>
          Give it a name so you can find it again.
        </Text>
      ) : null}

      <Text style={[type_.label, styles.label, {color: t.textMuted}]}>
        {foodCount(meal.foods.length).toUpperCase()}
      </Text>
      {meal.foods.map(food => (
        <View key={food.id} style={[savedMeal.row, {borderBottomColor: t.line}]}>
          <View style={savedMeal.words}>
            <Text style={[type_.bodyStrong, {color: t.text}]}>{food.name}</Text>
            <Text style={[type_.caption, {color: t.textMuted}]}>
              {[food.brand, food.portion].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <Text style={[type_.figureMd, {color: t.text}]}>{withThousands(food.kcal)}</Text>
        </View>
      ))}
      {leftOut.length > 0 ? (
        <View style={styles.note}>
          <Note tone="caveat">
            {`${leftOut.join(', ')} ${one ? 'is' : 'are'} left out. A quick add has no food behind it, so there is nothing for a meal to link to.`}
          </Note>
        </View>
      ) : null}
      {meal.foods.length > 0 ? <Totals of={meal} /> : null}

      {failed ? (
        <Problem>That did not save, so there is no new meal. Your day has not changed.</Problem>
      ) : null}
      <View style={styles.actions}>
        <Button
          label={failed ? 'Try again' : 'Save meal'}
          disabled={nameless || meal.foods.length === 0}
          onPress={() => {
            attempt('save', onSave && (() => onSave(name.trim())));
          }}
        />
      </View>
    </SheetPage>
  );
}
