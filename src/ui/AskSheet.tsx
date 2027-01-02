import React from 'react';
import {Pressable, Text, View} from 'react-native';
import Sheet from './Sheet';
import {DeleteButton, Problem} from './SheetPage';
import {useAttempt} from './useAttempt';
import {Button} from './index';
import {type as type_, useTheme} from '../theme';

import {confirmSheet as styles, sheetPage} from '../styles';

/** Rejects when it could not be done, and the sheet says so and stays. */
export type Choice = {
  label: string;
  /** `red` is for the thing being asked about, `soft` for one beside something better. */
  look?: 'red' | 'soft' | 'ghost';
  act: () => Promise<void>;
};

/** A question with its answers written on the buttons. */
export default function AskSheet({
  title,
  body,
  choices,
}: {
  title: string;
  body: string;
  choices: Choice[];
}) {
  const t = useTheme();
  const {failed, attempt} = useAttempt<string>();
  return (
    <View style={sheetPage.scrim}>
      <Sheet>
        <Text style={[type_.sheetTitle, {color: t.text}]}>{title}</Text>
        <Text style={[styles.body, {color: t.text}]}>{body}</Text>
        {failed ? <Problem>That did not save, so nothing has changed.</Problem> : null}
        <View style={styles.actions}>
          {choices.map(({label, look, act}) => {
            const press = () => {
              attempt(label, act);
            };
            if (look === 'soft') {
              return <DeleteButton key={label} label={label} onPress={press} />;
            }
            return look === 'red' ? (
              <Pressable key={label} onPress={press} accessibilityRole="button" style={styles.yes}>
                <Text style={[type_.bodyStrong, styles.yesLabel]}>{label}</Text>
              </Pressable>
            ) : (
              <Button
                key={label}
                label={label}
                variant={look === 'ghost' ? 'ghost' : 'primary'}
                onPress={press}
              />
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}
