import React from 'react';
import {Image,ScrollView,StyleSheet,Text,TouchableOpacity,View} from 'react-native';
import {useRouter} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {restaurants} from '../src/data/catalog';
import {useCart} from '../src/context/CartContext';
import ScreenTransition from '../src/components/ScreenTransition';

export default function FavoritesScreen(){
 const router=useRouter();
 const {favoriteRestaurantIds,toggleFavorite}=useCart();
 const saved=restaurants.filter(r=>favoriteRestaurantIds.includes(r.id));
 return <ScreenTransition><View style={s.page}><StatusBar style="dark"/><ScrollView contentContainerStyle={s.content}>
  <TouchableOpacity onPress={()=>router.canGoBack()?router.back():router.replace('/profile')}><Text style={s.back}>‹  Back</Text></TouchableOpacity>
  <Text style={s.eyebrow}>YOUR COLLECTION</Text><Text style={s.title}>Favourites</Text><Text style={s.subtitle}>Restaurants you have saved for later.</Text>
  {saved.length===0?<View style={s.empty}><Text style={s.heart}>♡</Text><Text style={s.emptyTitle}>No favourites yet</Text><Text style={s.emptyText}>Open any restaurant and tap the heart to save it here.</Text><TouchableOpacity style={s.button} onPress={()=>router.push('/restaurants')}><Text style={s.buttonText}>Explore restaurants</Text></TouchableOpacity></View>:saved.map(r=><TouchableOpacity key={r.id} style={s.card} onPress={()=>router.push({pathname:'/restaurants/[id]',params:{id:r.id}})}><Image source={{uri:r.hero}} style={s.image}/><View style={s.copy}><Text style={s.name}>{r.name}</Text><Text style={s.detail}>{r.cuisine}</Text><Text style={s.meta}>★ {r.rating} · {r.eta}</Text></View><TouchableOpacity style={s.remove} accessibilityRole="button" accessibilityLabel={'Remove '+r.name+' from favourites'} onPress={()=>toggleFavorite(r.id)}><Text style={s.removeText}>♥</Text></TouchableOpacity><Text style={s.arrow}>›</Text></TouchableOpacity>)}
 </ScrollView></View></ScreenTransition>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F4F5F8'},content:{width:'100%',maxWidth:760,alignSelf:'center',padding:18,paddingBottom:40},back:{fontSize:14,color:'#252A33',fontWeight:'800',marginBottom:22},eyebrow:{fontSize:9,color:'#E83E70',fontWeight:'900',letterSpacing:1.4},title:{fontSize:29,color:'#191C22',fontWeight:'900',marginTop:5},subtitle:{fontSize:11,color:'#858B94',marginTop:7},empty:{backgroundColor:'#FFFFFF',borderRadius:20,padding:26,alignItems:'center',marginTop:24},heart:{fontSize:42,color:'#E83E70'},emptyTitle:{fontSize:17,color:'#191C22',fontWeight:'900',marginTop:10},emptyText:{fontSize:11,color:'#858B94',lineHeight:17,textAlign:'center',marginTop:6,maxWidth:300},button:{backgroundColor:'#E83E70',paddingHorizontal:18,paddingVertical:12,borderRadius:13,marginTop:18},buttonText:{fontSize:11,color:'#FFFFFF',fontWeight:'900'},card:{backgroundColor:'#FFFFFF',borderRadius:16,padding:10,marginTop:12,flexDirection:'row',alignItems:'center'},image:{width:78,height:78,borderRadius:12},copy:{flex:1,minWidth:0,marginLeft:12},name:{fontSize:13,color:'#191C22',fontWeight:'900'},detail:{fontSize:9,color:'#858B94',marginTop:5},meta:{fontSize:9,color:'#E83E70',fontWeight:'800',marginTop:6},remove:{width:34,height:34,borderRadius:17,backgroundColor:'#FCE8EF',alignItems:'center',justifyContent:'center'},removeText:{fontSize:17,color:'#E83E70'},arrow:{fontSize:22,color:'#9299A3',marginHorizontal:5}});
