import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Camera, History, BookOpen, User, X, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius, Layout, Shadows } from '@/constants/Design';

type Screen = 'scan' | 'history' | 'tips' | 'profile';

interface DrawerNavigationProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onClose: () => void;
}

interface MenuItem {
  id: Screen;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  colors: string[];
}

const menuItems: MenuItem[] = [
  {
    id: 'scan',
    title: 'Plant Scanner',
    subtitle: 'AI disease detection',
    icon: <Camera size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    colors: [Colors.primary[500], Colors.primary[600]],
  },
  {
    id: 'history',
    title: 'Scan History',
    subtitle: 'View past scans',
    icon: <History size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    colors: [Colors.orange[500], Colors.orange[600]],
  },
  {
    id: 'tips',
    title: 'Plant Care Tips',
    subtitle: 'Expert advice',
    icon: <BookOpen size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    colors: [Colors.success[500], Colors.success[600]],
  },
  {
    id: 'profile',
    title: 'Profile',
    subtitle: 'Settings & more',
    icon: <User size={20} color={Colors.text.inverse} strokeWidth={2.5} />,
    colors: [Colors.warning[500], Colors.warning[600]],
  },
];

export default function DrawerNavigation({ 
  currentScreen, 
  onNavigate, 
  onClose 
}: DrawerNavigationProps) {
  return (
    <SafeAreaView style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <X size={20} color={Colors.text.secondary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* App Title Section */}
        <View style={styles.titleSection}>
          <LinearGradient
            colors={[Colors.orange[500], Colors.primary[500]]}
            style={styles.titleIcon}
          >
            <Sparkles size={24} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={styles.titleText}>Fasal Kavach</Text>
          <Text style={styles.titleSubtext}>AI-Powered Plant Care</Text>
        </View>

        {/* User Profile Section */}
        <View style={styles.profileSection}>
          <LinearGradient
            colors={[Colors.orange[400], Colors.orange[500]]}
            style={styles.avatarContainer}
          >
            <User size={24} color={Colors.text.inverse} strokeWidth={2.5} />
          </LinearGradient>
          <Text style={styles.userName}>ROOT</Text>
          <Text style={styles.userSubtitle}>Still in production</Text>
        </View>

        {/* Navigation Menu */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                currentScreen === item.id && styles.activeMenuItem,
              ]}
              onPress={() => onNavigate(item.id)}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={item.colors}
                style={[
                  styles.menuIcon,
                  currentScreen === item.id && styles.activeMenuIcon,
                ]}
              >
                {item.icon}
              </LinearGradient>
              <View style={styles.menuContent}>
                <Text style={[
                  styles.menuTitle,
                  currentScreen === item.id && styles.activeMenuTitle,
                ]}>
                  {item.title}
                </Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
              {currentScreen === item.id && (
                <LinearGradient
                  colors={[Colors.orange[400], Colors.orange[500]]}
                  style={styles.activeIndicator}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <LinearGradient
            colors={[Colors.orange[50], Colors.warning[50]]}
            style={styles.footerGradient}
          >
            <Text style={styles.footerText}>
              Made with 🌱 for plant lovers
            </Text>
            <Text style={styles.versionText}>
              Version 1.0.0
            </Text>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.background,
    zIndex: 1,
  },
  headerSpacer: {
    flex: 1,
  },
  closeButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.orange[50],
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.orange[100],
  },
  titleIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  titleText: {
    fontSize: Typography.fontSize['2xl'],
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize['2xl'] * Typography.lineHeight.tight,
  },
  titleSubtext: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  profileSection: {
    alignItems: 'center',
    padding: Layout.screenPadding,
    paddingVertical: Spacing['2xl'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.orange[100],
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  userName: {
    fontSize: Typography.fontSize.lg,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.lg * Typography.lineHeight.tight,
  },
  userSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  menuContainer: {
    paddingTop: Spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    position: 'relative',
  },
  activeMenuItem: {
    backgroundColor: Colors.orange[50],
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    ...Shadows.sm,
  },
  activeMenuIcon: {
    ...Shadows.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: Typography.fontSize.base,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.tight,
  },
  activeMenuTitle: {
    color: Colors.orange[700],
  },
  menuSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  activeIndicator: {
    position: 'absolute',
    right: Spacing.lg,
    width: 4,
    height: 24,
    borderRadius: BorderRadius.sm,
  },
  footer: {
    padding: Layout.screenPadding,
    paddingTop: Spacing['2xl'],
  },
  footerGradient: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.orange[700],
    marginBottom: Spacing.xs,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  versionText: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.tertiary,
    lineHeight: Typography.fontSize.xs * Typography.lineHeight.normal,
  },
});