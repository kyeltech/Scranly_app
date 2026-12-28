import React from 'react';
import {Pressable, Text, View} from 'react-native';
import Sheet from './Sheet';
import {Problem} from './SheetPage';
import {useAttempt} from './useAttempt';
import {Button} from './index';
import {type as type_, useTheme} from '../theme';

import {confirmSheet as styles, sheetPage} from '../styles';

/**
 * Asked before something that cannot be undone. What goes, what stays, and a
 * button that says which it is rather than Yes.
 */
export default function ConfirmSheet({
  title,
  body,
  stays,
  warning,
  yes,
  onYes,
  onNo,
}: {
  title: string;
  body: string;
  /** What is not touched, which is the thing people worry about. */
  stays: string;
  warning: string;
  yes: string;
  onYes?: () => Promise<void>;
  onNo?: () => void;
}) {
  const t = useTheme();
  const {failed, attempt} = useAttempt<'yes'>();
  return (
    <View style={sheetPage.scrim}>
      <Sheet>
        <Text style={[type_.sheetTitle, {color: t.text}]}>{title}</Text>
        <Text style={[styles.body, {color: t.text}]}>{body}</Text>
        <Text style={[styles.stays, {color: t.textMuted}]}>{stays}</Text>
        <Problem>{failed ? 'That did not work, so nothing has changed.' : warning}</Problem>
        <View style={styles.actions}>
          <Pressable
            onPress={() => {
              attempt('yes', onYes);
            }}
            accessibilityRole="button"
            style={styles.yes}>
            <Text style={[type_.bodyStrong, styles.yesLabel]}>{failed ? 'Try again' : yes}</Text>
          </Pressable>
          <Button label="Keep it" variant="ghost" onPress={onNo} />
        </View>
      </Sheet>
    </View>
  );
}
