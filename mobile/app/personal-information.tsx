import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { supabase } from '../src/lib/supabase';

const PROFILE_KEY = '@localfood/personal-profile-v1';
type Gender = 'Male' | 'Female' | 'Prefer not to say' | '';
export default function PersonalInformationScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [birthDate, setBirthDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let local: Record<string, string> = {};
      try { const raw = await AsyncStorage.getItem(PROFILE_KEY); if (raw) local = JSON.parse(raw); } catch {}
      if (!active) return;
      const metadata = session?.user.user_metadata || {};
      setName(String(metadata.display_name || local.name || ''));
      setEmail(session?.user.email || local.email || '');
      setPhone(String(metadata.phone || session?.user.phone || local.phone || ''));
      setGender((metadata.gender || local.gender || '') as Gender);
      setBirthDate(String(metadata.birth_date || local.birthDate || ''));
    })();
    return () => { active = false; };
  }, [session]);

  const save = async () => {
    if (!name.trim()) { Alert.alert('Name required', 'Please enter your full name.'); return; }
    setSaving(true);
    const values = { name: name.trim(), email: email.trim(), phone: phone.trim(), gender, birthDate: birthDate.trim() };
    try {
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(values));
      if (supabase && session) {
        const { error } = await supabase.auth.updateUser({ data: {
          display_name: values.name, phone: values.phone, gender: values.gender || null, birth_date: values.birthDate || null
        }});
        if (error) throw error;
      }
      Alert.alert('Changes saved', 'Your personal information has been saved. Tap Done to return to the previous page.', [{ text: 'Done', onPress: () => router.canGoBack() ? router.back() : router.replace('/profile') }]);
    } catch (error) {
      Alert.alert('Could not sync account', error instanceof Error ? error.message : 'Your details were saved on this device, but could not be synced.');
    } finally { setSaving(false); }
  };

  const field = (label: string, value: string, onChangeText: (v: string) => void, placeholder: string, options: { keyboardType?: 'default' | 'email-address' | 'phone-pad'; editable?: boolean } = {}) => (
    <View style={s.field}><Text style={s.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#A0A5AD" style={[s.input, options.editable === false && s.readOnly]} keyboardType={options.keyboardType || 'default'} autoCapitalize={options.keyboardType === 'email-address' ? 'none' : 'words'} editable={options.editable !== false} /></View>
  );

  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <StatusBar style="dark" />
    <View style={s.header}><View style={s.headerInner}><TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')} style={s.backButton} accessibilityRole="button" accessibilityLabel="Go back"><Text style={s.back}>‹</Text></TouchableOpacity><Text style={s.title}>Personal information</Text></View></View>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.intro}>Manage your details so your orders and delivery information stay up to date.</Text>
      {field('Full name *', name, setName, 'Enter your full name')}
      {field('Email address', email, setEmail, 'Enter your email address', { keyboardType: 'email-address', editable: !session?.user.email })}
      {field('Mobile number', phone, setPhone, 'Enter your mobile number', { keyboardType: 'phone-pad' })}
      <View style={s.field}><Text style={s.label}>Gender <Text style={s.optional}>· Optional</Text></Text><View style={s.choices}>{(['Male', 'Female', 'Prefer not to say'] as const).map(item => <TouchableOpacity key={item} onPress={() => setGender(gender === item ? '' : item)} style={[s.choice, gender === item && s.choiceActive]}><Text style={[s.choiceText, gender === item && s.choiceTextActive]}>{item}</Text></TouchableOpacity>)}</View></View>
      {field('Date of birth', birthDate, setBirthDate, 'YYYY-MM-DD (optional)')}
      <Text style={s.hint}>Gender and date of birth are optional. Your email address is read-only when it comes from a signed-in account.</Text>
    </ScrollView>
    <View style={s.footer}><TouchableOpacity disabled={saving} onPress={save} style={[s.save, saving && s.disabled]}><Text style={s.saveText}>{saving ? 'Saving…' : 'Save changes'}</Text></TouchableOpacity></View>
  </KeyboardAvoidingView>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F5F8'},
 header:{width:'100%',backgroundColor:'#F4F5F8'},
 headerInner:{width:'100%',maxWidth:720,alignSelf:'center',height:62,flexDirection:'row',alignItems:'center',paddingHorizontal:20},
 backButton:{minWidth:34,minHeight:44,justifyContent:'center',alignItems:'flex-start'},
 back:{fontSize:32,color:'#20232A'},
 title:{fontSize:19,fontWeight:'900',color:'#191C22'},
 content:{width:'100%',maxWidth:720,alignSelf:'center',paddingHorizontal:20,paddingTop:20,paddingBottom:30},
 intro:{fontSize:12,color:'#777E88',lineHeight:18,marginBottom:22},
 field:{marginBottom:18},
 label:{fontSize:11,fontWeight:'800',color:'#343A44',marginBottom:8},
 optional:{fontSize:10,color:'#9298A2',fontWeight:'500'},
 input:{height:49,backgroundColor:'#FFFFFF',borderRadius:12,borderWidth:1,borderColor:'#E5E7EC',paddingHorizontal:14,fontSize:13,color:'#20232A'},
 readOnly:{color:'#777E88',backgroundColor:'#ECEEF2'},
 choices:{flexDirection:'row',flexWrap:'wrap',gap:8},
 choice:{paddingHorizontal:14,paddingVertical:12,borderRadius:12,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E5E7EC'},
 choiceActive:{backgroundColor:'#174B32',borderColor:'#174B32'},
 choiceText:{fontSize:11,color:'#424852',fontWeight:'700'},
 choiceTextActive:{color:'#FFFFFF'},
 hint:{fontSize:10,color:'#9298A2',lineHeight:16,marginTop:2},
 footer:{paddingHorizontal:16,paddingTop:14,paddingBottom:Platform.OS==='ios'?24:16,backgroundColor:'#FFFFFF',borderTopWidth:1,borderTopColor:'#E9EBEF'},
 save:{width:'100%',maxWidth:720,alignSelf:'center',height:50,backgroundColor:'#174B32',borderRadius:13,alignItems:'center',justifyContent:'center'},
 disabled:{opacity:0.6},
 saveText:{color:'#FFFFFF',fontSize:13,fontWeight:'900'}
});