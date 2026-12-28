import React, {useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {Button, Field, Header, Screen} from '../ui';
import {FormScroll, leaving} from '../ui/KeyboardRoom';
import {Barcode, ChevronRight} from '../ui/icons';
import {brand, type as type_, useTheme} from '../theme';

import type {NewFood} from '../domain/food';

import {createFood as styles} from '../styles';

const EMPTY: NewFood = {
  name: '',
  brand: '',
  servingG: '',
  kcal: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
  fibreG: '',
  sugarsG: '',
  satFatG: '',
  saltG: '',
};

/**
 * A scan, over what was already typed. A label has no name on it, so a name
 * typed before scanning stays. The numbers all come from the scan, blanks too:
 * an old figure beside new ones would belong to a different food.
 */
function filledIn(typed: NewFood, scan: NewFood): NewFood {
  return {...scan, name: scan.name || typed.name, brand: scan.brand || typed.brand};
}

export default function CreateFood({
  initial = EMPTY,
  filledBy,
  onBack,
  onScanLabel,
  onSave,
}: {
  initial?: NewFood;
  /**
   * What `initial` was made from. A scan started here comes back to this same
   * form, so a new one of these is how the form knows to take the new numbers.
   */
  filledBy?: object;
  onBack?: () => void;
  onScanLabel?: () => void;
  onSave?: (food: NewFood) => void;
}) {
  const t = useTheme();
  const [food, setFood] = useState<NewFood>(initial);
  const [takenFrom, setTakenFrom] = useState(filledBy);
  if (filledBy !== undefined && filledBy !== takenFrom) {
    setTakenFrom(filledBy);
    setFood(current => filledIn(current, initial));
  }
  const set = <K extends keyof NewFood>(key: K) => (next: string) =>
    setFood(current => ({...current, [key]: next}));

  return (
    <Screen lifts>
      <Header title="Create a food" onBack={onBack} />
      <FormScroll
        contentContainerStyle={styles.body}>
        <Pressable
          onPress={leaving(onScanLabel)}
          accessibilityRole="button"
          style={[styles.shortcut, {backgroundColor: t.fill}]}>
          <View style={styles.shortcutIcon}>
            <Barcode colour={brand.onLime} size={18} />
          </View>
          <View style={styles.shortcutText}>
            <Text style={[styles.shortcutTitle, {color: t.text}]}>
              Scan the packet instead
            </Text>
            <Text style={[styles.shortcutSub, {color: t.textMuted}]}>
              Faster, and it fills all of this in
            </Text>
          </View>
          <ChevronRight colour={t.textMuted} size={15} />
        </Pressable>

        <Field
          label="NAME"
          shape="form"
          value={food.name}
          onChangeText={set('name')}
          placeholder="Mum’s jollof rice"
          style={styles.field}
        />
        <Field
          label="BRAND"
          shape="form"
          value={food.brand}
          onChangeText={set('brand')}
          placeholder="Optional"
          style={styles.field}
        />

        <View style={styles.row}>
          <Field
            label="SERVING"
            shape="form"
            value={food.servingG}
            onChangeText={set('servingG')}
            keyboardType="numeric"
            placeholder="250"
            suffix="g"
          />
          {/* The one number the day cannot be added up without. */}
          <Field
            label="CALORIES"
            shape="form"
            emphasis
            value={food.kcal}
            onChangeText={set('kcal')}
            keyboardType="numeric"
            placeholder="418"
            suffix="kcal"
            style={styles.calories}
          />
        </View>

        <Text style={[type_.label, styles.legend, {color: t.textMuted}]}>
          PER SERVING
        </Text>
        <View style={styles.macros}>
          <Field
            label="PROTEIN"
            shape="compact"
            value={food.proteinG}
            onChangeText={set('proteinG')}
            keyboardType="decimal-pad"
            placeholder="9.4"
            suffix="g"
          />
          <Field
            label="CARBS"
            shape="compact"
            value={food.carbsG}
            onChangeText={set('carbsG')}
            keyboardType="decimal-pad"
            placeholder="76.0"
            suffix="g"
          />
          <Field
            label="FAT"
            shape="compact"
            value={food.fatG}
            onChangeText={set('fatG')}
            keyboardType="decimal-pad"
            placeholder="8.2"
            suffix="g"
          />
        </View>

        <View style={styles.rest}>
          <Field
            label="FIBRE"
            shape="compact"
            value={food.fibreG}
            onChangeText={set('fibreG')}
            keyboardType="decimal-pad"
            placeholder="Optional"
            suffix="g"
          />
          <Field
            label="SUGARS"
            shape="compact"
            value={food.sugarsG}
            onChangeText={set('sugarsG')}
            keyboardType="decimal-pad"
            placeholder="Optional"
            suffix="g"
          />
        </View>
        <View style={styles.rest}>
          <Field
            label="SATURATED FAT"
            shape="compact"
            value={food.satFatG}
            onChangeText={set('satFatG')}
            keyboardType="decimal-pad"
            placeholder="Optional"
            suffix="g"
          />
          <Field
            label="SALT"
            shape="compact"
            value={food.saltG}
            onChangeText={set('saltG')}
            keyboardType="decimal-pad"
            placeholder="Optional"
            suffix="g"
          />
        </View>

        <Text style={[styles.note, {color: t.textMuted}]}>
          Only a name and the calories are required. The rest can wait — the day
          still adds up without them.
        </Text>
      </FormScroll>
      <View style={styles.actions}>
        <Button label="Save food" onPress={() => onSave?.(food)} />
      </View>
    </Screen>
  );
}
