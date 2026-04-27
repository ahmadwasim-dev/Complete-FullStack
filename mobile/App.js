import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { COLORS } from './src/theme';

// Screens
import AuthScreen    from './src/screens/AuthScreen';
import HomeScreen    from './src/screens/HomeScreen';
import ChatScreen    from './src/screens/ChatScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Announcements, Meetings, Events — simple list screens
import AnnouncementsScreen from './src/screens/AnnouncementsScreen';
import MeetingsScreen      from './src/screens/MeetingsScreen';
import EventsScreen        from './src/screens/EventsScreen';

const Stack  = createNativeStackNavigator();
const Tab    = createBottomTabNavigator();

// Tab icons per role
const TAB_ICONS = {
  Home:         '🏠',
  Announcements:'📢',
  Chat:         '💬',
  Services:     '🔧',
  Profile:      '👤',
};

function TabIcon({ name, focused }) {
  return (
    <View style={{ alignItems:'center' }}>
      <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.5 }}>{TAB_ICONS[name]}</Text>
    </View>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const isAdmin   = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray400,
        tabBarStyle: {
          backgroundColor: COLORS.white, borderTopWidth:1, borderTopColor: COLORS.gray200,
          paddingBottom:6, paddingTop:6, height:62,
        },
        tabBarLabelStyle: { fontSize:11, fontWeight:'600' },
        headerStyle:      { backgroundColor: COLORS.dark },
        headerTintColor:  COLORS.white,
        headerTitleStyle: { fontWeight:'800', fontSize:17 },
      })}>

      <Tab.Screen name="Home"          component={HomeScreen}
        options={{ title:'Panchaat 🏘️', headerTitle:'Panchaat' }} />

      <Tab.Screen name="Announcements" component={AnnouncementsScreen}
        options={{ title:'Notices', headerTitle:'📢 Announcements' }} />

      <Tab.Screen name="Chat"          component={ChatScreen}
        options={{ title:'Chat', headerTitle:'💬 Community Chat' }} />

      <Tab.Screen name="Services"      component={ServicesScreen}
        options={{ title:'Services', headerTitle:'🔧 Services Directory' }} />

      <Tab.Screen name="Profile"       component={ProfileScreen}
        options={{ title:'Profile', headerTitle:'👤 My Profile' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor: COLORS.dark }}>
      <Text style={{ fontSize:42, marginBottom:16 }}>🏘️</Text>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={{ color: COLORS.gray400, marginTop:12, fontSize:13 }}>Loading Panchaat...</Text>
    </View>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen name="Main"     component={MainTabs} />
            <Stack.Screen name="Meetings" component={MeetingsScreen}
              options={{ headerShown:true, title:'📅 Meetings', headerStyle:{ backgroundColor: COLORS.dark }, headerTintColor: COLORS.white, headerTitleStyle:{ fontWeight:'800' } }} />
            <Stack.Screen name="Events"   component={EventsScreen}
              options={{ headerShown:true, title:'🎉 Events', headerStyle:{ backgroundColor: COLORS.dark }, headerTintColor: COLORS.white, headerTitleStyle:{ fontWeight:'800' } }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
