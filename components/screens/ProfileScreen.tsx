import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Settings, CircleHelp as HelpCircle, Info, Trash2, Star, Share, Sparkles, Mail, Code } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AnimatedCard from '@/components/AnimatedCard';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '@/constants/Design';

export default function ProfileScreen() {
  const clearHistory = async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all scan history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('plant_history');
              await AsyncStorage.removeItem('plantHistory');
              await AsyncStorage.removeItem('scan_history');
              
              Alert.alert(
                'Success', 
                'Scan history has been cleared successfully. You may need to refresh the History tab to see the changes.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      console.log('History cleared successfully');
                    }
                  }
                ]
              );
            } catch (error) {
              console.error('Error clearing history:', error);
              Alert.alert(
                'Error', 
                'Failed to clear history. Please try again.',
                [{ text: 'OK' }]
              );
            }
          },
        },
      ]
    );
  };

  const handleRateApp = () => {
    Alert.alert(
      'Rate Fasal Kavach',
      'Thank you for using our app! Your feedback helps us improve.',
      [{ text: 'OK' }]
    );
  };

  const handleShare = () => {
    Alert.alert(
      'Share App',
      'Tell your friends about Fasal Kavach and help them keep their plants healthy!',
      [{ text: 'OK' }]
    );
  };

  const handleHelp = () => {
    Alert.alert(
      'Help & Support',
      'Need help with Fasal Kavach? We\'re here to assist you!\n\nContact us at: debprogyan@gmail.com',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Email',
          onPress: () => {
            const emailUrl = 'mailto:debprogyan@gmail.com?subject=Fasal Kavach Support&body=Hi, I need help with Fasal Kavach app.';
            Linking.openURL(emailUrl).catch(() => {
              Alert.alert(
                'Email Not Available',
                'Please send your support request to: debprogyan@gmail.com',
                [{ text: 'OK' }]
              );
            });
          }
        }
      ]
    );
  };

  const handleDeveloperInfo = () => {
    Alert.alert(
      'Developer Information',
      'Fasal Kavach is developed by Progyan Deb\n\n📧 Email: debprogyan@gmail.com\n🌱 Passionate about AI and plant care\n\nThank you for using our app!',
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Contact Developer',
          onPress: () => {
            const emailUrl = 'mailto:debprogyan@gmail.com?subject=Fasal Kavach - Developer Contact&body=Hi Progyan, I wanted to reach out regarding Fasal Kavach.';
            Linking.openURL(emailUrl).catch(() => {
              Alert.alert(
                'Email Not Available',
                'Please contact the developer at: debprogyan@gmail.com',
                [{ text: 'OK' }]
              );
            });
          }
        }
      ]
    );
  };

  const handleViewStorageInfo = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const historyKeys = keys.filter(key => 
        key.includes('history') || key.includes('plant') || key.includes('scan')
      );
      
      Alert.alert(
        'Storage Info',
        `Found ${historyKeys.length} history-related storage keys:\n${historyKeys.join('\n')}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Could not retrieve storage information');
    }
  };

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    colors = [Colors.neutral[500], Colors.neutral[600]],
    destructive = false,
    delay = 0
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress: () => void;
    colors?: string[];
    destructive?: boolean;
    delay?: number;
  }) => (
    <AnimatedCard delay={delay} style={[styles.menuItem, destructive && styles.destructiveItem]} variant="elevated">
      <TouchableOpacity style={styles.menuButton} onPress={onPress} activeOpacity={0.7}>
        <LinearGradient
          colors={colors}
          style={styles.menuIcon}
        >
          {icon}
        </LinearGradient>
        <View style={styles.menuContent}>
          <Text style={[styles.menuTitle, destructive && styles.destructiveText]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.menuSubtitle}>{subtitle}</Text>
          )}
        </View>
      </TouchableOpacity>
    </AnimatedCard>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Manage your Fasal Kavach experience</Text>
      </View>

      <AnimatedCard style={styles.profileCard} variant="elevated">
        <LinearGradient
          colors={[Colors.primary[500], Colors.primary[600]]}
          style={styles.avatarContainer}
        >
          <User size={28} color={Colors.text.inverse} strokeWidth={2.5} />
        </LinearGradient>
        <Text style={styles.userName}>ROOT</Text>
        <Text style={styles.userSubtitle}>Still in production</Text>
      </AnimatedCard>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Features</Text>
        
        <MenuItem
          icon={<Star size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Rate Fasal Kavach"
          subtitle="Help us improve with your feedback"
          onPress={handleRateApp}
          colors={[Colors.warning[500], Colors.warning[600]]}
          delay={100}
        />
        
        <MenuItem
          icon={<Share size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Share with Friends"
          subtitle="Spread the love for healthy plants"
          onPress={handleShare}
          colors={[Colors.primary[500], Colors.primary[600]]}
          delay={200}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support & Info</Text>
        
        <MenuItem
          icon={<Mail size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Help & Support"
          subtitle="Contact us at debprogyan@gmail.com"
          onPress={handleHelp}
          colors={['#8b5cf6', '#7c3aed']}
          delay={300}
        />

        <MenuItem
          icon={<Code size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Developer Info"
          subtitle="Meet the creator - Progyan Deb"
          onPress={handleDeveloperInfo}
          colors={['#f59e0b', '#d97706']}
          delay={350}
        />
        
        <MenuItem
          icon={<Info size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="About Fasal Kavach"
          subtitle="Version 1.0.0"
          onPress={() => Alert.alert(
            'About Fasal Kavach',
            'Fasal Kavach uses advanced machine learning to help you identify and treat plant diseases. Our AI is powered by Google Gemini and trained on thousands of plant images.\n\nDeveloped by: Progyan Deb\nSupport: debprogyan@gmail.com',
            [{ text: 'OK' }]
          )}
          colors={['#06b6d4', '#0891b2']}
          delay={400}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        
        <MenuItem
          icon={<Trash2 size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Clear Scan History"
          subtitle="Delete all saved scans permanently"
          onPress={clearHistory}
          colors={[Colors.error[500], Colors.error[600]]}
          destructive
          delay={500}
        />

        <MenuItem
          icon={<Settings size={18} color={Colors.text.inverse} strokeWidth={2.5} />}
          title="Storage Debug Info"
          subtitle="View storage keys (debug)"
          onPress={handleViewStorageInfo}
          colors={[Colors.neutral[500], Colors.neutral[600]]}
          delay={600}
        />
      </View>

      <AnimatedCard delay={700} style={styles.footer} variant="elevated">
        <LinearGradient
          colors={[Colors.success[50], Colors.success[100]]}
          style={styles.footerGradient}
        >
          <Text style={styles.footerText}>
            Made with 🌱 for plant lovers everywhere
          </Text>
          <Text style={styles.versionText}>
            Fasal Kavach v1.0.0 • Powered by Google Gemini
          </Text>
          <Text style={styles.developerText}>
            Developed by Progyan Deb
          </Text>
          <Text style={styles.supportText}>
            Support: debprogyan@gmail.com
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
  header: {
    padding: Layout.screenPadding,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
  },
  profileCard: {
    margin: Layout.screenPadding,
    marginTop: 0,
    padding: Spacing['3xl'],
    alignItems: 'center',
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  userName: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  userSubtitle: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
  },
  section: {
    marginBottom: Spacing['3xl'],
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    paddingHorizontal: Layout.screenPadding,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.tight,
  },
  menuItem: {
    marginHorizontal: Layout.screenPadding,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  destructiveItem: {
    borderWidth: 1,
    borderColor: Colors.error[200],
  },
  menuButton: {
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: Typography.fontSize.lg,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.lg * Typography.lineHeight.tight,
  },
  destructiveText: {
    color: Colors.error[600],
  },
  menuSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  footer: {
    margin: Layout.screenPadding,
    marginTop: 0,
    overflow: 'hidden',
  },
  footerGradient: {
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.success[700],
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
  },
  versionText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.normal,
  },
  developerText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.primary[600],
    textAlign: 'center',
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.normal,
  },
  supportText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.success[600],
    textAlign: 'center',
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.normal,
  },
});