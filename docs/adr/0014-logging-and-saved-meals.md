# ADR-0014: The data behind logging and saved meals

- **Status:** ACCEPTED — 26 December 2026. Editing and deleting are built; the rest is not.
- **Decided by:** Kyel
- **Covers:** edit or delete a logged food, quick add, copy yesterday, saved meals.

## The question

A diary entry stored its portion only as words, '45 g', and had no link to its food. So an amount
could not be worked out again, and there was no record a saved meal could be made of.

## The decisions

| Question | Decision |
| --- | --- |
| If a food is corrected, do saved meals using it change? | Yes, through a live link |
| How does a saved meal appear on Today? | As separate foods, each editable |
| Can a quick add have no macros? | No. Protein, carbs and fat are required |
| Copy one meal or the whole day? | Both are offered |

Everything stays on the phone, in MMKV. No backend and no new library.

## The records

**DiaryEntry** keeps its own copy of the numbers, so a food corrected later never rewrites a past
day. It gains three optional fields, which is why entries already on phones need no migration.

| Field | Type | Rule | Built |
| --- | --- | --- | --- |
| `portionG` | number | Above 0. Absent when the weight is not known | Yes |
| `foodId` | string | A soft link: the food may not be on the phone | Yes |
| `kind` | `food` or `quick` | Absent means `food` | Yes |

**SavedMeal** is new: `id`, `name` (not blank) and `items` (at least one, in order), under its own
key, `meals`.

**SavedMealItem** lives inside a saved meal and holds no numbers, because they are read from the
food each time.

| Field | Type | Rule |
| --- | --- | --- |
| `foodId` | string | Must match a stored food |
| `portionG` | number | Used when the food's weight is known |
| `servings` | number | Used when it is not: 1 stock cube |

**Food** does not change shape, but more of them are kept. Today only created foods are stored; a
scanned or searched food will be stored too once a saved meal uses it. `mine` keeps those out of
the list of foods somebody made.

## What follows from it

- Deleting a food takes it out of the saved meals that use it, and the app warns first. A meal left
  with nothing in it goes too, and the warning says so.
- Logging a saved meal writes one entry per food, in one save, so it cannot end up half logged. The
  entries have no link back to the meal.
- A quick add cannot go into a saved meal. There is no food behind it to link to.
- A food that never said what it weighs can be moved or deleted, but its amount cannot be changed.
  Millilitres are scaled as millilitres and never turned into a weight.

## Quick add, as built

It is never offered as a recent or frequent food, or as a breakfast to start the day with, for the
same reason it cannot go into a saved meal. If the macros come to more than 20% and 30 kcal away
from the calories, the app says so and still lets it be saved: labels round, and alcohol has
calories that are none of the three.

## Saved meals, as built

The records are the ones above. Meals are written whole, because removing one food can change
several and that has to happen together. Saving a meal writes any new foods first: if the meal then
fails there is an unused food nobody sees, rather than a meal with a hole in it. A drink is kept in
`servings` of its own millilitres, so 100 ml of a 200 ml glass is half a serving.

A kept food's numbers are used wherever it is listed. The diary still has what was logged on the
day, and offering that again in Recent would bring back a mistake somebody had corrected.

## Copying yesterday, as built

Copies are new entries with no tie to the day they came from, written in one save, and undone in
one. It is offered on today only: on a past day "yesterday" would mean two different days.

## Editing and deleting, as built

The store is written first and the screen follows, the other way round from logging. Both change
something already saved, so a failure has to leave Today showing what is really on disk.

A delete can be undone for eight seconds and goes back to the same place in the log. If the undo
itself fails the offer stays up, because it holds the only copy left.
