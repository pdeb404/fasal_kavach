import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, Circle as XCircle } from 'lucide-react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/Design';

interface StatusBadgeProps {
  status: 'healthy' | 'warning' | 'danger';
  label: string;
  style?: any;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ 
  status, 
  label, 
  style, 
  size = 'md' 
}: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'healthy':
        return {
          backgroundColor: Colors.success[50],
          borderColor: Colors.success[200],
          textColor: Colors.success[700],
          icon: <CheckCircle size={size === 'sm' ? 12 : 14} color={Colors.success[600]} />,
        };
      case 'warning':
        return {
          backgroundColor: Colors.warning[50],
          borderColor: Colors.warning[200],
          textColor: Colors.warning[700],
          icon: <AlertTriangle size={size === 'sm' ? 12 : 14} color={Colors.warning[600]} />,
        };
      case 'danger':
        return {
          backgroundColor: Colors.error[50],
          borderColor: Colors.error[200],
          textColor: Colors.error[700],
          icon: <XCircle size={size === 'sm' ? 12 : 14} color={Colors.error[600]} />,
        };
    }
  };

  const config = getStatusConfig();
  const badgeStyle = size === 'sm' ? styles.badgeSmall : styles.badge;
  const textStyle = size === 'sm' ? styles.textSmall : styles.text;

  return (
    <View
      style={[
        badgeStyle,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
        style,
      ]}
    >
      {config.icon}
      <Text style={[textStyle, { color: config.textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  badgeSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.xs - 2,
  },
  text: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.tight,
  },
  textSmall: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.tight,
  },
});