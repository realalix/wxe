import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";
import HomeScreen from "../screens/HomeScreen";
import WorkoutsScreen from "../screens/WorkoutsScreen";
import YogaScreen from "../screens/YogaScreen";
import ProgressScreen from "../screens/ProgressScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ExerciseLibraryScreen from "../screens/ExerciseLibraryScreen";
import WorkoutSessionScreen from "../screens/WorkoutSessionScreen";
import YogaPlayerScreen from "../screens/YogaPlayerScreen";
import ExerciseDetailScreen from "../screens/ExerciseDetailScreen";

const Tab = createBottomTabNavigator({
  screens: {
    Home: { screen: HomeScreen, options: { tabBarIcon: () => <Ionicons name="home" size={24} color="#b8f542" /> } },
    Workouts: { screen: WorkoutsScreen, options: { tabBarIcon: () => <Ionicons name="barbell" size={24} color="#b8f542" /> } },
    Yoga: { screen: YogaScreen, options: { tabBarIcon: () => <Ionicons name="flower" size={24} color="#a78bfa" /> } },
    Progress: { screen: ProgressScreen, options: { tabBarIcon: () => <Ionicons name="trending-up" size={24} color="#34d399" /> } },
    Profile: { screen: ProfileScreen, options: { tabBarIcon: () => <Ionicons name="person" size={24} color="#b8f542" /> } },
  },
  screenOptions: {
    headerShown: false,
    tabBarStyle: {
      backgroundColor: "#0c0c14",
      borderTopColor: "rgba(255,255,255,0.08)",
      borderTopWidth: 1,
    },
  },
});

const Stack = createNativeStackNavigator();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="MainTabs">
        <Stack.Screen name="MainTabs" component={Tab as any} options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="WorkoutSession" component={WorkoutSessionScreen} options={{ presentation: "fullScreenModal", headerShown: false }} />
        <Stack.Screen name="YogaPlayer" component={YogaPlayerScreen} options={{ presentation: "fullScreenModal", headerShown: false }} />
        <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ presentation: "modal", headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
