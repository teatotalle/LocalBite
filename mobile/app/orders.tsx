import React, { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useCart } from '../src/context/CartContext';
import { useWallet } from '../src/context/WalletContext';
import ScreenTransition from '../src/components/ScreenTransition';

export default function OrdersScreen() {
  const router = useRouter();
  const { demoOrders, stateReady, cancelDemoOrder } = useCart(); const {refundDemoFunds}=useWallet();
  const [now,setNow]=useState(0);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
  const remaining=(createdAt:string)=>Math.max(0,4*60*1000-(now===0?0:now-new Date(createdAt).getTime()));
  const formatTime=(ms:number)=>`${Math.floor(ms/60000)}:${String(Math.floor((ms%60000)/1000)).padStart(2,'0')}`;
  const askCancel=(id:string)=>{const target=demoOrders.find(entry=>entry.id===id);if(!cancelDemoOrder(id)){if(Platform.OS==='web'&&typeof window!=='undefined')window.alert('The 4-minute cancellation window has ended.');else Alert.alert('Cancellation window ended','This order can no longer be cancelled here. Please contact the restaurant.');return;}if(target?.paymentMethod==='Wallet')refundDemoFunds(target.total,target.id);};
  return <ScreenTransition><View style={s.page}><StatusBar style="dark" /><ScrollView contentContainerStyle={s.content}>
    <TouchableOpacity style={s.backButton} onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')}><Text style={s.back}>‹  Back</Text></TouchableOpacity>
    <Text style={s.eyebrow}>YOUR ACTIVITY</Text><Text style={s.title}>My Orders</Text>
    <Text style={s.subtitle}>Your orders placed through this LocalBite account will appear here.</Text>
    {!stateReady ? <View style={s.card}><Text style={s.body}>Loading your orders...</Text></View> : demoOrders.length === 0 ? <View style={s.card}>
      <View style={s.illustration}><Text style={s.bagEmoji}>ORDERS</Text></View>
      <Text style={s.cardTitle}>You haven&apos;t placed any orders yet</Text>
      <Text style={s.body}>When you place an order, its details and status will show up here.</Text>
      <TouchableOpacity style={s.button} onPress={() => router.push('/restaurants/index')}><Text style={s.buttonText}>Explore restaurants →</Text></TouchableOpacity>
    </View> : <>
      <View style={s.note}><Text style={s.noteText}>DEMO ORDER HISTORY · SAVED ON THIS DEVICE</Text></View>
      {demoOrders.map(order => <View key={order.id} style={s.orderCard}>
        <View style={s.orderTop}><Text style={s.restaurant}>{order.restaurantName}</Text><Text style={s.status}>{order.status}</Text></View>
        <Text style={s.meta}>{order.id} · {new Date(order.createdAt).toLocaleString()}</Text>
        {order.status==='Preparing'&&remaining(order.createdAt)>0&&<View style={s.cancelRow}><Text style={s.cancelTimer}>Cancel available for {formatTime(remaining(order.createdAt))}</Text><TouchableOpacity onPress={()=>askCancel(order.id)} style={s.cancelButton}><Text style={s.cancelButtonText}>Cancel order</Text></TouchableOpacity></View>}
        {order.status==='Preparing'&&remaining(order.createdAt)<=0&&<Text style={s.cancelExpired}>The 4-minute cancellation window has ended.</Text>}
        <Text style={s.meta}>{order.deliveryAddress} · {order.method}</Text>{order.paymentMethod&&<Text style={s.meta}>Payment: {order.paymentMethod==='Wallet'?'LocalBite Wallet (demo)':order.paymentMethod}</Text>}
        {order.items.map((item,index) => <Text key={item.id+index} style={s.itemLine}>{item.quantity} × {item.itemName} · INR {(item.unitPrice*item.quantity).toFixed(0)}</Text>)}
        <View style={s.totalRow}><Text style={s.totalLabel}>Order total</Text><Text style={s.total}>INR {order.total.toFixed(0)}</Text></View>
      </View>)}
      <Text style={s.disclaimer}>These are prototype records stored on this device. They have not been sent to a restaurant.</Text>
    </>}
  </ScrollView></View></ScreenTransition>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F5F8'},content:{width:'100%',maxWidth:760,alignSelf:'center',padding:22,paddingTop:20,paddingBottom:42},
 backButton:{alignSelf:'flex-start',paddingVertical:6,paddingRight:12,marginBottom:18},back:{fontSize:13,color:'#174B32',fontWeight:'800'},
 eyebrow:{color:'#858B94',fontSize:9,fontWeight:'900',letterSpacing:1.5},title:{color:'#191C22',fontSize:30,fontWeight:'900',marginTop:5},
 subtitle:{color:'#7C828C',fontSize:12,lineHeight:18,marginTop:7},card:{backgroundColor:'#FFFFFF',borderRadius:23,borderWidth:1,borderColor:'#E5E7EC',padding:24,alignItems:'center',marginTop:25},
 illustration:{width:116,height:108,borderRadius:30,backgroundColor:'#EEF1F4',alignItems:'center',justifyContent:'center'},bagEmoji:{fontSize:12,fontWeight:'900',color:'#39764B'},
 cardTitle:{color:'#191C22',fontSize:19,fontWeight:'900',marginTop:22,textAlign:'center'},body:{color:'#7C828C',fontSize:12,lineHeight:19,textAlign:'center',marginTop:8,maxWidth:340},
 button:{backgroundColor:'#174B32',borderRadius:12,paddingHorizontal:20,paddingVertical:14,marginTop:22,alignSelf:'center'},buttonText:{color:'#FFFFFF',fontSize:11,fontWeight:'900'},
 note:{backgroundColor:'#EEF1F4',borderRadius:9,paddingHorizontal:11,paddingVertical:9,marginTop:20,alignSelf:'flex-start'},noteText:{color:'#78818C',fontSize:8,fontWeight:'900',letterSpacing:0.6},
 orderCard:{backgroundColor:'#FFFFFF',borderRadius:17,borderWidth:1,borderColor:'#E5E7EC',padding:17,marginTop:13},orderTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},
 restaurant:{color:'#191C22',fontSize:15,fontWeight:'900',flex:1},status:{color:'#39764B',fontSize:9,fontWeight:'900'},cancelRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,marginTop:12,padding:10,backgroundColor:'#F2F7F1',borderRadius:10},cancelTimer:{fontSize:10,color:'#386746',fontWeight:'800',flex:1},cancelButton:{borderWidth:1,borderColor:'#DCA9A2',borderRadius:8,paddingHorizontal:11,paddingVertical:8},cancelButtonText:{fontSize:9,color:'#A34D43',fontWeight:'900'},cancelExpired:{fontSize:9,color:'#92928A',marginTop:10},meta:{color:'#858B94',fontSize:9,marginTop:7},
 itemLine:{color:'#536055',fontSize:11,marginTop:9},totalRow:{flexDirection:'row',justifyContent:'space-between',borderTopWidth:1,borderColor:'#E9EBEF',paddingTop:11,marginTop:12},
 totalLabel:{color:'#69746B',fontSize:11,fontWeight:'700'},total:{color:'#191C22',fontSize:14,fontWeight:'900'},
 disclaimer:{color:'#92734A',backgroundColor:'#FFF5E6',padding:12,borderRadius:10,fontSize:10,lineHeight:15,marginTop:14}
});
