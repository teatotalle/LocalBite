import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '../src/lib/supabase';
import { useAuth } from '../src/context/AuthContext';

type Mode = 'login' | 'signup';
type Method = 'email' | 'phone';

export default function AuthScreen() {
  const router = useRouter();
  const { session, configured, signOut } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [sellerMode, setSellerMode] = useState(false);
  const [method, setMethod] = useState<Method>('email');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpPending, setOtpPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const normalizedPhone = '+91' + phone.replace(/\D/g, '').replace(/^91/, '');
  const validPhone = /^\+91[6-9]\d{9}$/.test(normalizedPhone);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const resetFeedback = () => { setMessage(''); setOtpPending(false); setOtp(''); };

  const resetPassword = async () => {
    setMessage('');
    if (!supabase || !validEmail) {
      setMessage('Enter a valid email address. Password recovery becomes available when the backend is connected.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: 'https://venadfood.netlify.app/auth/callback?next=/auth' });
      if (error) throw error;
      setMessage('If an account exists for that email, a recovery link will be sent.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not send the recovery email.');
    } finally { setBusy(false); }
  };

  const sendPhoneOtp = async () => {
    setMessage('');
    if (!name.trim() && mode === 'signup') { setMessage('Full name is required.'); return; }
    if (!validPhone) { setMessage('Enter a valid 10-digit Indian mobile number. The +91 country code is added automatically.'); return; }
    if (!supabase || !configured) { setMessage('Mobile OTP is not connected yet. Configure Supabase Phone Auth and an SMS provider before testing real OTP delivery.'); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalizedPhone,
        options: { shouldCreateUser: mode === 'signup', data: mode === 'signup' ? { display_name: name.trim(), phone: normalizedPhone } : undefined },
      });
      if (error) throw error;
      setOtpPending(true);
      setMessage('We sent a one-time code to ' + normalizedPhone + '. Enter it below to continue.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not send the OTP. Please try again.');
    } finally { setBusy(false); }
  };

  const verifyPhoneOtp = async () => {
    setMessage('');
    if (!/^\d{6}$/.test(otp.trim())) { setMessage('Enter the 6-digit OTP.'); return; }
    if (!supabase) { setMessage('OTP verification is not available in demo mode.'); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.verifyOtp({ phone: normalizedPhone, token: otp.trim(), type: 'sms' });
      if (error) throw error;
      router.replace('/(tabs)');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That code could not be verified. Request a new OTP and try again.');
    } finally { setBusy(false); }
  };

  const submitEmail = async () => {
    setMessage('');
    if (!validEmail) { setMessage('Enter a valid email address.'); return; }
    if (password.length < 8) { setMessage('Password must contain at least 8 characters.'); return; }
    if (mode === 'signup') {
      if (!name.trim() || !phone.trim()) { setMessage('Full name and phone number are required.'); return; }
      if (!validPhone) { setMessage('Enter a valid 10-digit Indian mobile number.'); return; }
      if (password !== confirmPassword) { setMessage('The passwords do not match.'); return; }
    }

    if (!supabase || !configured) { setMessage('Account services are not connected yet. This form is a preview; no account or password is being saved.'); return; }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { display_name: name.trim(), phone: normalizedPhone }, emailRedirectTo: 'https://venadfood.netlify.app/auth/callback' },
        });
        if (error) throw error;
        setMessage(data.session ? 'Your account has been created. You are signed in.' : 'Account created. Check your email for the verification link before signing in.');
        if (data.session) router.replace('/(tabs)');
      } else {
        const { data: signInData, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) throw error;
        if (sellerMode) {
          const { data: memberships, error: membershipError } = await supabase
            .from('restaurant_members')
            .select('restaurant_id, membership_role')
            .eq('user_id', signInData.user.id)
            .eq('is_active', true);
          if (membershipError) throw membershipError;
          if (!memberships?.length) {
            setMessage('This account does not have an active restaurant partner invitation. Contact the LocalBite team if you believe this is a mistake.');
            return;
          }
          if (memberships.length > 1) {
            setMessage('This account belongs to more than one restaurant. Restaurant selection will be available in the next partner portal update.');
            return;
          }
          router.replace({ pathname: '/restaurant-dashboard', params: { restaurantId: memberships[0].restaurant_id } });
        } else {
          router.replace('/(tabs)');
        }
      }
    } catch (error) {
      const detail = error && typeof error === 'object' && 'message' in error ? String(error.message) : String(error ?? 'Unknown error');
      setMessage(detail || 'We could not complete that request. Please try again.');
    } finally { setBusy(false); }
  };

  const required = (label: string) => <Text style={s.label}>{label} <Text style={s.required}>*</Text></Text>;

  return (
    <View style={s.page}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}><Text style={s.back}>BACK</Text></TouchableOpacity>
          <View style={s.brand}><Text style={s.brandIcon}>LB</Text><Text style={s.brandName}>Your local favourites</Text></View>
          <Text style={s.eyebrow}>WELCOME TO YOUR TOWN</Text>
          <Text style={s.title}>{session ? 'You are signed in' : sellerMode ? 'Seller portal sign in' : mode === 'login' ? 'Welcome back' : 'Create your account'}</Text>
          <Text style={s.subtitle}>{session ? 'Your account is connected.' : sellerMode ? 'Sign in to manage your restaurant, menu, delivery areas and orders.' : 'Sign in or create an account to keep your details and orders together.'}</Text>

          {(!configured || sellerMode) && <View style={s.notice}><Text style={s.noticeText}>{sellerMode ? 'SELLER PORTAL | Access is granted only to accounts with an active restaurant membership.' : 'PREVIEW MODE | Email accounts and SMS OTP require configured authentication providers.'}</Text></View>}
          {session && !sellerMode ? (
            <>
              <TouchableOpacity style={s.primary} onPress={() => router.replace('/(tabs)')}><Text style={s.primaryText}>Continue shopping</Text></TouchableOpacity>
              <TouchableOpacity style={s.secondary} onPress={async () => { try { await signOut(); setMessage('You have been signed out.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Sign out failed.'); } }}><Text style={s.secondaryText}>Sign out</Text></TouchableOpacity>
              {!!message && <Text style={s.message}>{message}</Text>}
            </>
          ) : (
            <>
              {!sellerMode && <View style={s.switcher}>
                <TouchableOpacity style={[s.switchTab, mode === 'login' && s.switchActive]} onPress={() => { setMode('login'); resetFeedback(); }}><Text style={[s.switchText, mode === 'login' && s.switchTextActive]}>Log in</Text></TouchableOpacity>
                <TouchableOpacity style={[s.switchTab, mode === 'signup' && s.switchActive]} onPress={() => { setMode('signup'); resetFeedback(); }}><Text style={[s.switchText, mode === 'signup' && s.switchTextActive]}>Create account</Text></TouchableOpacity>
              </View>}
              {!sellerMode && <View style={s.methodRow}>
                <TouchableOpacity style={[s.methodButton, method === 'email' && s.methodActive]} onPress={() => { setMethod('email'); resetFeedback(); }}><Text style={[s.methodText, method === 'email' && s.methodTextActive]}>Email & password</Text></TouchableOpacity>
                <TouchableOpacity style={[s.methodButton, method === 'phone' && s.methodActive]} onPress={() => { setMethod('phone'); resetFeedback(); }}><Text style={[s.methodText, method === 'phone' && s.methodTextActive]}>Mobile OTP</Text></TouchableOpacity>
              </View>}
              {!sellerMode && mode === 'signup' && <>
                {required('Full name')}
                <TextInput style={s.input} placeholder="Your full name" placeholderTextColor="#9AA39A" value={name} onChangeText={setName} autoCapitalize="words" />
              </>}
              {method === 'email' ? (
                <>
                  {!sellerMode && mode === 'signup' && <>
                    {required('Indian mobile number')}
                    <View style={s.phoneRow}><View style={s.countryCode}><Text style={s.countryText}>+91</Text></View><TextInput style={[s.input,s.phoneInput]} placeholder="10-digit mobile number" placeholderTextColor="#9AA39A" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} /></View>
                  </>}
                  {required('Email address')}
                  <TextInput style={s.input} placeholder="you@example.com" placeholderTextColor="#9AA39A" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
                  {required('Password')}
                  <TextInput style={s.input} placeholder="At least 8 characters" placeholderTextColor="#9AA39A" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
                  {!sellerMode && mode === 'signup' && <>
                    {required('Confirm password')}
                    <TextInput style={s.input} placeholder="Enter your password again" placeholderTextColor="#9AA39A" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" />
                  </>}
                  {!sellerMode && mode === 'login' && <TouchableOpacity onPress={resetPassword} disabled={busy}><Text style={s.forgot}>Back to customer sign in</Text></TouchableOpacity>}
                  <TouchableOpacity style={[s.primary, busy && s.disabled]} onPress={submitEmail} disabled={busy}>
                    {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.primaryText}>{sellerMode ? 'Sign in to seller portal' : mode === 'login' ? 'Sign in' : 'Create account'}</Text>}
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  {required('Indian mobile number')}
                  <View style={s.phoneRow}><View style={s.countryCode}><Text style={s.countryText}>+91</Text></View><TextInput style={[s.input,s.phoneInput]} placeholder="10-digit mobile number" placeholderTextColor="#9AA39A" value={phone} onChangeText={value => setPhone(value.replace(/\D/g, '').slice(0,10))} keyboardType="phone-pad" maxLength={10} editable={!otpPending} /></View>
                  {otpPending && <>
                    {required('One-time password (OTP)')}
                    <TextInput style={s.input} placeholder="Enter 6-digit code" placeholderTextColor="#9AA39A" value={otp} onChangeText={value => setOtp(value.replace(/\D/g, '').slice(0,6))} keyboardType="number-pad" maxLength={6} />
                  </>}
                  <TouchableOpacity style={[s.primary, busy && s.disabled]} onPress={otpPending ? verifyPhoneOtp : sendPhoneOtp} disabled={busy}>
                    {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.primaryText}>{otpPending ? 'Verify OTP' : otpPending ? 'Verify OTP' : 'Send OTP'}</Text>}
                  </TouchableOpacity>
                  {otpPending && <TouchableOpacity onPress={sendPhoneOtp} disabled={busy}><Text style={s.forgot}>Back to customer sign in</Text></TouchableOpacity>}
                </>
              )}
              {!!message && <Text style={s.message}>{message}</Text>}
              {!sellerMode ? <><View style={s.orRow}><View style={s.orLine}/><Text style={s.orText}>OR</Text><View style={s.orLine}/></View><TouchableOpacity style={s.sellerButton} onPress={()=>{setSellerMode(true);setMode('login');setMethod('email');resetFeedback();}}><Text style={s.sellerButtonText}>Sign in as a seller</Text></TouchableOpacity></> : <TouchableOpacity onPress={()=>{setSellerMode(false);resetFeedback();}}><Text style={s.forgot}>Back to customer sign in</Text></TouchableOpacity>}
              <Text style={s.requiredNote}>* Required fields. You must complete them before continuing.</Text>
              <Text style={s.legal}>Your password is handled by the authentication provider and is not visible to the app team. Mobile OTP requires an SMS provider and will be enabled before launch.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F8F8F4' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  orLine: { height: 1, backgroundColor: '#E4E9E2', flex: 1 },
  orText: { fontSize: 9, color: '#9AA39A', fontWeight: '900' },
  sellerButton: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#DCE5DB', backgroundColor: '#EEF4EE', alignItems: 'center', marginTop: 12 },
  sellerButtonText: { fontSize: 12, color: '#1E5738', fontWeight: '900' },
  flex: { flex: 1 },
  content: { padding: 22, paddingBottom: 40, maxWidth: 520, width: '100%', alignSelf: 'center' },
  back: { color: '#39764B', fontSize: 14, fontWeight: '800', marginBottom: 25 },
  brand: { flexDirection: 'row', alignItems: 'center', marginBottom: 27 },
  brandIcon: { fontSize: 27, marginRight: 9 },
  brandName: { color: '#1E5738', fontSize: 14, fontWeight: '900' },
  eyebrow: { color: '#899187', fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  title: { color: '#1D2C22', fontSize: 28, fontWeight: '900', marginTop: 7 },
  subtitle: { color: '#788179', fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 20 },
  notice: { backgroundColor: '#FFF2D9', borderRadius: 12, padding: 12, marginBottom: 16 },
  noticeText: { color: '#785D2D', fontSize: 10, lineHeight: 16, fontWeight: '700' },
  switcher: { flexDirection: 'row', backgroundColor: '#ECEFE9', borderRadius: 12, padding: 4, marginBottom: 13 },
  switchTab: { flex: 1, padding: 11, alignItems: 'center', borderRadius: 9 },
  switchActive: { backgroundColor: '#FFFFFF' },
  switchText: { color: '#788179', fontSize: 12, fontWeight: '800' },
  switchTextActive: { color: '#1E5738' },
  methodRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  methodButton: { flex: 1, borderWidth: 1, borderColor: '#E2E8DF', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 11, alignItems: 'center' },
  methodActive: { backgroundColor: '#E7F0E8', borderColor: '#1E5738' },
  methodText: { color: '#788179', fontSize: 11, fontWeight: '800' },
  methodTextActive: { color: '#1E5738' },
  label: { color: '#354339', fontSize: 11, fontWeight: '900', marginBottom: 7, marginTop: 12 },
  required: { color: '#D14343' },
  input: { minHeight: 48, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5EAE2', paddingHorizontal: 13, color: '#1D2C22', fontSize: 13 },
  phoneRow: { flexDirection: 'row', gap: 8 },
  countryCode: { minHeight: 48, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5EAE2' },
  countryText: { color: '#1D2C22', fontSize: 12, fontWeight: '800' },
  phoneInput: { flex: 1, minWidth: 0 },
  primary: { minHeight: 49, backgroundColor: '#1E5738', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 21 },
  primaryText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  secondary: { minHeight: 46, borderWidth: 1, borderColor: '#DCE5DB', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  secondaryText: { color: '#39764B', fontSize: 12, fontWeight: '900' },
  forgot: { color: '#39764B', fontSize: 10, fontWeight: '800', textAlign: 'right', marginTop: 10 },
  disabled: { opacity: 0.65 },
  message: { color: '#476B4F', fontSize: 11, lineHeight: 17, marginTop: 14 },
  requiredNote: { color: '#8A9389', fontSize: 9, marginTop: 14, textAlign: 'center' },
  legal: { color: '#9AA39A', fontSize: 9, lineHeight: 14, marginTop: 12, textAlign: 'center' },
});
