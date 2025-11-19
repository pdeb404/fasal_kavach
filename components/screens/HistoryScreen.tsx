import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calendar, TrendingUp, Activity, ChartBar as BarChart3 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AnimatedCard from '@/components/AnimatedCard';
import StatusBadge from '@/components/StatusBadge';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '@/constants/Design';

interface DetectionResult {
  id: string;
  image: string;
  disease: string;
  confidence: number;
  description: string;
  treatment: string;
  prevention: string;
  timestamp: number;
}

export default function HistoryScreen() {
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHistory();
    
    const interval = setInterval(loadHistory, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const loadHistory = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem('plant_history');
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        setHistory(parsedHistory);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
      setHistory([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getHealthStatus = (disease: string) => {
    if (disease.toLowerCase().includes('healthy') || disease.toLowerCase().includes('normal')) {
      return { status: 'healthy' as const, label: 'Healthy' };
    } else if (disease.toLowerCase().includes('mild') || disease.toLowerCase().includes('minor')) {
      return { status: 'warning' as const, label: 'Attention Needed' };
    } else {
      return { status: 'danger' as const, label: 'Needs Treatment' };
    }
  };

  const renderHistoryItem = ({ item, index }: { item: DetectionResult; index: number }) => {
    const healthStatus = getHealthStatus(item.disease);
    
    return (
      <AnimatedCard delay={index * 50} style={styles.historyCard} variant="elevated">
        <Image source={{ uri: item.image }} style={styles.historyImage} />
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'transparent']}
          style={styles.imageGradient}
        />
        <View style={styles.historyContent}>
          <View style={styles.historyHeader}>
            <Text style={styles.diseaseName} numberOfLines={1}>
              {item.disease}
            </Text>
            <StatusBadge
              status={healthStatus.status}
              label={healthStatus.label}
              size="sm"
            />
          </View>
          
          <View style={styles.metaInfo}>
            <Text style={styles.confidence}>
              {Math.round(item.confidence * 100)}% confidence
            </Text>
            <View style={styles.dateContainer}>
              <Calendar size={12} color={Colors.text.tertiary} strokeWidth={2} />
              <Text style={styles.dateText}>{formatDate(item.timestamp)}</Text>
            </View>
          </View>
        </View>
      </AnimatedCard>
    );
  };

  const getStatsData = () => {
    const total = history.length;
    const healthy = history.filter(item => 
      item.disease.toLowerCase().includes('healthy') || 
      item.disease.toLowerCase().includes('normal')
    ).length;
    const needsAttention = total - healthy;
    
    return { total, healthy, needsAttention };
  };

  const stats = getStatsData();

  if (history.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <AnimatedCard style={styles.emptyCard} variant="elevated">
            <LinearGradient
              colors={[Colors.orange[100], Colors.orange[200]]}
              style={styles.emptyIconContainer}
            >
              <TrendingUp size={48} color={Colors.orange[600]} strokeWidth={2} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>No Scans Yet</Text>
            <Text style={styles.emptyText}>
              Start scanning your plants to track their health over time and build your plant care history
            </Text>
            <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
              <LinearGradient
                colors={[Colors.orange[500], Colors.orange[600]]}
                style={styles.refreshButtonGradient}
              >
                <Text style={styles.refreshButtonText}>Refresh</Text>
              </LinearGradient>
            </TouchableOpacity>
          </AnimatedCard>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        <AnimatedCard delay={0} style={styles.statCard}>
          <LinearGradient
            colors={[Colors.orange[500], Colors.orange[600]]}
            style={styles.statIcon}
          >
            <BarChart3 size={18} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total Scans</Text>
        </AnimatedCard>
        
        <AnimatedCard delay={100} style={styles.statCard}>
          <LinearGradient
            colors={[Colors.success[500], Colors.success[600]]}
            style={styles.statIcon}
          >
            <Activity size={18} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={[styles.statNumber, { color: Colors.success[600] }]}>{stats.healthy}</Text>
          <Text style={styles.statLabel}>Healthy</Text>
        </AnimatedCard>
        
        <AnimatedCard delay={200} style={styles.statCard}>
          <LinearGradient
            colors={[Colors.warning[500], Colors.warning[600]]}
            style={styles.statIcon}
          >
            <TrendingUp size={18} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={[styles.statNumber, { color: Colors.warning[600] }]}>{stats.needsAttention}</Text>
          <Text style={styles.statLabel}>Need Care</Text>
        </AnimatedCard>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Layout.screenPadding,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statNumber: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.tight,
  },
  listContainer: {
    padding: Layout.screenPadding,
    paddingTop: 0,
  },
  historyCard: {
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
  },
  historyImage: {
    width: 100,
    height: 100,
    borderTopLeftRadius: BorderRadius.lg,
    borderBottomLeftRadius: BorderRadius.lg,
  },
  imageGradient: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 100,
    height: 50,
  },
  historyContent: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'space-between',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  diseaseName: {
    fontSize: Typography.fontSize.lg,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.md,
    lineHeight: Typography.fontSize.lg * Typography.lineHeight.tight,
  },
  metaInfo: {
    gap: Spacing.sm,
  },
  confidence: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.success[600],
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.tight,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.tertiary,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.tight,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: Layout.screenPadding,
  },
  emptyCard: {
    padding: Spacing['5xl'],
    alignItems: 'center',
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2xl'],
  },
  emptyTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    lineHeight: Typography.fontSize['3xl'] * Typography.lineHeight.tight,
  },
  emptyText: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.base * Typography.lineHeight.relaxed,
    marginBottom: Spacing['2xl'],
  },
  refreshButton: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  refreshButtonGradient: {
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
  },
  refreshButtonText: {
    color: Colors.text.inverse,
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.tight,
  },
});