import React,{useMemo,useState} from 'react';
import {Alert,ScrollView,StyleSheet,Text,TextInput,TouchableOpacity,View} from 'react-native';
import {useRouter} from 'expo-router';
import {useCart} from '../src/context/CartContext';
import {useWallet} from '../src/context/WalletContext';
import {isWithinKanyakumariDistrict,OUTSIDE_SERVICE_AREA_MESSAGE,OUTSIDE_SERVICE_AREA_TITLE} from '../src/lib/serviceArea';

const money=(n:number)=>'₹'+n.toFixed(0);
const instructions=['Leave at the door',"Don't ring the bell",'Leave at security','Avoid calling'];
type Payment='UPI'|'COD'|'Card'|'Wallet';
export default function CheckoutScreen(){
 const router=useRouter();
 const {items,subtotal,deliveryAddress,activeAddress,createDemoOrder}=useCart();
 const {balance,ready:walletReady,canSpend,spendDemoFunds}=useWallet();
 const [method,setMethod]=useState<'Delivery'|'Pickup'>('Delivery');
 const [payment,setPayment]=useState<Payment>('COD');
 const [instruction,setInstruction]=useState('');
 const [note,setNote]=useState('');
 const receiverName=useMemo(()=>[activeAddress?.receiverFirstName,activeAddress?.receiverLastName].filter(Boolean).join(' ').trim(),[activeAddress]);
 const addressText=activeAddress?[activeAddress.apartment,activeAddress.building,activeAddress.formattedAddress,activeAddress.postalCode].filter(Boolean).join(', '):deliveryAddress;
 const phone=activeAddress?.phone||'';
 const place=()=>{
  if(!items.length){router.replace('/cart');return;}
  if(method==='Delivery'&&activeAddress&&!isWithinKanyakumariDistrict(activeAddress.latitude,activeAddress.longitude)){
   Alert.alert(OUTSIDE_SERVICE_AREA_TITLE,OUTSIDE_SERVICE_AREA_MESSAGE,[{text:'Choose another address',onPress:()=>router.push({pathname:'/locality',params:{returnTo:'checkout'}})}]);return;
  }
  if(method==='Delivery'&&(!activeAddress||!addressText.trim()||!receiverName||!phone)){
   Alert.alert('Delivery details needed','Please select or save a delivery address with receiver name and phone number first.',[{text:'Add address',onPress:()=>router.push({pathname:'/locality',params:{returnTo:'checkout'}})}]);return;
  }
  if(payment==='Card'){Alert.alert('Coming soon','Card payments will be added through a secure payment provider. LocalBite will not store card numbers or CVV details.');return;}
  if(payment==='Wallet'&&!walletReady){Alert.alert('Wallet loading','Please wait a moment while your wallet balance loads.');return;}
  if(payment==='Wallet'&&!canSpend(subtotal)){Alert.alert('Insufficient wallet balance','Your demo wallet has '+money(balance)+'. Add demo funds or choose another payment method.',[{text:'Not now',style:'cancel'},{text:'Open wallet',onPress:()=>router.push('/(tabs)/wallet')}]);return;}
  if(payment==='Wallet'&&!spendDemoFunds(subtotal,'DEMO-CHECKOUT')){Alert.alert('Payment unavailable','Your wallet balance could not be used. Please try again.');return;}
  const order=createDemoOrder({customerName:receiverName||'Pickup customer',method,deliveryInstruction:instruction,deliveryNote:note,paymentMethod:payment});
  if(!order){router.replace('/cart');return;}
  router.replace({pathname:'/order-confirmation',params:{name:receiverName||'Pickup customer',method,total:String(subtotal),orderId:order.id,payment}});
 };
 const paymentOptions:[Payment,string,string][]=[['Wallet','LocalBite Wallet','Pay from your available wallet balance · '+money(balance)],['UPI','UPI · GPay / PhonePe','Pay online using your UPI app'],['COD','Cash on delivery','Pay the restaurant when your order arrives'],['Card','Debit / credit card','Secure card payments · Coming soon']];
 return <View style={s.page}><ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
  <TouchableOpacity onPress={()=>router.canGoBack()?router.back():router.replace('/cart')}><Text style={s.back}>‹  Back to cart</Text></TouchableOpacity>
  <Text style={s.eyebrow}>FINAL STEP</Text><Text style={s.title}>Checkout</Text>
  <View style={s.notice}><Text style={s.noticeText}>Prototype checkout · Wallet payments only simulate a debit from your sample balance. No real payment is collected and no restaurant receives this order yet.</Text></View>
  <Text style={s.label}>How would you like your order?</Text>
  <View style={s.methods}>{(['Delivery','Pickup'] as const).map(v=><TouchableOpacity key={v} onPress={()=>setMethod(v)} style={[s.method,method===v&&s.selected]}><Text style={[s.methodText,method===v&&s.selectedText]}>{v}</Text></TouchableOpacity>)}</View>
  {method==='Delivery'&&<><View style={s.sectionHeading}><Text style={s.label}>Delivering to</Text><TouchableOpacity onPress={()=>router.push({pathname:'/locality',params:{returnTo:'checkout'}})}><Text style={s.change}>Change</Text></TouchableOpacity></View><View style={s.card}><Text style={s.cardTitle}>{activeAddress?.nickname||activeAddress?.label||'Delivery address'}</Text><Text style={s.body}>{addressText||'No saved address selected'}</Text><View style={s.divider}/><Text style={s.cardTitle}>{receiverName||'Receiver details not saved'}</Text><Text style={s.body}>{phone||'Add a receiver phone number to your saved address'}</Text></View></>}
  {method==='Delivery'&&<><Text style={s.label}>Delivery instructions</Text><View style={s.instructionGrid}>{instructions.map(v=><TouchableOpacity key={v} onPress={()=>setInstruction(instruction===v?'':v)} style={[s.instruction, instruction===v&&s.instructionActive]}><Text style={[s.instructionText,instruction===v&&s.instructionTextActive]}>{v}</Text></TouchableOpacity>)}</View></>}
  <TextInput value={note} onChangeText={setNote} placeholder={method==='Pickup'?'Add a note for the restaurant (optional)':'Add a note for the restaurant or delivery person (optional)'} placeholderTextColor="#858B94" multiline style={[s.input,s.noteInput]}/>
  <Text style={s.label}>Who is receiving your order?</Text><View style={s.card}><Text style={s.cardTitle}>{receiverName||'Pickup customer'}</Text><Text style={s.body}>{phone||'Use your saved address receiver details for delivery.'}</Text>{method==='Delivery'&&<TouchableOpacity onPress={()=>router.push({pathname:'/locality',params:{returnTo:'checkout'}})}><Text style={s.changeInline}>Edit receiver details</Text></TouchableOpacity>}</View>
  <Text style={s.label}>Pay with</Text><View style={s.card}>{paymentOptions.map(([value,title,description],index)=><TouchableOpacity key={value} onPress={()=>setPayment(value)} style={[s.paymentRow,index>0&&s.paymentBorder]}><View style={s.paymentCopy}><Text style={s.cardTitle}>{title}</Text><Text style={s.body}>{description}</Text></View><View style={[s.radio,payment===value&&s.radioSelected]}>{payment===value&&<View style={s.radioDot}/>}</View></TouchableOpacity>)}</View>
  <Text style={s.paymentHint}>Wallet payments are simulated using the local demo balance. Your payment choice is only a prototype selection. Never enter card numbers, expiry dates, CVV, or banking credentials here. A future online payment flow will use a certified provider&apos;s secure checkout.</Text>
  <Text style={s.label}>Order summary</Text><View style={s.card}>{items.map(item=><View key={item.id} style={s.summaryItem}><Text style={s.body}>{item.quantity} × {item.itemName}</Text><Text style={s.summaryPrice}>{money(item.quantity*item.unitPrice)}</Text></View>)}<View style={s.divider}/><View style={s.summaryItem}><Text style={s.body}>Item subtotal</Text><Text style={s.summaryPrice}>{money(subtotal)}</Text></View><View style={s.summaryItem}><Text style={s.body}>Delivery fee</Text><Text style={s.body}>Confirmed by restaurant</Text></View><View style={s.summaryItem}><Text style={s.totalLabel}>Total before delivery fee</Text><Text style={s.total}>{money(subtotal)}</Text></View></View>
  <TouchableOpacity style={s.button} onPress={place}><Text style={s.buttonText}>Place demo order · {money(subtotal)}</Text></TouchableOpacity>
  <Text style={s.footer}>DEMO ONLY · This saves a local sample order. Wallet selection simulates a local balance change only; no real payment, restaurant notification, or delivery booking takes place.</Text>
 </ScrollView></View>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F5F8'},content:{width:'100%',maxWidth:760,alignSelf:'center',padding:22,paddingBottom:45},
 back:{color:'#39764B',fontSize:14,fontWeight:'800',marginBottom:23},eyebrow:{color:'#7A827C',fontSize:10,fontWeight:'900',letterSpacing:1.5},title:{color:'#17251D',fontSize:30,fontWeight:'900',marginTop:5,marginBottom:16},
 notice:{backgroundColor:'#FFF5E6',padding:13,borderRadius:12},noticeText:{color:'#805B27',fontSize:11,lineHeight:16},
 label:{color:'#29362D',fontSize:13,fontWeight:'900',marginTop:22,marginBottom:10},methods:{flexDirection:'row',gap:10},method:{flex:1,padding:15,borderRadius:12,backgroundColor:'#FFF',borderWidth:1,borderColor:'#E5EAE3',alignItems:'center'},selected:{borderColor:'#39764B',backgroundColor:'#EAF2EA'},methodText:{color:'#59645B',fontWeight:'800'},selectedText:{color:'#28623F'},
 sectionHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},change:{fontSize:11,color:'#267A4A',fontWeight:'900',marginTop:20},card:{backgroundColor:'#FFFFFF',borderRadius:15,padding:15,borderWidth:1,borderColor:'#E9EDE7'},cardTitle:{fontSize:13,color:'#253229',fontWeight:'900'},body:{fontSize:11,color:'#737D75',lineHeight:17,marginTop:4},divider:{height:1,backgroundColor:'#E9EDE7',marginVertical:12},changeInline:{fontSize:11,color:'#267A4A',fontWeight:'900',marginTop:10},
 instructionGrid:{flexDirection:'row',flexWrap:'wrap',gap:8},instruction:{width:'48%',minHeight:48,backgroundColor:'#FFFFFF',borderRadius:12,borderWidth:1,borderColor:'#E6EAE4',padding:12,justifyContent:'center'},instructionActive:{backgroundColor:'#EAF2EA',borderColor:'#39764B'},instructionText:{fontSize:11,color:'#48534A',fontWeight:'800'},instructionTextActive:{color:'#28623F'},input:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E5EAE3',borderRadius:11,padding:13,fontSize:12,color:'#253229'},noteInput:{minHeight:70,textAlignVertical:'top',marginTop:10},
 paymentRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:13},paymentBorder:{borderTopWidth:1,borderColor:'#EEF0EC'},paymentCopy:{flex:1},radio:{width:21,height:21,borderRadius:11,borderWidth:1.5,borderColor:'#9AA39A',alignItems:'center',justifyContent:'center'},radioSelected:{borderColor:'#267A4A'},radioDot:{width:11,height:11,borderRadius:6,backgroundColor:'#267A4A'},paymentHint:{fontSize:10,color:'#858B94',lineHeight:15,marginTop:10},
 summaryItem:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,marginBottom:9},summaryPrice:{fontSize:12,color:'#253229',fontWeight:'800'},totalLabel:{fontSize:12,color:'#253229',fontWeight:'900'},total:{fontSize:18,color:'#17251D',fontWeight:'900'},
 button:{backgroundColor:'#1E5738',padding:17,borderRadius:13,alignItems:'center',marginTop:22},buttonText:{color:'#FFF',fontSize:13,fontWeight:'900'},footer:{fontSize:9,color:'#929A92',lineHeight:15,textAlign:'center',marginTop:12}
});