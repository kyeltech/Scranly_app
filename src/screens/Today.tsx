import React from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import Ring from '../components/Ring';
import FastCard from '../components/FastCard';
import UpdateNotice from '../components/UpdateNotice';
import {FirstOfYear} from '../components/NewYearSparks';
import {ChevronRight, Cog, Copy, Dots, Plus, Scanner, TrendUp} from '../ui/icons';
import {sizeToFit} from '../lib/fit';
import {MINUS, withThousands} from '../lib/format';
import {Screen, useActionBarInset} from '../ui';
import {foodCount} from '../domain/copy';
import type {CopyMeal} from '../domain/copy';
import UndoBar from '../ui/UndoBar';
import {brand, type as type_, useTheme} from '../theme';
import type {Palette} from '../theme';
import type {DayView, MacroKey, MealName} from '../domain/day';
import type {FastCard as Fast} from '../domain/fasting';
import type {Notice} from '../domain/releases';

import {today as styles} from '../styles';
type Props = {
  day: DayView;
  onScan?: () => void;
  /**
   * The meal is which + you tapped — the section's, or none at all from the
   * button at the bottom, which is the one place on the screen that does not
   * know what meal you mean.
   */
  onLogFood?: (meal?: MealName) => void;
  /** Today's header is the navigation — there is no tab bar. */
  onWeek?: () => void;
  onSettings?: () => void;
  /** The day name opens the month. */
  onDay?: () => void;
  /** The one-tap starters on an empty day. */
  onStarter?: (id: string) => void;
  /** A logged food was tapped, to be changed or deleted. By its entry's id. */
  onFood?: (id: string) => void;
  /** Yesterday's meals, to copy into today. A past day has none to offer. */
  yesterday?: CopyMeal[];
  onCopy?: (meal?: MealName) => void;
  /** The dots beside a meal with something in it. */
  onMenu?: (meal: MealName) => void;
  /** Something was just deleted or copied, and can be undone. */
  undo?: {message: string; action: string; onPress: () => void};
  /** The stepper either side of a past day's date, and the way back. */
  onPrevDay?: () => void;
  onNextDay?: () => void;
  onToday?: () => void;
  /**
   * Something about the build rather than the day: a newer one to fetch, or a
   * TestFlight build near the end of its ninety days. Worked out in
   * `domain/releases.ts`; left out, there is no row at all.
   */
  notice?: Notice;
  onNotice?: () => void;
  /** Only once fasting has been turned on, and only on today. */
  fast?: Fast;
  /** Start, End, or say when it stopped: whichever the card is offering. */
  onFast?: () => void;
  onFasting?: () => void;
  /** The first thing logged this year, by its entry's id, while New Year is on. */
  firstOfYear?: {id: string; year: number};
  /** Drawn over the ring, and gone again. New Year's sparks. */
  overRing?: React.ReactNode;
};

const MACRO_COLOUR: Record<MacroKey, keyof Palette['macroBar']> = {
  protein: 'protein',
  carbs: 'carbs',
  fat: 'fat',
};

/**
 * The screen the app opens on. It renders what it is handed and works nothing
 * out for itself — see src/domain/day.ts.
 */
/** Across the inside of the ring at the top of the figure, with air either side. */
const RING_ROOM = 138;

/** With one day logged the week is that day, so it is called that. */
function weekWords(days: number, past = false): string {
  if (days > 1) {
    return 'This week you are';
  }
  return past ? 'That day you were' : 'Today you are';
}

export default function Today({
  day,
  onScan,
  onLogFood,
  onWeek,
  onSettings,
  onDay,
  onStarter,
  onFood,
  yesterday,
  onCopy,
  onMenu,
  undo,
  onPrevDay,
  onNextDay,
  onToday,
  notice,
  onNotice,
  fast,
  onFast,
  onFasting,
  firstOfYear,
  overRing,
}: Props) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const over = day.kcalRemaining < 0;
  const empty = day.meals.every(meal => meal.foods.length === 0);

  const figure = over
    ? MINUS + withThousands(Math.abs(day.kcalRemaining))
    : withThousands(day.kcalRemaining);

  const caption = over ? 'kcal over' : empty ? 'kcal to spend' : 'kcal left';
  const captionColour = over ? t.status.over : empty ? t.textMuted : t.status.under;

  const sub = empty
    ? 'Nothing logged yet'
    : `${withThousands(day.kcalEaten)} of ${withThousands(day.kcalTarget)}`;

  // Under budget: one lime arc. Over: a pale full lap, then the overflow on top,
  // so how far past you are has a size rather than just a colour.
  const arcs = empty
    ? []
    : over
    ? [
        {colour: t.status.overSoft, fraction: 1},
        {
          colour: t.status.over,
          fraction: (day.kcalEaten - day.kcalTarget) / day.kcalTarget,
        },
      ]
    : [{colour: brand.lime, fraction: day.kcalEaten / day.kcalTarget}];

  return (
    <Screen insetBottom={false}>
      <ScrollView
        contentContainerStyle={{paddingBottom: 106 + barInset}}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={onDay}
            accessibilityRole="button"
            accessibilityLabel="Pick a day"
            style={styles.dayName}>
            <Text style={[type_.sectionTitle, {color: t.text}]}>{day.dayLabel}</Text>
            {day.dateLabel ? (
              <Text style={[styles.dateLabel, {color: t.textMuted}]}>
                {day.dateLabel}
              </Text>
            ) : null}
          </Pressable>
          <View style={styles.headerActions}>
            {day.past ? (
              <Pressable
                onPress={onToday}
                style={[styles.chip, {backgroundColor: brand.lime}]}
                accessibilityRole="button">
                <Text style={[styles.chipLabel, {color: brand.onLime}]}>Today</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onWeek}
                style={[styles.chip, {backgroundColor: t.fill}]}
                accessibilityRole="button">
                <Text style={[styles.chipLabel, {color: t.text}]}>Weight</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onSettings}
              accessibilityRole="button"
              accessibilityLabel="Settings"
              style={[styles.cog, {backgroundColor: t.fill}]}>
              <Cog colour={t.text} />
            </Pressable>
          </View>
        </View>

        {/* Above the ring and below the date: the one place on Today nobody
            misses, and the only thing that goes there. */}
        {notice ? <UpdateNotice notice={notice} onPress={onNotice} /> : null}

        {day.neighbours ? (
          <View style={styles.stepper}>
            <Pressable onPress={onPrevDay} accessibilityRole="button">
              <Text style={[styles.stepperLabel, {color: t.textMuted}]}>
                {`‹ ${day.neighbours.prev}`}
              </Text>
            </Pressable>
            <Text style={[styles.stepperLabel, {color: t.textFaint}]}>·</Text>
            <Pressable onPress={onNextDay} accessibilityRole="button">
              <Text style={[styles.stepperLabel, {color: t.textMuted}]}>
                {`${day.neighbours.next} ›`}
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.ringWrap}>
          <Ring
            trackColour={t.track}
            arcs={arcs}
            label={`${figure} ${caption}`}
          />
          {overRing}
          <View style={styles.ringCentre} pointerEvents="none">
            {/* The ring stays the size it is whatever the phone's text size, so
                the figure does too: it is sized to the ring. */}
            <Text
              allowFontScaling={false}
              style={[
                type_.figureHero,
                {
                  color: over ? t.status.over : t.text,
                  fontSize: sizeToFit(figure, RING_ROOM, type_.figureHero.fontSize),
                },
              ]}>
              {figure}
            </Text>
            <Text style={[styles.caption, {color: captionColour}]}>{caption}</Text>
            <Text style={[type_.caption, {color: t.textMuted}]}>{sub}</Text>
          </View>
        </View>

        {day.weekNote ? (
          <View testID="week-note" style={styles.weekNote}>
            <View style={[styles.weekPill, {backgroundColor: t.fill}]}>
              <TrendUp colour={day.weekNote.under ? t.status.under : t.status.over} size={15} />
              <Text style={[styles.weekLabel, {color: t.text}]}>
                {weekWords(day.weekNote.days, day.past)}{' '}
                {/* The figure carries the colour, not the sentence: the whole
                    point of the pill is the one word 'under' or 'over'. */}
                <Text
                  style={[
                    styles.weekFigure,
                    {color: day.weekNote.under ? t.status.under : t.status.over},
                  ]}>
                  {`${withThousands(day.weekNote.kcal)} ${day.weekNote.under ? 'under' : 'over'}`}
                </Text>
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.macros}>
          {day.macros.map(macro => {
            // Rounded here, not in the diary: a scanned portion's macros are
            // fractions, and the total should add up the true ones.
            const eaten = Math.round(macro.eatenG);
            const filled = Math.min(eaten / macro.targetG, 1);
            const past = eaten > macro.targetG;
            return (
              <View key={macro.key} style={styles.macro}>
                <Text style={[type_.label, {color: t.textMuted}]}>{macro.label}</Text>
                <Text
                  style={[
                    type_.figureMd,
                    styles.macroValue,
                    {color: past ? t.status.over : t.text},
                  ]}>
                  {eaten}
                  <Text style={[type_.caption, {color: t.textMuted}]}>
                    {` / ${macro.targetG}g`}
                  </Text>
                </Text>
                <View style={[styles.macroTrack, {backgroundColor: t.track}]}>
                  <View
                    style={[
                      styles.macroFill,
                      {
                        width: `${filled * 100}%`,
                        backgroundColor: t.macroBar[MACRO_COLOUR[macro.key]],
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {fast ? <FastCard card={fast} onAct={onFast} onOpen={onFasting} /> : null}

        {/*
          An empty day offers a way out of itself. A blank list is technically
          correct and useless: what this person has every morning is one tap
          away, and that is the whole first-log problem solved.
        */}
        {empty && day.starters ? (
          <View style={styles.diary}>
            <Text style={[type_.sectionTitle, {color: t.text}]}>
              Start with what you usually have
            </Text>
            <Text style={[styles.starterLede, {color: t.textMuted}]}>
              Your most-logged breakfast, one tap each.
            </Text>
            {day.starters.map(starter => (
              <Pressable
                key={starter.id}
                onPress={() => onStarter?.(starter.id)}
                accessibilityRole="button"
                accessibilityLabel={`Log ${starter.name}`}
                style={[styles.row, {borderBottomColor: t.line}]}>
                <View style={styles.rowText}>
                  <Text style={[type_.bodyStrong, {color: t.text}]}>{starter.name}</Text>
                  <Text style={[type_.caption, {color: t.textMuted}]}>{starter.meta}</Text>
                </View>
                <Text style={[type_.figureMd, {color: t.text}]}>{starter.kcal}</Text>
                <View style={styles.starterAdd}>
                  <Plus colour={brand.onLime} size={16} />
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/*
          Four sections, every day, whether or not there is anything in them:
          the + on a section is what decides the meal, so a section that
          disappeared when empty would be a meal you could not log to.

          The rows carry no meal of their own any more — the section they sit
          in says it, and the tile spelling out 'B' beside every breakfast was
          saying it twice.
        */}
        <View style={styles.diary}>
          <View style={styles.diaryHead}>
            <Text style={[type_.sectionTitle, {color: t.text}]}>
              {day.past ? 'Logged that day' : 'Logged today'}
            </Text>
            {yesterday ? (
              <Pressable onPress={() => onCopy?.()} accessibilityRole="button" hitSlop={10}>
                <Text style={[styles.copyDay, {color: t.text}]}>Copy yesterday</Text>
              </Pressable>
            ) : null}
          </View>

          {day.meals.map(meal => (
            <View key={meal.name} testID={`meal-${meal.name}`} style={styles.meal}>
              <View style={styles.mealHead}>
                <Text style={[type_.bodyStrong, {color: t.text}, styles.mealName]}>
                  {meal.name}
                </Text>
                <Text style={[type_.figureMd, {color: t.textMuted}]}>
                  {withThousands(meal.kcal)}
                </Text>
                {meal.foods.length > 0 ? (
                  <Pressable
                    onPress={() => onMenu?.(meal.name)}
                    accessibilityRole="button"
                    accessibilityLabel={`${meal.name} options`}
                    hitSlop={7}
                    style={styles.mealMenu}>
                    <Dots colour={t.textMuted} size={18} />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => onLogFood?.(meal.name)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add to ${meal.name}`}
                  style={[styles.mealAdd, {backgroundColor: t.fill}]}>
                  <Plus colour={t.text} size={16} />
                </Pressable>
              </View>

              {meal.foods.length === 0 ? (
                <Nothing
                  before={yesterday?.find(m => m.name === meal.name)}
                  onCopy={() => onCopy?.(meal.name)}
                />
              ) : (
                meal.foods.map(food => (
                  <Pressable
                    key={food.id}
                    onPress={() => onFood?.(food.id)}
                    accessibilityRole="button"
                    accessibilityHint="Change the amount or delete it"
                    style={[styles.row, {borderBottomColor: t.line}]}>
                    <View style={styles.rowText}>
                      <Text style={[type_.bodyStrong, {color: t.text}]}>
                        {food.name}
                      </Text>
                      {food.portion ? (
                        <Text style={[type_.caption, {color: t.textMuted}]}>
                          {food.portion}
                        </Text>
                      ) : null}
                      {food.id === firstOfYear?.id ? <FirstOfYear year={firstOfYear.year} /> : null}
                    </View>
                    <Text style={[type_.figureMd, {color: t.text}]}>{food.kcal}</Text>
                    <ChevronRight colour={t.textFaint} size={14} />
                  </Pressable>
                ))
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[styles.actions, {backgroundColor: t.bg, paddingBottom: barInset}]}>
        <Pressable
          onPress={onScan}
          accessibilityRole="button"
          style={[
            styles.button,
            styles.secondary,
            {
              backgroundColor: t.secondaryButton.bg,
              borderColor: t.secondaryButton.border,
            },
          ]}>
          <Scanner colour={brand.lime} size={19} testID="icon-scan" />
          <Text style={[type_.bodyStrong, {color: t.secondaryButton.fg}]}>Scan</Text>
        </Pressable>
        <Pressable
          onPress={() => onLogFood?.(undefined)}
          accessibilityRole="button"
          style={[styles.button, {backgroundColor: brand.lime}]}>
          <Plus colour={brand.onLime} size={19} testID="icon-log-food" />
          <Text style={[type_.bodyStrong, {color: brand.onLime}]}>Log food</Text>
        </Pressable>
      </View>
      {undo ? <UndoBar {...undo} /> : null}
    </Screen>
  );
}

/** A meal with nothing in it: what it had yesterday, or that there is nothing yet. */
function Nothing({before, onCopy}: {before?: CopyMeal; onCopy: () => void}) {
  const t = useTheme();
  if (before === undefined) {
    return <Text style={[styles.mealEmpty, {color: t.textMuted}]}>Nothing yet</Text>;
  }
  return (
    <Pressable
      onPress={onCopy}
      accessibilityRole="button"
      style={[styles.copy, {backgroundColor: t.fill}]}>
      <Copy colour={t.text} size={16} />
      <View style={styles.rowText}>
        <Text style={[styles.copyLabel, {color: t.text}]}>
          {`Copy yesterday’s ${before.name.toLowerCase()}`}
        </Text>
        <Text style={[styles.copySub, {color: t.textMuted}]}>
          {`${foodCount(before.entries.length)} · ${withThousands(before.kcal)} kcal`}
        </Text>
      </View>
    </Pressable>
  );
}
