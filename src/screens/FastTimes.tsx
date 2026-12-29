import React, {useState} from 'react';
import {Text, View} from 'react-native';
import SheetPage, {DeleteButton, Problem} from '../ui/SheetPage';
import TimePicker from '../ui/TimePicker';
import {useAttempt} from '../ui/useAttempt';
import {Button, Segmented} from '../ui';
import {
  clash,
  ended,
  fastName,
  goalAt,
  hoursAndMinutes,
  minutesOf,
  started,
  whenWords,
  withTimes,
} from '../domain/fasting';
import type {Fast} from '../domain/fasting';
import {type as type_, useTheme} from '../theme';

import {entryEdit, fasting as styles} from '../styles';

/** Midnights, each once, oldest first, and none that has not come. */
function daysOf(dates: Date[], now: Date): Date[] {
  const midnights = dates
    .filter(d => d <= now)
    .map(d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime());
  return [...new Set(midnights)].sort((a, b) => a - b).map(ms => new Date(ms));
}

const dayBefore = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);

/**
 * Putting a fast's times right.
 *
 * `start` is the running one, begun before or after the tap. `stop` is one that
 * was forgotten and has to be ended in the past. `past` is one already done,
 * where both ends can move.
 */
export default function FastTimes({
  fast,
  all,
  now,
  asks,
  onSave,
  onDelete,
  onClose,
}: {
  fast: Fast;
  /** Every fast, because two cannot overlap. */
  all: Fast[];
  now: Date;
  asks: 'start' | 'stop' | 'past';
  /** Rejects when it could not be saved, and this screen says so. */
  onSave?: (next: Fast) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose?: () => void;
}) {
  const t = useTheme();
  const {failed, attempt} = useAttempt<'save' | 'delete'>();
  const [side, setSide] = useState<'Started' | 'Ended'>(asks === 'start' ? 'Started' : 'Ended');
  // A forgotten one opens on the hours it was meant to last: the likeliest
  // answer, and already over a while ago.
  const [draft, setDraft] = useState(() =>
    asks === 'stop' ? withTimes(fast, {end: goalAt(fast)}) : fast,
  );
  const [unfinished, setUnfinished] = useState(false);

  const value = side === 'Started' ? started(draft) : ended(draft)!;
  const days = daysOf(
    asks === 'past'
      ? [started(fast), dayBefore(ended(fast)!), ended(fast)!, started(draft), ended(draft)!]
      : [started(fast), dayBefore(now), now, value],
    now,
  );
  const wrong = unfinished
    ? 'That isn’t a time yet. Type one like 8:10pm.'
    : clash(draft, all, now);
  const changed =
    asks === 'stop' || draft.startedAt !== fast.startedAt || draft.endedAt !== fast.endedAt;
  const lasted = hoursAndMinutes(minutesOf(draft, now));
  const was = hoursAndMinutes(minutesOf(fast, now));

  return (
    <SheetPage
      title={
        asks === 'start'
          ? 'When did you start?'
          : asks === 'stop'
          ? 'When did you stop?'
          : fastName(fast, now)
      }
      sub={
        asks === 'start'
          ? 'Change it if you forgot to tap'
          : asks === 'stop'
          ? `You started ${midway(whenWords(started(fast), now)).replace(/ (\S+)$/, ' at $1')}`
          : `${whenWords(started(draft), now)} to ${midway(whenWords(ended(draft)!, now))}`
      }
      onClose={onClose}>
      {asks === 'past' ? (
        <View style={styles.sides}>
          <Segmented
            options={['Started', 'Ended']}
            value={side}
            onChange={next => setSide(next as 'Started' | 'Ended')}
          />
        </View>
      ) : null}
      <TimePicker
        key={side}
        value={value}
        days={days}
        now={now}
        onChange={next => {
          setUnfinished(next === undefined);
          if (next) {
            setDraft(withTimes(draft, side === 'Started' ? {start: next} : {end: next}));
          }
        }}
      />
      {wrong ? (
        <Problem>{wrong}</Problem>
      ) : (
        <View style={styles.total}>
          <Text style={[styles.lasted, {color: t.text}]}>{lasted}</Text>
          <Text style={[type_.caption, {color: t.textMuted}]}>
            {asks === 'start'
              ? 'so far'
              : `of ${fast.goalHours} hours${asks === 'past' && lasted !== was ? `. Was ${was}` : ''}`}
          </Text>
        </View>
      )}
      {failed ? (
        <Problem>
          {failed === 'save'
            ? 'That did not save, so nothing has changed. Your times are still here.'
            : 'That did not delete, so it is still in your past fasts.'}
        </Problem>
      ) : null}
      <View style={entryEdit.actions}>
        <Button
          label={
            !changed
              ? 'No changes yet'
              : failed === 'save'
              ? 'Try again'
              : asks === 'stop'
              ? 'Save'
              : 'Save changes'
          }
          disabled={!changed || wrong !== undefined}
          onPress={() => {
            attempt('save', onSave && (() => onSave(draft)));
          }}
        />
        {asks === 'stop' ? (
          <>
            <Button label="I’m still fasting" variant="ghost" onPress={onClose} />
            <Text style={[styles.small, styles.centred, {color: t.textMuted}]}>
              Scranly is made for fasts of up to 18 hours. If you feel unwell, eat something.
            </Text>
          </>
        ) : (
          <DeleteButton
            label={asks === 'start' ? 'Throw this fast away' : 'Delete this fast'}
            onPress={() => {
              attempt('delete', onDelete);
            }}
          />
        )}
      </View>
    </SheetPage>
  );
}

/** 'yesterday 8:10pm', in the middle of a sentence. */
const midway = (words: string) =>
  words.replace(/^(Today|Yesterday)/, day => day.toLowerCase());
