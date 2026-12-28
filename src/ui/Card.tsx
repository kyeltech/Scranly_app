import React, {createContext, useContext} from 'react';
import {Platform, useWindowDimensions} from 'react-native';
import {SafeAreaProvider, useSafeAreaFrame} from 'react-native-safe-area-context';

const CardTop = createContext(0);

/** How far down the window the screen starts: nothing, unless it is in a card. */
export const useCardTop = () => useContext(CardTop);

/**
 * A screen opened with `presentation: 'modal'`.
 *
 * iPhone draws one as a card that starts part-way down the window. Measured
 * against the window instead of the card, its header left room for a status bar
 * that is not there, and the keyboard covered the button at its foot. So the
 * card gets insets of its own, and says how far down it starts.
 */
export default function Card({children}: {children: React.ReactNode}) {
  return (
    <SafeAreaProvider>
      <Measured>{children}</Measured>
    </SafeAreaProvider>
  );
}

function Measured({children}: {children: React.ReactNode}) {
  const {height} = useWindowDimensions();
  const card = useSafeAreaFrame();
  // It always reaches the bottom, so whatever is missing is at the top. Android
  // opens it full height, and there the difference would be the system bars.
  const top = Platform.OS === 'ios' ? Math.max(height - card.height, 0) : 0;
  return <CardTop.Provider value={top}>{children}</CardTop.Provider>;
}
