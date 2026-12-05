import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useCart } from '../context/CartContext';
import { useWallet } from '../context/WalletContext';

const steps = ['Preparing', 'On the way', 'Delivered'] as const;
export default function ActiveOrderTracker() {
  const { demoOrders, cancelDemoOrder, itemCount } = useCart();
  const { refundDemoFunds } = useWallet();
  const router = useRouter();
  const segments = useSegments();
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const isSellerPortal = segments.some(segment => segment === 'restaurant-dashboard');
  const isHome = segments[0] === '(tabs)' && segments.length === 1;
  if (isSellerPortal) return null;
  const order = demoOrders.find(o => o.status === 'Preparing' || o.status === 'On the way');
  if (!order) return null;
  const index = Math.max(0, steps.indexOf(order.status as typeof steps[number]));
  const remaining = Math.max(0, 4 * 60 * 1000 - (now === 0 ? 0 : now - new Date(order.createdAt).getTime()));
  const countdown = `${Math.floor(remaining / 60000)}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0')}`;
  const cancel = () => {
    if (!cancelDemoOrder(order.id)) return;
    if (order.paymentMethod === 'Wallet') refundDemoFunds(order.total, order.id);
    setExpanded(false);
  };
  const openOrder = () => { setExpanded(false); router.push('/orders'); };
  if (!isHome) return (
    <View pointerEvents="box-none" style={s.sideHost}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open order details. ${order.status}. ${order.restaurantName}`} onPress={openOrder} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} style={s.sideButton}>
        <View style={s.sideIcon}><Text style={s.sideIconText}>⌁</Text></View>
        {(hovered && Platform.OS === 'web') && <View style={s.sideCopy}><Text numberOfLines={1} style={s.sideTitle}>{order.status === 'Preparing' ? 'Preparing' : 'On the way'}</Text><Text numberOfLines={1} style={s.sideSub}>{order.restaurantName}{order.status === 'Preparing' && remaining > 0 ? ` · ${countdown}` : ''}</Text></View>}
      </Pressable>
    </View>
  );
  return <View pointerEvents="box-none" style={[s.homeHost, { bottom: itemCount > 0 ? 154 : 80 }]}>
    {expanded ? <View style={s.panel}>
      <View style={s.row}><View style={s.copy}><Text style={s.eyebrow}>LIVE ORDER · DEMO TRACKER</Text><Text style={s.title}>{order.restaurantName}</Text><Text style={s.sub}>{order.status === 'Preparing' ? 'Your order is being prepared' : 'Your order is on the way'}</Text></View><TouchableOpacity onPress={() => setExpanded(false)} style={s.close}><Text style={s.closeText}>×</Text></TouchableOpacity></View>
      <View style={s.track}>{steps.map((step, i) => <View key={step} style={s.step}><View style={[s.dot, i <= index && s.dotOn]} /><Text style={[s.stepText, i <= index && s.stepTextOn]}>{step}</Text></View>)}</View>
      {order.status === 'Preparing' && remaining > 0 ? <View style={s.cancelRow}><View style={s.cancelCopy}><Text style={s.cancelTimer}>Cancellation available · {countdown}</Text><Text style={s.cancelHint}>Cancel within 4 minutes of placing your order.</Text></View><TouchableOpacity style={s.cancelButton} onPress={cancel}><Text style={s.cancelButtonText}>Cancel</Text></TouchableOpacity></View> : order.status === 'Preparing' ? <Text style={s.note}>The 4-minute cancellation window has ended.</Text> : null}
      <Text style={s.note}>Order updates will sync with the restaurant once the backend is connected.</Text><TouchableOpacity onPress={openOrder}><Text style={s.link}>View order details →</Text></TouchableOpacity>
    </View> : <TouchableOpacity style={s.pill} onPress={() => setExpanded(true)}><View style={s.pillDot} /><View style={s.pillCopy}><Text style={s.pillTitle}>{order.status === 'Preparing' ? 'Order is preparing' : 'Order is on the way'}</Text><Text style={s.pillSub}>Tap to track · {order.restaurantName}{order.status === 'Preparing' && remaining > 0 ? ` · Cancel ${countdown}` : ''}</Text></View><Text style={s.pillArrow}>⌃</Text></TouchableOpacity>}
  </View>;
}
const s = StyleSheet.create({
 homeHost:{position:'absolute',left:0,right:0,alignItems:'center',paddingHorizontal:12},
 pill:{width:'100%',maxWidth:520,backgroundColor:'#174B32',borderRadius:16,paddingHorizontal:15,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:10,elevation:10,shadowColor:'#000',shadowOpacity:0.15,shadowRadius:12,shadowOffset:{width:0,height:4}},
 pillDot:{width:10,height:10,borderRadius:5,backgroundColor:'#FEEE00'},pillCopy:{flex:1},pillTitle:{color:'#FFF',fontSize:12,fontWeight:'900'},pillSub:{color:'#D7E7DC',fontSize:9,marginTop:3},pillArrow:{color:'#FFF',fontSize:19},
 sideHost:{position:'absolute',right:28,top:'43%',zIndex:50,alignItems:'flex-end'},
 sideButton:{minHeight:48,maxWidth:190,flexDirection:'row',alignItems:'center',gap:8,padding:6,paddingRight:12,backgroundColor:'#174B32',borderRadius:25,elevation:9,shadowColor:'#000',shadowOpacity:0.16,shadowRadius:9,shadowOffset:{width:0,height:3}},
 sideIcon:{width:36,height:36,borderRadius:18,backgroundColor:'#FEEE00',alignItems:'center',justifyContent:'center'},sideIconText:{color:'#174B32',fontSize:21,fontWeight:'900'},sideCopy:{maxWidth:128},sideTitle:{color:'#FFF',fontSize:10,fontWeight:'900'},sideSub:{color:'#D7E7DC',fontSize:8,marginTop:2},
 panel:{width:'100%',maxWidth:520,backgroundColor:'#FFF',borderRadius:18,padding:16,borderWidth:1,borderColor:'#E5EAE2',elevation:12,shadowColor:'#000',shadowOpacity:0.14,shadowRadius:14,shadowOffset:{width:0,height:5}},
 row:{flexDirection:'row',alignItems:'flex-start'},copy:{flex:1},eyebrow:{fontSize:8,color:'#829087',fontWeight:'900',letterSpacing:1},title:{fontSize:15,color:'#1D2C22',fontWeight:'900',marginTop:5},sub:{fontSize:10,color:'#647268',marginTop:4},close:{width:28,height:28,borderRadius:14,backgroundColor:'#F0F3EF',alignItems:'center',justifyContent:'center'},closeText:{fontSize:20,color:'#59665D'},
 track:{flexDirection:'row',justifyContent:'space-between',marginTop:18},step:{alignItems:'center',gap:6,flex:1},dot:{width:11,height:11,borderRadius:6,backgroundColor:'#DCE3DC'},dotOn:{backgroundColor:'#1E8B55'},stepText:{fontSize:8,color:'#929B92',fontWeight:'700'},stepTextOn:{color:'#1E5738',fontWeight:'900'},
 cancelRow:{flexDirection:'row',alignItems:'center',gap:10,marginTop:14,padding:10,backgroundColor:'#F1F6F0',borderRadius:10},cancelCopy:{flex:1},cancelTimer:{fontSize:10,color:'#245B39',fontWeight:'900'},cancelHint:{fontSize:8,color:'#7D897F',marginTop:3},cancelButton:{paddingHorizontal:12,paddingVertical:9,borderRadius:8,borderWidth:1,borderColor:'#D9A9A1'},cancelButtonText:{fontSize:9,color:'#A34D43',fontWeight:'900'},note:{fontSize:9,color:'#8A9389',lineHeight:14,marginTop:14},link:{fontSize:10,color:'#1E5738',fontWeight:'900',marginTop:9}
});