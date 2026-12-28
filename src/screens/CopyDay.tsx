import React, {useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import SheetPage, {Problem} from '../ui/SheetPage';
import Tick from '../ui/Tick';
import {useAttempt} from '../ui/useAttempt';
import {Button, Note} from '../ui';
import {alreadyNote, foodCount} from '../domain/copy';
import type {CopyFrom, CopyMeal} from '../domain/copy';
import type {MealName} from '../domain/day';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {copyDay as styles} from '../styles';

/** Yesterday's food, one meal or all of it, added to today. */
export default function CopyDay({
  from,
  has,
  only,
  onCopy,
  onLogFood,
  onClose,
}: {
  from: CopyFrom;
  /** How many foods each of today's meals has already. */
  has: Partial<Record<MealName, number>>;
  /** The meal it was opened from. Without one it starts on the whole day. */
  only?: MealName;
  /** Rejects when it could not be saved, and this sheet says so. */
  onCopy?: (meals: CopyMeal[]) => Promise<void>;
  onLogFood?: () => void;
  onClose?: () => void;
}) {
  const t = useTheme();
  const {failed, attempt} = useAttempt<'copy'>();
  const all = from.meals.map(meal => meal.name);
  const [picked, setPicked] = useState<MealName[]>(() =>
    only && all.includes(only) ? [only] : all,
  );

  const chosen = from.meals.filter(meal => picked.includes(meal.name));
  const whole = chosen.length === from.meals.length;
  const foods = chosen.reduce((n, meal) => n + meal.entries.length, 0);
  const kcal = (meals: CopyMeal[]) =>
    withThousands(meals.reduce((total, meal) => total + meal.kcal, 0));
  const already = alreadyNote(chosen.map(m => m.name).filter(name => has[name]));

  const copy = () => {
    attempt('copy', onCopy && (() => onCopy(chosen)));
  };

  if (from.meals.length === 0) {
    return (
      <SheetPage title="Nothing to copy" sub={from.label} onClose={onClose}>
        <Text style={[styles.none, {color: t.text}]}>
          You didn’t log anything yesterday. Add something today and it’ll be here to copy
          tomorrow.
        </Text>
        <View style={styles.actions}>
          <Button label="Log food" onPress={onLogFood} />
          <Button label="Not now" variant="ghost" onPress={onClose} />
        </View>
      </SheetPage>
    );
  }

  if (failed) {
    return (
      <SheetPage title="Copy from yesterday" sub={from.label} onClose={onClose}>
        <Problem>
          That did not save. None of the foods were added, so nothing is half copied.
        </Problem>
        <View style={styles.actions}>
          <Button label="Try again" onPress={copy} />
          <Button label="Not now" variant="ghost" onPress={onClose} />
        </View>
      </SheetPage>
    );
  }

  return (
    <SheetPage title="Copy from yesterday" sub={from.label} onClose={onClose}>
      <Pressable
        onPress={() => setPicked(whole ? [] : all)}
        accessibilityRole="checkbox"
        accessibilityState={{checked: whole}}
        accessibilityLabel={`The whole day, ${kcal(from.meals)} calories`}
        style={[styles.whole, {backgroundColor: whole ? t.verdict.ok : t.fill}]}>
        <Tick on={whole} />
        <Text style={[styles.wholeLabel, {color: t.text}]}>The whole day</Text>
        <Text style={[type_.figureMd, {color: t.text}]}>{kcal(from.meals)}</Text>
      </Pressable>

      {from.meals.map(meal => {
        const on = picked.includes(meal.name);
        return (
          <Pressable
            key={meal.name}
            onPress={() =>
              setPicked(current =>
                on ? current.filter(name => name !== meal.name) : [...current, meal.name],
              )
            }
            accessibilityRole="checkbox"
            accessibilityState={{checked: on}}
            accessibilityLabel={`${meal.name}, ${withThousands(meal.kcal)} calories`}
            style={[styles.row, {borderBottomColor: t.line}]}>
            <Tick on={on} />
            <View style={styles.words}>
              <Text style={[styles.name, {color: t.text}]}>{meal.name}</Text>
              <Text style={[type_.caption, {color: t.textMuted}]}>
                {meal.entries.map(e => e.name).join(', ')}
              </Text>
              {has[meal.name] ? (
                <Text style={[styles.already, {color: t.caveat.text}]}>
                  {`Already has ${foodCount(has[meal.name] ?? 0)} today`}
                </Text>
              ) : null}
            </View>
            <Text style={[type_.figureMd, {color: t.text}]}>{withThousands(meal.kcal)}</Text>
          </Pressable>
        );
      })}

      {already ? (
        <View style={styles.note}>
          <Note tone="caveat">{already}</Note>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={foods === 0 ? 'Choose what to copy' : `Copy ${foodCount(foods)}`}
          sub={foods === 0 ? undefined : `${kcal(chosen)} kcal`}
          disabled={foods === 0}
          onPress={copy}
        />
      </View>
    </SheetPage>
  );
}
