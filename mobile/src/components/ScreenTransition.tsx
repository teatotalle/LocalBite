import React from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

export default function ScreenTransition({ children }: { children: React.ReactNode }) {
  return <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(140)} style={{ flex: 1 }}>
    {children}
  </Animated.View>;
}
