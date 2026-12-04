import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { useCart } from '../src/context/CartContext';
import ScreenTransition from '../src/components/ScreenTransition';

const PROFILE_KEY = '@localfood/personal-profile-v1';
type LocalProfile = { name?: string; email?: string; phone?: string };

export default function ProfileScreen(){
 const router=useRouter();const {session,configured,signOut}=useAuth();const {demoOrders,deliveryAddress,savedAddresses,activeAddress}=useCart();
 const [localProfile,setLocalProfile]=useState<LocalProfile>({});
 useEffect(()=>{let active=true;AsyncStorage.getItem(PROFILE_KEY).then(raw=>{if(active&&raw){try{setLocalProfile(JSON.parse(raw) as LocalProfile);}catch{}}}).catch(()=>{});return()=>{active=false;};},[]);
 const email=session?.user.email||localProfile.email||'Sign in to add your email';const displayName=(session?.user.user_metadata?.display_name as string)||localProfile.name||'Welcome to LocalBite';
 const doSignOut=async()=>{try{await signOut();router.replace('/(tabs)');}catch{}};
 const row=(label:string,detail:string,action:()=>void)=><TouchableOpacity style={s.row} onPress={action}><View style={s.rowCopy}><Text style={s.rowTitle}>{label}</Text><Text style={s.rowDetail}>{detail}</Text></View><Text style={s.chevron}>›</Text></TouchableOpacity>;
 return <ScreenTransition><View style={s.page}><StatusBar style="dark"/><ScrollView contentContainerStyle={s.content}>
  <View style={s.header}><TouchableOpacity onPress={()=>router.canGoBack()?router.back():router.replace('/(tabs)')} style={s.backLink} accessibilityRole="button" accessibilityLabel="Back to home"><Text style={s.back}>‹</Text><Text style={s.headerTitle}>Back</Text></TouchableOpacity></View>
  <View style={s.profileCard}><View style={s.profileTop}><View style={s.avatar}><Text style={s.avatarText}>{displayName==='Welcome to LocalBite'?'G':displayName.charAt(0).toUpperCase()}</Text></View><View style={s.identity}><Text style={s.name}>{displayName}</Text><Text style={s.email}>{email}</Text></View><TouchableOpacity style={s.edit} onPress={session ? doSignOut : () => router.push('/auth')}><Text style={s.editText}>{session ? 'Sign out' : 'Sign in'}</Text></TouchableOpacity></View>
   <Text style={s.progressText}>{session?'Your account is connected.':'Sign in to save your details and orders.'}</Text>
   {!configured&&<Text style={s.demoNotice}>DEMO MODE · Account services are not connected yet.</Text>}
  </View>
  <View style={s.quickRow}><TouchableOpacity style={s.quick} onPress={()=>router.push('/orders')}><Text style={s.quickIcon}>ORDERS</Text><Text style={s.quickTitle}>My Orders</Text><Text style={s.quickDetail}>{demoOrders.length} saved demo orders</Text></TouchableOpacity><TouchableOpacity style={s.quick} onPress={()=>router.push('/cart')}><Text style={s.quickIcon}>CART</Text><Text style={s.quickTitle}>My Cart</Text><Text style={s.quickDetail}>Review your items</Text></TouchableOpacity></View>
  <Text style={s.section}>MY ACCOUNT</Text><View style={s.list}>
   {row('Addresses',activeAddress ? (activeAddress.nickname||activeAddress.label)+' · '+activeAddress.formattedAddress : (savedAddresses.length+' saved · '+(deliveryAddress||'Add a delivery address')),()=>router.push({pathname:'/locality',params:{returnTo:'profile'}}))}
   {row('Personal information','Name, email, phone, gender and date of birth',()=>router.push('/personal-information'))}
   {row('Favourites','Your saved restaurants',()=>router.push('/favorites'))}
  </View>
  <Text style={s.section}>SUPPORT AND SETTINGS</Text><View style={s.list}>
   {row('Help and support','We are here to help',()=>{})}
   {row('About LocalBite','Local food and essentials, close to home',()=>{})}
   {session&&row('Sign out','Sign out of your account',doSignOut)}
  </View>
  <Text style={s.version}>LOCALBITE · CUSTOMER APP PREVIEW</Text>
 </ScrollView></View></ScreenTransition>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F4F5F8'},content:{maxWidth:760,width:'100%',alignSelf:'center',padding:17,paddingBottom:40},header:{flexDirection:'row',alignItems:'center',marginBottom:22,minHeight:42},backLink:{minHeight:44,flexDirection:'row',alignItems:'center',paddingRight:16},back:{fontSize:31,color:'#20232A',marginRight:8},headerTitle:{fontSize:20,color:'#191C22',fontWeight:'900'},profileCard:{backgroundColor:'#FFFFFF',borderRadius:22,padding:17},profileTop:{flexDirection:'row',alignItems:'center'},avatar:{width:55,height:55,borderRadius:30,backgroundColor:'#FEEE00',alignItems:'center',justifyContent:'center'},avatarText:{fontSize:22,fontWeight:'900',color:'#17191F'},identity:{flex:1,minWidth:0,marginLeft:12},name:{fontSize:16,fontWeight:'900',color:'#191C22'},email:{fontSize:10,color:'#777E88',marginTop:4},edit:{backgroundColor:'#F0F1F5',paddingHorizontal:14,paddingVertical:10,borderRadius:22},editText:{fontSize:10,color:'#22252B',fontWeight:'900'},progressText:{fontSize:10,color:'#777E88',marginTop:13},demoNotice:{fontSize:8,color:'#9A6B19',marginTop:12,fontWeight:'800'},quickRow:{flexDirection:'row',gap:10,marginTop:13},quick:{flex:1,backgroundColor:'#FFFFFF',borderRadius:18,padding:16,minHeight:108,justifyContent:'center'},quickIcon:{fontSize:8,color:'#F02D59',fontWeight:'900',letterSpacing:1},quickTitle:{fontSize:14,color:'#191C22',fontWeight:'900',marginTop:9},quickDetail:{fontSize:9,color:'#858B94',marginTop:4},section:{fontSize:12,color:'#858B94',fontWeight:'900',marginTop:25,marginBottom:9},list:{backgroundColor:'#FFFFFF',borderRadius:18,paddingHorizontal:15},row:{minHeight:66,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#EFF0F3'},rowCopy:{flex:1},rowTitle:{fontSize:12,color:'#20232A',fontWeight:'800'},rowDetail:{fontSize:9,color:'#858B94',marginTop:4},chevron:{fontSize:23,color:'#999FA8',paddingHorizontal:5},version:{fontSize:7,color:'#A0A5AD',textAlign:'center',marginTop:25,fontWeight:'900'}});