import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

const seedRestaurants = [
  { id: 'r1', name: 'Spice Garden', area: 'Marthandam · Kulasekharam', approved: true },
  { id: 'r2', name: 'Marthandam Cafe', area: 'Marthandam · Kuzhithurai', approved: true },
  { id: 'r3', name: 'Town Kitchen', area: 'Kulasekharam · Karungal', approved: false },
];
const seedAreas = ['Kulasekharam', 'Marthandam', 'Kuzhithurai', 'Karungal', 'Monday Market', 'Colachel'];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState(seedRestaurants);
  const [areas, setAreas] = useState(seedAreas.map(name => ({ name, enabled: true })));
  const toggleRestaurant = (id: string) => setRestaurants(current => current.map(item => item.id === id ? { ...item, approved: !item.approved } : item));
  const toggleArea = (name: string) => setAreas(current => current.map(item => item.name === name ? { ...item, enabled: !item.enabled } : item));
  const approvedCount = restaurants.filter(item => item.approved).length;

  return (
    <View style={s.page}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}><Text style={s.back}>‹  Back to customer app</Text></TouchableOpacity>
        <Text style={s.eyebrow}>PLATFORM OWNER · DEMO</Text>
        <Text style={s.title}>Admin dashboard</Text>
        <Text style={s.subtitle}>A central view of the local marketplace.</Text>
        <View style={s.warning}><Text style={s.warningText}>DEMO CONTROLS ONLY · This screen does not manage a live platform or change server data. There is no admin authentication connected yet.</Text></View>
        <View style={s.stats}>
          <View style={s.stat}><Text style={s.statValue}>{restaurants.length}</Text><Text style={s.statLabel}>SAMPLE SHOPS</Text></View>
          <View style={s.stat}><Text style={s.statValue}>{approvedCount}</Text><Text style={s.statLabel}>ENABLED</Text></View>
          <View style={s.stat}><Text style={s.statValue}>{areas.filter(a => a.enabled).length}</Text><Text style={s.statLabel}>ACTIVE AREAS</Text></View>
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Restaurant directory</Text><Text style={s.sectionMeta}>Approval preview</Text></View>
        {restaurants.map(item => (
          <View key={item.id} style={s.card}>
            <View style={s.row}><View style={{ flex: 1 }}><Text style={s.cardTitle}>{item.name}</Text><Text style={s.cardSub}>{item.area}</Text></View><View style={[s.badge, item.approved ? s.badgeOn : s.badgeOff]}><Text style={[s.badgeText, item.approved ? s.textOn : s.textOff]}>{item.approved ? 'ENABLED' : 'PENDING'}</Text></View></View>
            <TouchableOpacity style={[s.action, item.approved ? s.actionOff : s.actionOn]} onPress={() => toggleRestaurant(item.id)}><Text style={[s.actionText, item.approved ? s.actionTextOff : s.actionTextOn]}>{item.approved ? 'Disable sample listing' : 'Approve sample listing'}</Text></TouchableOpacity>
          </View>
        ))}
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Service localities</Text><Text style={s.sectionMeta}>Marketplace availability</Text></View>
        <View style={s.card}>
          {areas.map((area, index) => <View key={area.name} style={[s.areaRow, index === areas.length - 1 && { borderBottomWidth: 0 }]}><Text style={s.areaName}>{area.name}</Text><TouchableOpacity onPress={() => toggleArea(area.name)} style={[s.badge, area.enabled ? s.badgeOn : s.badgeOff]}><Text style={[s.badgeText, area.enabled ? s.textOn : s.textOff]}>{area.enabled ? 'ACTIVE' : 'PAUSED'}</Text></TouchableOpacity></View>)}
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Marketplace categories</Text></View>
        <View style={s.card}>
          {['Restaurants · In prototype', 'Groceries · Coming soon', 'Vegetables · Coming soon', 'Bakery · Coming soon', 'Cafes · Coming soon', 'Daily essentials · Coming soon'].map(label => <View key={label} style={s.categoryRow}><Text style={s.areaName}>{label}</Text><Text style={s.categoryMark}>•</Text></View>)}
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Platform safeguards</Text></View>
        <View style={s.infoCard}>
          <Text style={s.infoLine}>• Only approved restaurants should appear in customer search.</Text>
          <Text style={s.infoLine}>• Operators must only manage restaurants they belong to.</Text>
          <Text style={s.infoLine}>• Delivery zones and fees must be validated on the server.</Text>
          <Text style={s.infoLine}>• Order totals and status changes must never be trusted from the customer app.</Text>
        </View>
        <TouchableOpacity style={s.primary} onPress={() => router.push('/(tabs)')}><Text style={s.primaryText}>Return to customer app</Text></TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:'#F7F8F5'},content:{padding:20,paddingBottom:42,maxWidth:760,width:'100%',alignSelf:'center'},back:{color:'#39764B',fontSize:13,fontWeight:'800',marginBottom:22},eyebrow:{color:'#899187',fontSize:9,fontWeight:'900',letterSpacing:1.4},title:{color:'#1D2C22',fontSize:28,fontWeight:'900',marginTop:7},subtitle:{color:'#788179',fontSize:12,marginTop:4},warning:{backgroundColor:'#FFF2D9',borderRadius:12,padding:12,marginTop:16},warningText:{color:'#785D2D',fontSize:10,lineHeight:15,fontWeight:'700'},stats:{flexDirection:'row',gap:9,marginTop:14},stat:{flex:1,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E9EDE7',borderRadius:14,padding:13},statValue:{color:'#1E5738',fontSize:23,fontWeight:'900'},statLabel:{color:'#899187',fontSize:8,fontWeight:'900',letterSpacing:.4,marginTop:4},sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:24,marginBottom:10},sectionTitle:{color:'#1D2C22',fontSize:17,fontWeight:'900'},sectionMeta:{color:'#929A91',fontSize:10},card:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E9EDE7',borderRadius:15,padding:14,marginBottom:9},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},cardTitle:{color:'#26352B',fontSize:13,fontWeight:'900'},cardSub:{color:'#899187',fontSize:10,marginTop:4},badge:{paddingHorizontal:9,paddingVertical:7,borderRadius:9},badgeOn:{backgroundColor:'#E5F2E5'},badgeOff:{backgroundColor:'#F2EEE8'},badgeText:{fontSize:8,fontWeight:'900',letterSpacing:.4},textOn:{color:'#36734A'},textOff:{color:'#876A43'},action:{alignSelf:'flex-start',paddingHorizontal:11,paddingVertical:8,borderRadius:9,marginTop:12},actionOn:{backgroundColor:'#1E5738'},actionOff:{backgroundColor:'#F2EEE8'},actionText:{fontSize:9,fontWeight:'900'},actionTextOn:{color:'#FFFFFF'},actionTextOff:{color:'#876A43'},areaRow:{minHeight:45,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#EFF1EC'},areaName:{color:'#354339',fontSize:11,fontWeight:'700'},categoryRow:{minHeight:38,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},categoryMark:{color:'#6D9A71',fontSize:20},infoCard:{backgroundColor:'#EAF1E8',borderRadius:14,padding:14},infoLine:{color:'#45634B',fontSize:10,lineHeight:18,marginBottom:5},primary:{backgroundColor:'#1E5738',borderRadius:12,minHeight:48,alignItems:'center',justifyContent:'center',marginTop:20},primaryText:{color:'#FFFFFF',fontSize:12,fontWeight:'900'}
});
