import React, { useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/Design';

interface PulsingButtonProps {
  title: string;
  onPress: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  style?: any;
  disabled?: boolean;
}

export default function PulsingButton({ 
  title, 
  onPress, 
  icon, 
  variant = 'primary',
  size = 'md',
  style,
  disabled = false
}: PulsingButtonProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!disabled) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.01, { duration: 1200 }),
          withTiming(1, { duration: 1200 })
        ),
        -1,
        true
      );
    }
  }, [disabled]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getButtonStyle = () => {
    const baseStyle = [styles.button];
    
    if (size === 'sm') baseStyle.push(styles.buttonSmall);
    if (size === 'lg') baseStyle.push(styles.buttonLarge);
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.text];
    
    if (size === 'sm') baseStyle.push(styles.textSmall);
    if (size === 'lg') baseStyle.push(styles.textLarge);
    
    switch (variant) {
      case 'secondary':
      case 'outline':
        return [...baseStyle, styles.secondaryText];
      default:
        return [...baseStyle, styles.primaryText];
    }
  };

  const renderButtonContent = () => (
    <View style={styles.content}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={getTextStyle()}>{title}</Text>
    </View>
  );

  if (variant === 'outline') {
    return (
      <Animated.View style={[animatedStyle, style]}>
        <TouchableOpacity 
          style={[getButtonStyle(), styles.outlineButton, disabled && styles.disabled]} 
          onPress={onPress}
          disabled={disabled}
          activeOpacity={0.8}
        >
          {renderButtonContent()}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  if (variant === 'secondary') {
    return (
      <Animated.View style={[animatedStyle, style]}>
        <TouchableOpacity 
          style={[getButtonStyle(), disabled && styles.disabled]} 
          onPress={onPress}
          disabled={disabled}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[Colors.neutral[100], Colors.neutral[200]]}
            style={styles.gradientButton}
          >
            {renderButtonContent()}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[animatedStyle, style]}>
      <TouchableOpacity 
        style={[getButtonStyle(), disabled && styles.disabled]} 
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[Colors.orange[500], Colors.orange[600]]}
          style={styles.gradientButton}
        >
          {renderButtonContent()}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    overflow: 'hidden',
    ...Shadows.md,
  },
  buttonSmall: {
    minHeight: 44,
  },
  buttonLarge: {
    minHeight: 64,
  },
  gradientButton: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  outlineButton: {
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.orange[500],
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    ...Shadows.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: Spacing.sm,
  },
  text: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.tight,
  },
  textSmall: {
    fontSize: Typography.fontSize.sm,
  },
  textLarge: {
    fontSize: Typography.fontSize.lg,
  },
  primaryText: {
    color: Colors.text.inverse,
  },
  secondaryText: {
    color: Colors.orange[600],
  },
});