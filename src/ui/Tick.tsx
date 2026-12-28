import React from 'react';
import {View} from 'react-native';
import {Check} from './icons';
import {brand, useTheme} from '../theme';

import {tick as styles} from '../styles';

/** The box in a row that can be chosen. The row is what is pressed, and says so. */
export default function Tick({on}: {on: boolean}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.box,
        on
          ? {backgroundColor: brand.lime, borderColor: brand.lime}
          : {borderColor: t.controlLine},
      ]}>
      {on ? <Check colour={brand.onLime} size={15} /> : null}
    </View>
  );
}
