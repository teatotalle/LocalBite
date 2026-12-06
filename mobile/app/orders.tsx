import React,{useEffect,useState} from 'react';
import {ScrollView,StyleSheet,Text,TouchableOpacity,View} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {useRouter} from 'expo-router';
import ScreenTransition from '../src/components/ScreenTransition';
import {useAuth} from '../src/context/AuthContext';
import {supabase} from '../src/lib/supabase';

export default function OrdersScreen(){
 const router=useRouter();
 const {session}=useAuth();
 const [orders,setOrders]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 useEffect(()=>{
  let mounted=true;
  const load=async()=>{
   if(!session||!supabase){if(mounted){setOrders([]);setLoading(false);}return;}
   const db:any=supabase;
   const {data,error:queryError}=await db.from('orders')
    .select('id,status,fulfilment_method,delivery_address,subtotal,delivery_fee,total,customer_note,created_at,restaurants(name),localities(name),order_items(item_name,quantity,unit_price,line_total)')
    .eq('customer_id',session.user.id).order('created_at',{ascending:false}).limit(50);
   if(!mounted)return;
   if(queryError)setError(queryError.message);else{setError('');setOrders(data||[]);}
   setLoading(false);
  };
  void load();const timer=setInterval(()=>void load(),12000);
  return()=>{mounted=false;clearInterval(timer);};
 },[session?.user.id]);
 const statusLabel=(status:string)=>({pending_restaurant:'Waiting for restaurant',accepted:'Accepted',preparing:'Being prepared',ready_for_pickup:'Ready for pickup',out_for_delivery:'Out for delivery',delivered:'Delivered',completed:'Completed',rejected:'Rejected',cancelled:'Cancelled'} as Record<string,string>)[status]||status;
 return <ScreenTransition><View style={s.page}><StatusBar style="dark"/><ScrollView contentContainerStyle={s.content}>
  <TouchableOpacity style={s.backButton} onPress={()=>router.canGoBack()?router.back():router.replace('/profile')}><Text style={s.back}>‹ Back</Text></TouchableOpacity>
  <Text style={s.eyebrow}>YOUR ACTIVITY</Text><Text style={s.title}>My Orders</Text>
  <Text style={s.subtitle}>Orders placed with this LocalBite account appear here. Status refreshes automatically.</Text>
  {loading?<View style={s.card}><Text style={s.body}>Loading your orders...</Text></View>:!session?<View style={s.card}><Text style={s.cardTitle}>Sign in to see your orders</Text><TouchableOpacity style={s.button} onPress={()=>router.push('/auth')}><Text style={s.buttonText}>Sign in</Text></TouchableOpacity></View>:error?<View style={s.card}><Text style={s.body}>{error}</Text></View>:orders.length===0?<View style={s.card}><View style={s.illustration}><Text style={s.bagText}>ORDERS</Text></View><Text style={s.cardTitle}>You haven&apos;t placed any orders yet</Text><Text style={s.body}>When you place an order, its details and status will show up here.</Text><TouchableOpacity style={s.button} onPress={()=>router.push('/restaurants/index')}><Text style={s.buttonText}>Explore restaurants</Text></TouchableOpacity></View>:orders.map(order=><View key={order.id} style={s.orderCard}>
   <View style={s.orderTop}><Text style={s.restaurant}>{order.restaurants?.name||'LocalBite restaurant'}</Text><Text style={s.status}>{statusLabel(order.status)}</Text></View>
   <Text style={s.meta}>Order {String(order.id).slice(0,8).toUpperCase()} · {new Date(order.created_at).toLocaleString()}</Text>
   <Text style={s.meta}>{order.localities?.name||''} · {order.fulfilment_method==='delivery'?'Delivery':'Pickup'}</Text>
   {!!order.delivery_address&&<Text style={s.meta}>{order.delivery_address}</Text>}
   {(order.order_items||[]).map((item:any,index:number)=><Text key={item.item_name+index} style={s.itemLine}>{item.quantity} × {item.item_name} · INR {Number(item.line_total).toFixed(0)}</Text>)}
   {!!order.customer_note&&<Text style={s.meta}>Note: {order.customer_note}</Text>}
   <View style={s.totalRow}><Text style={s.totalLabel}>Order total (COD)</Text><Text style={s.total}>INR {Number(order.total).toFixed(0)}</Text></View>
  </View>)}
 </ScrollView></View></ScreenTransition>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F5F8'},content:{width:'100%',maxWidth:760,alignSelf:'center',padding:22,paddingTop:20,paddingBottom:42},
 backButton:{alignSelf:'flex-start',paddingVertical:6,paddingRight:12,marginBottom:18},back:{fontSize:13,color:'#174B32',fontWeight:'800'},
 eyebrow:{color:'#858B94',fontSize:9,fontWeight:'900',letterSpacing:1.5},title:{color:'#191C22',fontSize:30,fontWeight:'900',marginTop:5},subtitle:{color:'#7C828C',fontSize:12,lineHeight:18,marginTop:7},
 card:{backgroundColor:'#FFFFFF',borderRadius:23,borderWidth:1,borderColor:'#E5E7EC',padding:24,alignItems:'center',marginTop:25},illustration:{width:116,height:108,borderRadius:30,backgroundColor:'#EEF1F4',alignItems:'center',justifyContent:'center'},bagText:{fontSize:12,fontWeight:'900',color:'#39764B'},cardTitle:{color:'#191C22',fontSize:19,fontWeight:'900',marginTop:22,textAlign:'center'},body:{color:'#7C828C',fontSize:12,lineHeight:19,textAlign:'center',marginTop:8,maxWidth:340},
 button:{backgroundColor:'#174B32',borderRadius:12,paddingHorizontal:20,paddingVertical:14,marginTop:22,alignSelf:'center'},buttonText:{color:'#FFFFFF',fontSize:11,fontWeight:'900'},
 orderCard:{backgroundColor:'#FFFFFF',borderRadius:17,borderWidth:1,borderColor:'#E5E7EC',padding:17,marginTop:13},orderTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},restaurant:{color:'#191C22',fontSize:15,fontWeight:'900',flex:1},status:{color:'#39764B',fontSize:9,fontWeight:'900',textAlign:'right'},meta:{color:'#858B94',fontSize:9,marginTop:7},itemLine:{color:'#536055',fontSize:11,marginTop:9},totalRow:{flexDirection:'row',justifyContent:'space-between',borderTopWidth:1,borderColor:'#E9EBEF',paddingTop:11,marginTop:12},totalLabel:{color:'#69746B',fontSize:11,fontWeight:'700'},total:{color:'#191C22',fontSize:14,fontWeight:'900'}
});
