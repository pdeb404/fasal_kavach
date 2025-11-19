import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { Colors, Shadows, BorderRadius } from '@/constants/Design';

interface AnimatedCardProps {
  children: React.ReactNode;
  delay?: number;
  style?: any;
  variant?: 'default' | 'elevated' | 'outlined';
}

export default function AnimatedCard({ 
  children, 
  delay = 0, 
  style, 
  variant = 'default' 
}: AnimatedCardProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const scale = useSharedValue(0.98);

  useEffect(() => {
    opacity.value = withDelay(delay, withSpring(1, { damping: 20, stiffness: 120 }));
    translateY.value = withDelay(delay, withSpring(0, { damping: 20, stiffness: 120 }));
    scale.value = withDelay(delay, withSpring(1, { damping: 20, stiffness: 120 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const getCardStyle = () => {
    switch (variant) {
      case 'elevated':
        return [styles.card, styles.elevated];
      case 'outlined':
        return [styles.card, styles.outlined];
      default:
        return styles.card;
    }
  };

  return (
    <Animated.View style={[getCardStyle(), animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  elevated: {
    ...Shadows.lg,
  },
  outlined: {
    borderWidth: 1,
    borderColor: Colors.neutral[200],
    ...Shadows.sm,
  },
});