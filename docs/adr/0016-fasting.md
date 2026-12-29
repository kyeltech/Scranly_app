# ADR-0016: Fasting

- **Status:** ACCEPTED — 28 December 2026. Built.
- **Decided by:** Kyel
- **Covers:** choosing how long to fast, starting and ending a fast with a tap, putting its times
  right, and looking back at past ones.

Numbered 0016 because 0015, meal suggestions, is proposed and not in this folder yet.

## The decisions

| Question | Decision |
| --- | --- |
| How does a fast start and end? | With a tap. Not on a schedule |
| What is the longest that can be set? | 18 hours. The shortest is 12 |
| What if food is logged for today during one? | It asks "End your fast?" and never ends it for them |
| What if they forget to end it? | After 24 hours it asks when they stopped, and runs until they answer |
| After a fast, is the eating window shown? | Yes. It is worked out, not saved |

Everything stays on the phone, in MMKV. No backend and no new library.

## The records

**FastingPlan**, one per phone, under `fastingPlan`.

| Field | Type | Rule |
| --- | --- | --- |
| `on` | yes or no | Starts as no. Nothing about fasting is on Today until it is yes |
| `goalHours` | number | Whole hours, 12 to 18. 16 means 16:8 |
| `cautionReadOn` | date | When they read who should not fast. Without it, `on` is not believed |

**Fast**, one for each, as a list under `fasts`.

| Field | Type | Rule |
| --- | --- | --- |
| `id` | string | Unique |
| `startedAt` | exact moment | Never in the future |
| `endedAt` | exact moment | After `startedAt`, never in the future. Missing while it is running |
| `goalHours` | number | Copied from the plan at the start, so changing the plan never rewrites a past fast |

How long it lasted, whether it reached its goal and what is left are all worked out from these.
The diary has no new fields and no link to a fast.

## What follows from it

- **The timer is not running.** It is the time now less `startedAt`, so it is right after the app
  was closed or the phone was off, and it counts real hours over the night the clocks change.
- **Today moves on overnight.** The app held the day it was opened on, so a fast started at eight
  and looked at in the morning would have been on a past day, with no card. Somebody looking at
  today now goes with it; somebody looking at another day stays there.
- **One at a time.** Two fasts cannot overlap, and correcting a time into another one names it.
- **A fast belongs to the day it ended.**
- **Ending has an Undo,** for eight seconds, so a tap by mistake costs nothing.
- **Who should not fast is asked every time it is turned on,** because the answer can change.
- **Reaching the goal is said once, in words.** No streaks, badges or praise for going longer, and
  one that stopped early is shown as its hours, not as a failure.
- **Targets do not move.**

## Still open

- **The list of who should not fast** is the British Heart Foundation's for the 5:2 diet
  (bhf.org.uk, Heart Matters). The line about medicines and health conditions is ours. Nobody
  medical has read that screen, and somebody should before it ships to the stores.
- **Reminders.** The app cannot send a notification. They need a library or native code, which is
  a decision of its own.
