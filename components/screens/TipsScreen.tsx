import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Droplets, Sun, Scissors, Leaf, TriangleAlert as AlertTriangle, Shield, Thermometer, Wind } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AnimatedCard from '@/components/AnimatedCard';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '@/constants/Design';

interface Tip {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  colors: string[];
}

const tips: Tip[] = [
  {
    id: '1',
    title: 'Proper Watering',
    description: 'Water when the top inch of soil feels dry. Most plants prefer deep, infrequent watering over frequent shallow watering.',
    icon: <Droplets size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Watering',
    colors: [Colors.primary[500], Colors.primary[600]],
  },
  {
    id: '2',
    title: 'Light Requirements',
    description: 'Most houseplants need bright, indirect light. Direct sunlight can scorch leaves, while too little light causes leggy growth.',
    icon: <Sun size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Lighting',
    colors: [Colors.orange[500], Colors.orange[600]],
  },
  {
    id: '3',
    title: 'Regular Pruning',
    description: 'Remove dead, damaged, or diseased parts regularly. This promotes healthy growth and prevents disease spread.',
    icon: <Scissors size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Maintenance',
    colors: ['#8b5cf6', '#7c3aed'],
  },
  {
    id: '4',
    title: 'Nutrient Balance',
    description: 'Feed your plants with balanced fertilizer during growing season (spring-summer). Reduce feeding in winter.',
    icon: <Leaf size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Nutrition',
    colors: [Colors.success[500], Colors.success[600]],
  },
  {
    id: '5',
    title: 'Disease Prevention',
    description: 'Ensure good air circulation, avoid overwatering, and quarantine new plants to prevent disease spread.',
    icon: <Shield size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Health',
    colors: ['#06b6d4', '#0891b2'],
  },
  {
    id: '6',
    title: 'Early Detection',
    description: 'Check your plants weekly for signs of pests or disease. Early detection makes treatment much more effective.',
    icon: <AlertTriangle size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Monitoring',
    colors: [Colors.error[500], Colors.error[600]],
  },
  {
    id: '7',
    title: 'Temperature Control',
    description: 'Most plants prefer temperatures between 65-75°F (18-24°C). Avoid sudden temperature changes.',
    icon: <Thermometer size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Environment',
    colors: [Colors.warning[500], Colors.warning[600]],
  },
  {
    id: '8',
    title: 'Air Circulation',
    description: 'Good airflow prevents fungal diseases and strengthens plant stems. Use fans if needed for stagnant areas.',
    icon: <Wind size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    category: 'Environment',
    colors: [Colors.neutral[500], Colors.neutral[600]],
  },
];

export default function TipsScreen() {
  const renderTip = (tip: Tip, index: number) => (
    <AnimatedCard key={tip.id} delay={index * 75} style={styles.tipCard} variant="elevated">
      <LinearGradient
        colors={tip.colors}
        style={styles.iconContainer}
      >
        {tip.icon}
      </LinearGradient>
      <View style={styles.tipContent}>
        <View style={styles.tipHeader}>
          <Text style={styles.tipTitle}>{tip.title}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: tip.colors[0] + '15' }]}>
            <Text style={[styles.categoryText, { color: tip.colors[0] }]}>
              {tip.category}
            </Text>
          </View>
        </View>
        <Text style={styles.tipDescription}>{tip.description}</Text>
      </View>
    </AnimatedCard>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <AnimatedCard style={styles.featuredSection} variant="elevated">
        <LinearGradient
          colors={[Colors.orange[500], Colors.orange[600]]}
          style={styles.featuredGradient}
        >
          <Text style={styles.sectionTitle}>🌱 Essential Care Guide</Text>
          <Text style={styles.sectionDescription}>
            Follow these proven tips to keep your plants thriving and disease-free
          </Text>
        </LinearGradient>
      </AnimatedCard>

      <View style={styles.tipsContainer}>
        {tips.map((tip, index) => renderTip(tip, index))}
      </View>

      <AnimatedCard delay={600} style={styles.footer} variant="elevated">
        <LinearGradient
          colors={[Colors.warning[50], Colors.orange[50]]}
          style={styles.calloutGradient}
        >
          <AlertTriangle size={20} color={Colors.warning[600]} strokeWidth={2.5} />
          <Text style={styles.calloutText}>
            Remember: Every plant species has unique needs. Research your specific plants for the best care!
          </Text>
        </LinearGradient>
      </AnimatedCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  featuredSection: {
    margin: Layout.screenPadding,
    marginTop: 0,
    overflow: 'hidden',
  },
  featuredGradient: {
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.md,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  sectionDescription: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.inverse,
    textAlign: 'center',
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
    opacity: 0.9,
  },
  tipsContainer: {
    padding: Layout.screenPadding,
    paddingTop: 0,
  },
  tipCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    flexDirection: 'row',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  tipContent: {
    flex: 1,
  },
  tipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  tipTitle: {
    fontSize: Typography.fontSize.xl,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.md,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.tight,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  categoryText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.tight,
  },
  tipDescription: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.relaxed,
  },
  footer: {
    margin: Layout.screenPadding,
    marginTop: 0,
    overflow: 'hidden',
  },
  calloutGradient: {
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  calloutText: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.warning[700],
    marginLeft: Spacing.md,
    flex: 1,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.relaxed,
  },
});