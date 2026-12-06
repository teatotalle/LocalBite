import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function OrderConfirmationScreen(){
 const router=useRouter();
 const {name,method,total,orderId}=useLocalSearchParams<{name:string;method:string;total:string;orderId:string}>();
 const returnHome=()=>router.replace('/(tabs)');
 return <View style={s.page}><View style={s.card}>
  <Text style={s.icon}>✓</Text>
  <Text style={s.title}>Order placed!</Text>
  <Text style={s.body}>Thanks, {name||'there'}. Your {method?.toLowerCase()||'delivery'} order has been saved and sent to the restaurant partner.</Text>
  <Text style={s.total}>Order total: ₹{Number(total||0).toFixed(0)}</Text>
  <Text style={s.orderId}>Payment: Cash on delivery</Text>
  <Text style={s.orderId}>Order reference: {orderId||'Not available'}</Text>
  <View style={s.notice}><Text style={s.noticeText}>Your order is now recorded in LocalBite and will appear in the restaurant partner portal. Pay the restaurant when your order arrives or when you collect it. No online payment was collected.</Text></View>
  <TouchableOpacity style={s.button} onPress={returnHome}><Text style={s.buttonText}>Back to home</Text></TouchableOpacity>
 </View></View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8F5',justifyContent:'center',padding:22},card:{backgroundColor:'#FFF',borderRadius:20,padding:24,alignItems:'center',maxWidth:560,width:'100%',alignSelf:'center',borderWidth:1,borderColor:'#E9EDE7'},icon:{width:62,height:62,borderRadius:31,backgroundColor:'#E6F1E7',color:'#28623F',fontSize:36,textAlign:'center',textAlignVertical:'center',overflow:'hidden',fontWeight:'900'},title:{color:'#17251D',fontSize:24,fontWeight:'900',marginTop:18,textAlign:'center'},body:{color:'#69746B',fontSize:13,lineHeight:20,textAlign:'center',marginTop:9},total:{color:'#253229',fontSize:15,fontWeight:'900',marginTop:18},orderId:{color:'#899187',fontSize:10,fontWeight:'800',marginTop:7},notice:{backgroundColor:'#EAF3EA',padding:12,borderRadius:12,marginTop:18},noticeText:{color:'#315D3B',fontSize:11,lineHeight:16,textAlign:'center'},button:{backgroundColor:'#1E5738',padding:15,borderRadius:12,alignSelf:'stretch',alignItems:'center',marginTop:20},buttonText:{color:'#FFF',fontWeight:'900',fontSize:13}});
