import {Link,Stack} from 'expo-router';
import {StyleSheet} from 'react-native';
import {Text,View} from '@/components/Themed';
export default function NotFoundScreen(){return <><Stack.Screen options={{title:'Oops!'}}/><View style={s.container}><Text style={s.title}>This screen does not exist.</Text><Link href="/" style={s.link}><Text style={s.linkText}>Go to home screen!</Text></Link></View></>;}
const s=StyleSheet.create({container:{flex:1,alignItems:'center',justifyContent:'center',padding:20},title:{fontSize:20,fontWeight:'bold'},link:{marginTop:15,paddingVertical:15},linkText:{fontSize:14,color:'#2e78b7'}});