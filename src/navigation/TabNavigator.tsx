import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsiveLayout } from '../utils/responsive';
import { useLanguage } from '../contexts/LanguageContext';
import { DesignSystem } from '../constants/designSystem';
import { LAYOUT } from '../constants/layout';
import type { RootStackParamList } from './index';
import { MotionPressable } from '../components/ui/motion';

// Screens
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import NotesScreen from '../screens/NotesScreen';
import PasswordGeneratorScreen from '../screens/PasswordGeneratorScreen';

// Screen Wrapper
import ScreenWrapper from '../components/ScreenWrapper';

// Navigation parameter type definitions
export type TabParamList = {
  Home: { categoryFilter?: string } | undefined;
  PasswordGenerator: { onSelect?: (password: string) => void } | undefined;
  Notes: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

// Text-heavy and form tabs keep a readable line length on large windows.
const READABLE_CONTENT = { maxWidth: DesignSystem.layout.maxReadableWidth };

// Screens wrapped with ScreenWrapper; components use hooks for navigation and route data
const WrappedHomeScreen: React.FC = () => (
  <ScreenWrapper>
    <HomeScreen />
  </ScreenWrapper>
);

const WrappedPasswordGeneratorScreen: React.FC = () => (
  <ScreenWrapper style={READABLE_CONTENT}>
    <PasswordGeneratorScreen />
  </ScreenWrapper>
);

const WrappedNotesScreen: React.FC = () => (
  <ScreenWrapper style={READABLE_CONTENT}>
    <NotesScreen />
  </ScreenWrapper>
);

const WrappedSettingsScreen: React.FC = () => (
  <ScreenWrapper style={READABLE_CONTENT}>
    <SettingsScreen />
  </ScreenWrapper>
);

// Custom TabBar component using React Navigation BottomTabBarProps
const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const layout = useResponsiveLayout();

  // Four real destinations. Adding a password is a distinct action, not a tab.
  const tabs = [
    {
      name: 'Home',
      icon: 'home',
      iconOutline: 'home-outline',
      routeIndex: 0,
      label: t('tab_vault'),
    },
    {
      name: 'PasswordGenerator',
      icon: 'key',
      iconOutline: 'key-outline',
      routeIndex: 1,
      label: t('tab_generator'),
    },
    {
      name: 'Notes',
      icon: 'document-text',
      iconOutline: 'document-text-outline',
      routeIndex: 2,
      label: t('tab_notes'),
    },
    {
      name: 'Settings',
      icon: 'settings',
      iconOutline: 'settings-outline',
      routeIndex: 3,
      label: t('tab_settings'),
    },
  ];

  const handleTabPress = (tab: (typeof tabs)[0]) => {
    // Handle regular tab navigation
    const isFocused = state.index === tab.routeIndex;
    const route = state.routes[tab.routeIndex];

    if (!route) return;

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    // navigation.navigate has complex overloads, so use a locally typed proxy
    const navigate = navigation.navigate.bind(navigation) as (
      name: string,
      params?: Record<string, unknown>,
    ) => void;

    if (!isFocused && !event.defaultPrevented) {
      if (tab.name === 'Home') {
        navigate('Home', { categoryFilter: undefined });
      } else {
        navigate(tab.name);
      }
    } else if (isFocused && tab.name === 'Home') {
      navigate('Home', { categoryFilter: undefined });
    }
  };

  const handleAdd = () => {
    const parentNav = navigation.getParent();
    if (parentNav) {
      (
        parentNav as unknown as {
          navigate: (route: keyof RootStackParamList, params?: unknown) => void;
        }
      ).navigate('PasswordDetail', { mode: 'create' });
    }
  };

  const isHomeTab = state.index === 0;

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: Math.max(insets.bottom, DesignSystem.spacing.s),
          backgroundColor: theme.colors.backgroundElevated,
          borderTopColor: theme.colors.divider,
        },
      ]}
    >
      <View
        style={[
          styles.tabBar,
          {
            maxWidth: Math.min(layout.maxContentWidth, 720),
          },
        ]}
      >
        {isHomeTab ? (
          <MotionPressable
            accessibilityLabel={t('add_password')}
            accessibilityRole="button"
            onPress={handleAdd}
            style={[styles.fab, { backgroundColor: theme.colors.primary }, theme.shadows.medium]}
          >
            <Ionicons name="add" size={26} color={theme.colors.onPrimary} />
          </MotionPressable>
        ) : null}

        {tabs.map((tab) => {
          const isFocused = state.index === tab.routeIndex;
          const iconName = isFocused ? tab.icon : tab.iconOutline;

          return (
            <MotionPressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={tab.label}
              key={tab.name}
              onPress={() => handleTabPress(tab)}
              style={styles.tabItem}
              hitSlop={4}
            >
              <View
                style={[
                  styles.iconWrap,
                  isFocused && { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Ionicons
                  name={iconName as any}
                  size={DesignSystem.iconSizes.md}
                  color={isFocused ? theme.colors.primary : theme.colors.textSecondary}
                />
              </View>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={DesignSystem.accessibility.maxFontSizeMultiplier}
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                  },
                  isFocused && { fontFamily: DesignSystem.fonts.mainSemiBold },
                ]}
              >
                {tab.label}
              </Text>
            </MotionPressable>
          );
        })}
      </View>
    </View>
  );
};

const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        // Hide the default TabBar because this app uses a custom one
        tabBarStyle: { display: 'none' },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={WrappedHomeScreen} />
      <Tab.Screen name="PasswordGenerator" component={WrappedPasswordGeneratorScreen} />
      <Tab.Screen name="Notes" component={WrappedNotesScreen} />
      <Tab.Screen name="Settings" component={WrappedSettingsScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    overflow: 'visible',
  },
  tabBar: {
    flexDirection: 'row',
    minHeight: LAYOUT.tabBarHeight,
    width: '100%',
    paddingHorizontal: DesignSystem.spacing.s,
    paddingTop: DesignSystem.spacing.xs,
    alignItems: 'center',
    position: 'relative',
  },
  tabItem: {
    flex: 1,
    minWidth: 52,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: DesignSystem.spacing.xxs,
    gap: DesignSystem.spacing.xxs,
  },
  iconWrap: {
    width: 44,
    height: 28,
    borderRadius: DesignSystem.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    ...DesignSystem.text('micro'),
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    top: -(LAYOUT.fabSize + DesignSystem.spacing.l),
    right: DesignSystem.spacing.s,
    width: LAYOUT.fabSize,
    height: LAYOUT.fabSize,
    borderRadius: DesignSystem.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: DesignSystem.zIndex.floatingAction,
  },
});

export default TabNavigator;
