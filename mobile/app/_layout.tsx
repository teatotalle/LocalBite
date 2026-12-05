import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { CartProvider } from '../src/context/CartContext';
import { WalletProvider } from '../src/context/WalletContext';
import { AuthProvider } from '../src/context/AuthContext';
import { useColorScheme } from '@/components/useColorScheme';
import { View } from 'react-native';
import ActiveOrderTracker from '../src/components/ActiveOrderTracker';
export { ErrorBoundary } from 'expo-router';
export const unstable_settings = { anchor: '(tabs)' };
SplashScreen.preventAutoHideAsync();
export default function RootLayout() {
 const [loaded,error]=useFonts({SpaceMono:require('../assets/fonts/SpaceMono-Regular.ttf')});
 useEffect(()=>{if(error)throw error;},[error]);
 useEffect(()=>{if(loaded)SplashScreen.hideAsync();},[loaded]);
 if(!loaded)return null;
 return <AuthProvider><CartProvider><WalletProvider><RootLayoutNav/></WalletProvider></CartProvider></AuthProvider>;
}
function RootLayoutNav(){
 const colorScheme=useColorScheme();
 return <ThemeProvider value={colorScheme==='dark'?DarkTheme:DefaultTheme}><View style={{flex:1}}><Stack screenOptions={{ animation: 'slide_from_right', animationDuration: 240, gestureEnabled: true }}>
  <Stack.Screen name="(tabs)" options={{headerShown:false}}/>
  <Stack.Screen name="search" options={{headerShown:false}}/>
  <Stack.Screen name="restaurants/index" options={{headerShown:false}}/>
  <Stack.Screen name="restaurants/[id]" options={{headerShown:false}}/>
  <Stack.Screen name="locality" options={{headerShown:false}}/>
  <Stack.Screen name="address-map" options={{headerShown:false}}/>
  <Stack.Screen name="address-details" options={{headerShown:false}}/>
  <Stack.Screen name="auth" options={{headerShown:false}}/>
  <Stack.Screen name="profile" options={{headerShown:false}}/>
  <Stack.Screen name="orders" options={{headerShown:false}}/>
  <Stack.Screen name="personal-information" options={{headerShown:false}}/>
  <Stack.Screen name="restaurant-dashboard" options={{headerShown:false}}/>
  <Stack.Screen name="admin-dashboard" options={{headerShown:false}}/>
  <Stack.Screen name="cart" options={{headerShown:false}}/>
  <Stack.Screen name="checkout" options={{headerShown:false}}/>
  <Stack.Screen name="order-confirmation" options={{headerShown:false}}/>
  <Stack.Screen name="modal" options={{presentation:'modal'}}/>
 </Stack><ActiveOrderTracker/></View></ThemeProvider>;
}
