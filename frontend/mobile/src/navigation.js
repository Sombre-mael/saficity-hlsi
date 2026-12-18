import React,{useEffect,useRef,useState} from 'react'
import {AccessibilityInfo,Animated,Pressable,StyleSheet,View} from 'react-native'
import {Lucide} from '@react-native-vector-icons/lucide'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {Typography} from './ui'
import {color as c} from './theme'

const destinations=[
  {id:'home',label:'Accueil',icon:'house'},
  {id:'map',label:'Carte',icon:'map'},
  {id:'report',label:'Signaler',icon:'camera',action:true},
  {id:'follow',label:'Suivi',icon:'clipboard-list'},
  {id:'ops',label:'Équipes',icon:'users-round'},
]

export function useReducedMotion(){
  const [reduced,setReduced]=useState(false)
  useEffect(()=>{
    let mounted=true
    AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(mounted)setReduced(value)}).catch(()=>{})
    const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced)
    return ()=>{mounted=false;subscription.remove()}
  },[])
  return reduced
}

function useActiveMotion(active,reducedMotion){
  const progress=useRef(new Animated.Value(active?1:0)).current
  useEffect(()=>{
    if(reducedMotion){progress.setValue(active?1:0);return}
    const animation=Animated.spring(progress,{toValue:active?1:0,stiffness:360,damping:27,mass:.8,useNativeDriver:true})
    animation.start()
    return ()=>animation.stop()
  },[active,reducedMotion,progress])
  return progress
}

function Destination({item,active,onPress,reducedMotion}){
  const progress=useActiveMotion(active,reducedMotion)
  return <Pressable onPress={onPress} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{selected:active}} style={({pressed})=>[styles.destination,pressed&&styles.pressed]}>
    <Animated.View style={[styles.iconBox,{transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[0,-2]})},{scale:progress.interpolate({inputRange:[0,1],outputRange:[1,1.06]})}]}]}>
      <Animated.View style={[styles.activeWash,{opacity:progress}]}/>
      <Lucide name={item.icon} size={22} color={active?c.lime:'#9eb4ac'}/>
    </Animated.View>
    <Typography style={[styles.label,active&&styles.labelActive]}>{item.label}</Typography>
  </Pressable>
}

function MainAction({active,onPress,reducedMotion}){
  const progress=useActiveMotion(active,reducedMotion)
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Signaler un dépôt" accessibilityState={{selected:active}} style={({pressed})=>[styles.actionSlot,pressed&&styles.pressed]}>
    <Animated.View style={[styles.actionButton,active&&styles.actionButtonActive,{transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[0,-3]})},{scale:progress.interpolate({inputRange:[0,1],outputRange:[1,1.04]})}]}]}>
      <Lucide name="camera" size={26} color={c.ink}/>
    </Animated.View>
    <Typography style={[styles.label,styles.actionLabel,active&&styles.labelActive]}>Signaler</Typography>
  </Pressable>
}

export function BottomNavigation({current,onNavigate,reducedMotion}){
  const insets=useSafeAreaInsets()
  return <View style={[styles.bottomRegion,{paddingBottom:Math.max(insets.bottom,12)}]}>
    <View style={styles.dock}>{destinations.map(item=>item.action?
      <MainAction key={item.id} active={current===item.id} onPress={()=>onNavigate(item.id)} reducedMotion={reducedMotion}/>:
      <Destination key={item.id} item={item} active={current===item.id} onPress={()=>onNavigate(item.id)} reducedMotion={reducedMotion}/>)}</View>
  </View>
}

export function AppHeader({mode}){
  return <><View style={styles.header}>
    <View style={styles.identity}><View style={styles.mark}><Lucide name="map-pin-check" size={21} color={c.lime}/></View><View><Typography style={styles.wordmark}>SafiCity</Typography><Typography style={styles.location}>LUBUMBASHI</Typography></View></View>
    <View style={[styles.mode,mode==='live'&&styles.modeLive]}><View style={[styles.modeDot,mode==='live'&&styles.modeDotLive]}/><Typography style={styles.modeText}>{mode==='demo'?'DÉMO':'API'}</Typography></View>
  </View><View style={styles.notice}><View style={styles.noticeDot}/><Typography style={styles.noticeText}>{mode==='demo'?'Mode démo : rien n’est envoyé à la ville.':'Mode API : les actions attendent la réponse du serveur.'}</Typography></View></>
}

const styles=StyleSheet.create({
  header:{minHeight:66,backgroundColor:c.white,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:c.line},
  identity:{flexDirection:'row',alignItems:'center',gap:10},
  mark:{width:38,height:38,borderRadius:13,backgroundColor:c.ink,alignItems:'center',justifyContent:'center'},
  wordmark:{fontSize:20,fontWeight:'900',letterSpacing:-.8,lineHeight:22},
  location:{fontSize:9,fontWeight:'800',letterSpacing:1.6,color:c.muted,marginTop:1},
  mode:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,paddingVertical:8,borderRadius:999,backgroundColor:c.sage},
  modeLive:{backgroundColor:'#e4f5bb'},
  modeDot:{width:6,height:6,borderRadius:3,backgroundColor:'#6b8875'},
  modeDotLive:{backgroundColor:'#365c31'},
  modeText:{fontSize:10,fontWeight:'900',letterSpacing:.7},
  notice:{minHeight:37,paddingHorizontal:20,flexDirection:'row',alignItems:'center',gap:9,backgroundColor:c.sage,borderBottomWidth:1,borderBottomColor:c.line},
  noticeDot:{width:6,height:6,borderRadius:3,backgroundColor:'#54746f'},
  noticeText:{fontSize:11,color:c.muted},
  bottomRegion:{backgroundColor:c.paper,paddingTop:19,paddingHorizontal:14},
  dock:{height:75,borderRadius:24,backgroundColor:c.ink,flexDirection:'row',alignItems:'stretch',paddingHorizontal:5,shadowColor:'#0b2423',shadowOffset:{width:0,height:11},shadowOpacity:.2,shadowRadius:18,elevation:10},
  destination:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',paddingTop:5},
  iconBox:{width:42,height:37,borderRadius:13,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  activeWash:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(216,243,91,.13)',borderRadius:13},
  label:{fontSize:10,fontWeight:'700',color:'#9eb4ac',marginTop:2},
  labelActive:{color:c.white,fontWeight:'900'},
  pressed:{opacity:.78},
  actionSlot:{flex:1.06,minWidth:0,alignItems:'center',justifyContent:'flex-start'},
  actionButton:{width:57,height:57,borderRadius:19,backgroundColor:c.lime,alignItems:'center',justifyContent:'center',marginTop:-16,borderWidth:3,borderColor:c.paper,shadowColor:'#0b2423',shadowOffset:{width:0,height:7},shadowOpacity:.3,shadowRadius:10,elevation:8},
  actionButtonActive:{borderColor:c.white},
  actionLabel:{marginTop:4,color:c.white,fontWeight:'800'},
})
