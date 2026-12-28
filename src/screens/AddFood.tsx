import React, {useEffect, useMemo, useState} from 'react';
import {Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {Button, Screen, useActionBarInset} from '../ui';
import {leaving} from '../ui/KeyboardRoom';
import {Barcode, Check, ChevronLeft, Close, Pencil, Plus, SearchGlass} from '../ui/icons';
import {withThousands} from '../lib/format';
import {brand, type as type_, useTheme} from '../theme';
import {searchFoods} from '../fixtures/foods';
import MealList from './MealList';
import {foodCount} from '../domain/copy';
import {follow} from '../domain/meals';
import type {MealFoods} from '../domain/meals';
import {frequentFrom, matchingLogged, recentFrom} from '../domain/history';
import type {DiaryEntry} from '../domain/diary';
import {fromProduct, searchProducts, servingsFor} from '../readers/product';
import type {SearchResult} from '../readers/product';
import {noteFor} from '../domain/failure';
import type {Failure} from '../domain/failure';
import type {FoodItem} from '../domain/food';
import type {MealName} from '../domain/day';

/** Below this, a search is too broad to spend one of the minute's ten on. */
const MIN_QUERY = 2;
/** Wait for a pause in typing before searching — never one call per keystroke. */
const DEBOUNCE_MS = 450;

import {addFood as styles} from '../styles';

/** The created foods a typed query matches, searched the same way the rest are. */
function matching(foods: FoodItem[], query: string): FoodItem[] {
  const needle = query.trim().toLowerCase();
  return needle ? foods.filter(f => f.name.toLowerCase().includes(needle)) : [];
}

/** The first of each. A food made here and eaten since is one food, not two. */
function once(foods: FoodItem[]): FoodItem[] {
  const seen = new Set<string>();
  return foods.filter(f => !seen.has(f.id) && seen.add(f.id));
}

/** What an empty list says. */
const EMPTY: Record<string, string> = {
  Recent: 'Nothing yet this week. Search for a food and it lands here.',
  Frequent: 'Nothing yet. What you log most will be here.',
  'My foods': 'Nothing yet. Create a food and it lands here.',
};

const FILTERS = ['Recent', 'Frequent', 'My foods', 'Meals'];

/** One empty diary, so a screen given none does not work it out on every render. */
const NONE: DiaryEntry[] = [];
const NO_FOODS: FoodItem[] = [];

export default function AddFood({
  meal = 'Lunch',
  created = [],
  entries = NONE,
  today,
  kept = NO_FOODS,
  meals = [],
  forMeal = false,
  onBack,
  onLogMeal,
  onOpenMeal,
  onMakeMeal,
  onScan,
  onCreate,
  onQuick,
  onAdd,
  onOpenDetail,
  search = searchProducts,
}: {
  /** Which meal this is going to. The head says so — it is never a surprise. */
  meal?: MealName;
  /**
   * Foods this person made themselves. Newest first, and ahead of everything
   * else — you created it because nothing in the list was it.
   */
  created?: FoodItem[];
  /** The whole diary. Recent and Frequent are read off it. */
  entries?: DiaryEntry[];
  /** Which day it is, for what counts as this week. */
  today?: Date;
  onBack?: () => void;
  /** Foods kept on the phone. One listed here shows its numbers as they are now. */
  kept?: FoodItem[];
  meals?: MealFoods[];
  /** Picking for a saved meal rather than for the day, so nothing is logged. */
  forMeal?: boolean;
  /** Rejects when it could not be saved. Told whether foods are picked as well. */
  onLogMeal?: (meal: MealFoods, picked: boolean) => Promise<void>;
  onOpenMeal?: (id: string) => void;
  onMakeMeal?: () => void;
  onScan?: () => void;
  onCreate?: () => void;
  /** Numbers with no food. Told whether foods are picked, so they are not lost. */
  onQuick?: (picked: boolean) => void;
  onAdd?: (items: FoodItem[]) => void;
  /** Tap a row to see the food in full before logging; the + still logs direct. */
  onOpenDetail?: (food: FoodItem) => void;
  /** How a typed query reaches Open Food Facts. Injected so a test need not touch the network. */
  search?: (query: string) => Promise<SearchResult>;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(FILTERS[0]);
  /** The foods, not their ids: one picked from a search outlives that search. */
  const [picked, setPicked] = useState<FoodItem[]>([]);
  /** Open Food Facts results for the current query, and why there are none. */
  const [remote, setRemote] = useState<FoodItem[]>([]);
  /**
   * The last search's failure, kept as a code rather than a flag: offline and
   * "too many searches just now" are different things to be told, and the line
   * under the heading says which (`domain/failure.ts`).
   */
  const [remoteFailure, setRemoteFailure] = useState<Failure | undefined>();

  const searching = query.trim().length > 0;

  /**
   * Search Open Food Facts once typing pauses, never per keystroke — it is
   * rate-limited and the docs warn against it (ADR-0010). A query too short to
   * be worth a call clears the results instead.
   */
  useEffect(() => {
    const q = query.trim();
    if (q.length < MIN_QUERY) {
      setRemote([]);
      setRemoteFailure(undefined);
      return;
    }
    // A fresh keystroke: drop the last query's failure until this one has
    // actually been tried, so the note only ever reflects a search that ran and
    // failed — never the gap between a keystroke and its debounce.
    setRemoteFailure(undefined);
    let cancelled = false;
    const timer = setTimeout(() => {
      search(q).then(result => {
        if (cancelled) {
          return;
        }
        if (result.status === 'ok') {
          setRemoteFailure(undefined);
          setRemote(result.products.map(p => fromProduct(p, servingsFor(p)[0])));
        } else {
          setRemoteFailure(result.failure);
          setRemote([]);
        }
      });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, search]);

  /** Foods made here, newest first — you created one because nothing else was it. */
  const mine = useMemo(() => [...created].reverse(), [created]);

  const lists = useMemo(() => {
    const now = (foods: FoodItem[]) => foods.map(f => follow(f, kept));
    return {
      Recent: {head: 'EATEN THIS WEEK', foods: now(recentFrom(entries, today ?? new Date()))},
      Frequent: {head: 'MOST LOGGED', foods: now(frequentFrom(entries))},
      'My foods': {head: 'FOODS YOU MADE', foods: mine},
    } as Record<string, {head: string; foods: FoodItem[]}>;
  }, [entries, today, mine, kept]);
  const list = lists[filter] ?? {head: '', foods: []};
  const showMeals = filter === 'Meals' && !searching;

  const found = useMemo(
    () =>
      once([
        ...matching(mine, query),
        ...matchingLogged(entries, query),
        ...searchFoods(query),
        ...remote,
      ]).map(f => follow(f, kept)),
    [mine, entries, query, remote, kept],
  );
  const rows = searching ? found : list.foods;

  const total = picked.reduce((sum, f) => sum + f.kcal, 0);

  const has = (food: FoodItem) => picked.some(f => f.id === food.id);
  const toggle = (food: FoodItem) =>
    setPicked(current =>
      current.some(f => f.id === food.id)
        ? current.filter(f => f.id !== food.id)
        : [...current, food],
    );

  return (
    <Screen lifts insetBottom={false}>
      <View style={styles.head}>
        {searching ? null : (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={[styles.round, {backgroundColor: t.fill}]}>
            <ChevronLeft colour={t.text} size={17} />
          </Pressable>
        )}
        <Text style={[type_.sectionTitle, styles.title, {color: t.text}]}>
          {forMeal ? 'Add foods to this meal' : `Add to ${meal}`}
        </Text>
      </View>

      <View style={styles.searchRow}>
        <View
          style={[
            styles.search,
            {backgroundColor: t.fill},
            searching ? styles.searchFocused : styles.searchResting,
          ]}>
          <SearchGlass colour={t.textMuted} size={17} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search foods and brands"
            placeholderTextColor={t.textMuted}
            accessibilityLabel="Search foods and brands"
            style={[styles.input, {color: t.text}]}
          />
          {searching ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={[styles.clear, {backgroundColor: t.controlLine}]}>
              <Close colour={t.bg} size={11} />
            </Pressable>
          ) : (
            <Pressable
              onPress={leaving(onScan)}
              accessibilityRole="button"
              accessibilityLabel="Scan a barcode"
              style={styles.scan}>
              <Barcode colour={brand.onLime} size={19} />
            </Pressable>
          )}
        </View>
        {searching ? (
          <Pressable onPress={() => setQuery('')} accessibilityRole="button">
            <Text style={[type_.bodyStrong, {color: t.text}]}>Cancel</Text>
          </Pressable>
        ) : null}
      </View>

      {searching ? null : (
        <View style={styles.filters}>
          {FILTERS.filter(name => !(forMeal && name === 'Meals')).map(name => {
            const on = name === filter;
            return (
              <Pressable
                key={name}
                onPress={() => setFilter(name)}
                accessibilityRole="button"
                accessibilityState={{selected: on}}
                style={[
                  styles.filter,
                  {backgroundColor: on ? t.chipOnBg : t.fill},
                ]}>
                <Text
                  style={[
                    styles.filterLabel,
                    {color: on ? t.chipOnText : t.text},
                  ]}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {searching || showMeals || forMeal ? null : (
        <View style={styles.ways}>
          <Pressable
            onPress={() => onQuick?.(picked.length > 0)}
            accessibilityRole="button"
            style={[styles.way, {backgroundColor: t.fill}]}>
            <Plus colour={t.text} size={16} />
            <Text style={[styles.wayLabel, {color: t.text}]}>Quick add</Text>
          </Pressable>
          <Pressable
            onPress={onCreate}
            accessibilityRole="button"
            style={[styles.way, {backgroundColor: t.fill}]}>
            <Pencil colour={t.text} size={16} />
            <Text style={[styles.wayLabel, {color: t.text}]}>Create a food</Text>
          </Pressable>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.list, {paddingBottom: 106 + barInset}]}
        keyboardShouldPersistTaps="handled">
        {showMeals ? (
          <MealList
            meals={meals}
            onOpen={onOpenMeal}
            onLog={onLogMeal && (one => onLogMeal(one, picked.length > 0))}
            onMake={onMakeMeal}
          />
        ) : (
        <View style={styles.listHead}>
          <Text style={[type_.label, {color: t.textMuted}]}>
            {searching ? `${rows.length} RESULTS` : list.head}
          </Text>
          {searching ? (
            <Text style={[type_.caption, {color: t.textMuted}]}>Yours first</Text>
          ) : null}
        </View>
        )}

        {searching && remoteFailure ? (
          <Text style={[styles.none, {color: t.textMuted}]}>
            {noteFor(remoteFailure)}
          </Text>
        ) : null}

        {rows.length === 0 && !showMeals ? (
          <Text style={[styles.none, {color: t.textMuted}]}>
            {searching
              ? `Nothing matches “${query.trim()}”. Create it once and it is yours from now on.`
              : EMPTY[filter] ?? 'Nothing here yet.'}
          </Text>
        ) : null}

        {rows.map(food => {
          const on = has(food);
          return (
            <View
              key={food.id}
              style={[styles.row, {borderBottomColor: t.line}]}>
              {/* The row opens the food; only the + logs it. Tapping the name to
                  log by accident was the old behaviour this splits apart. */}
              <Pressable
                onPress={() => (forMeal ? toggle(food) : leaving(onOpenDetail)(food))}
                accessibilityRole="button"
                accessibilityLabel={food.name}
                style={styles.rowMain}>
                <View style={styles.rowText}>
                  <View style={styles.nameRow}>
                    <Text style={[type_.bodyStrong, {color: t.text}]}>{food.name}</Text>
                    {searching && food.yours ? (
                      <Text style={[styles.yours, {color: t.status.under}]}>YOURS</Text>
                    ) : null}
                  </View>
                  <Text style={[type_.caption, {color: t.textMuted}]}>{food.meta}</Text>
                </View>
                <Text style={[type_.figureMd, {color: t.text}]}>{food.kcal}</Text>
              </Pressable>
              <Pressable
                onPress={() => toggle(food)}
                accessibilityRole="button"
                accessibilityState={{selected: on}}
                accessibilityLabel={on ? `Remove ${food.name}` : `Add ${food.name}`}
                style={[
                  styles.control,
                  {backgroundColor: on ? brand.lime : t.fill},
                ]}>
                {on ? (
                  <Check colour={brand.onLime} size={15} />
                ) : (
                  <Plus colour={t.text} size={15} />
                )}
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {picked.length > 0 ? (
        <View style={[styles.actions, {paddingBottom: barInset}]}>
          <Button
            label={
              forMeal
                ? `Add ${foodCount(picked.length)}`
                : `Add ${picked.length} ${picked.length === 1 ? 'item' : 'items'}`
            }
            sub={`${withThousands(total)} kcal`}
            onPress={() => onAdd?.(picked)}
          />
        </View>
      ) : null}
    </Screen>
  );
}
