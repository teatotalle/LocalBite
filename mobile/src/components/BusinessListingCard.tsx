import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Restaurant } from '../data/catalog';

type Props={business:Restaurant;locality:string;onPress:()=>void;accent?:string};
export default function BusinessListingCard({business,locality,onPress,accent='#D62C70'}:Props){
 const serves=Boolean(locality&&business.localities.includes(locality));
 const fee=locality&&serves?business.feeByLocality[locality]:undefined;
 return <TouchableOpacity activeOpacity={0.82} style={s.card} onPress={onPress}>
  <Image source={{uri:business.hero}} style={s.image}/>
  <View style={s.copy}>
   <Text numberOfLines={1} style={s.name}>{business.name}</Text>
   <Text numberOfLines={1} style={s.category}>{business.cuisine}</Text>
   <View style={s.metrics}><Text style={s.rating}>★ {business.rating}</Text><Text style={s.dot}>·</Text><Text style={s.metric}>{fee===undefined?(locality?'Not in area':'Set location'):'₹'+fee+' delivery'}</Text></View>
   <Text style={s.time}>◷  {business.eta}</Text>
   <View style={[s.offer,{backgroundColor:accent+'18'}]}><Text numberOfLines={1} style={[s.offerText,{color:accent}]}>{business.offer}</Text></View>
  </View>
  <Text style={s.arrow}>›</Text>
 </TouchableOpacity>;
}
const s=StyleSheet.create({
 card:{backgroundColor:'#FFFFFF',borderRadius:17,padding:10,marginBottom:11,flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:'#ECEEF2'},
 image:{width:104,height:104,borderRadius:14,backgroundColor:'#ECEEF2'},
 copy:{flex:1,minWidth:0,justifyContent:'center'},
 name:{fontSize:18,lineHeight:22,color:'#191C22',fontWeight:'900',letterSpacing:-0.35},
 category:{fontSize:9,color:'#777F89',marginTop:4},
 metrics:{flexDirection:'row',alignItems:'center',gap:6,marginTop:9},
 rating:{fontSize:11,color:'#258047',fontWeight:'900'},
 dot:{fontSize:11,color:'#A0A5AD'},
 metric:{fontSize:10,color:'#535B66',fontWeight:'700'},
 time:{fontSize:10,color:'#535B66',marginTop:7,fontWeight:'700'},
 offer:{alignSelf:'flex-start',borderRadius:7,paddingHorizontal:8,paddingVertical:5,marginTop:7,maxWidth:'100%'},
 offerText:{fontSize:9,fontWeight:'900'},
 arrow:{fontSize:24,color:'#8A919B',paddingHorizontal:3}
});