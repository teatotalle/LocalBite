import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';

// Supabase email confirmation returns a PKCE code here. Exchange it explicitly
// because the shared Supabase client disables automatic URL session detection.
export default function AuthCallbackScreen() {
  const router = useRouter();
  const [message, setMessage] = useState('Confirming your email…');

  useEffect(() => {
    let active = true;
    const completeSignIn = async () => {
      try {
        if (!supabase) throw new Error('Account services are not configured.');
        const currentUrl = typeof window !== 'undefined' ? new URL(window.location.href) : null;
        const code = currentUrl?.searchParams.get('code');
        const authError = currentUrl?.searchParams.get('error_description') || currentUrl?.searchParams.get('error');
        if (authError) throw new Error(decodeURIComponent(authError));
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (!data.session) throw new Error('This verification link is invalid or has expired. Please request a new one.');
        }
        if (active) {
          setMessage('Email confirmed. Taking you to LocalBite…');
          router.replace('/(tabs)');
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : 'We could not confirm your email. Please request a new link.');
      }
    };
    void completeSignIn();
    return () => { active = false; };
  }, [router]);

  return (
    <View style={styles.page}>
      <ActivityIndicator size="large" color="#1E5738" />
      <Text style={styles.title}>Email verification</Text>
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.hint}>You can close this page once you reach the LocalBite home screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: '100%', backgroundColor: '#F8F8F4', alignItems: 'center', justifyContent: 'center', padding: 28 },
  title: { color: '#1D2C22', fontSize: 22, fontWeight: '900', marginTop: 20 },
  message: { color: '#476B4F', fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  hint: { color: '#899187', fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 24 },
});
