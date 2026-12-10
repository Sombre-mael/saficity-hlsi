import React,{useEffect,useRef,useState} from 'react'
import {Animated,Keyboard,View} from 'react-native'
import {StatusBar} from 'expo-status-bar'
import {useFonts} from 'expo-font'
import {DMSans_400Regular} from '@expo-google-fonts/dm-sans/400Regular'
import {DMSans_700Bold} from '@expo-google-fonts/dm-sans/700Bold'
import {SpaceGrotesk_700Bold} from '@expo-google-fonts/space-grotesk/700Bold'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import {HomeScreen,ReportScreen,MapScreen,FollowScreen} from './src/citizen'
import {OperationsScreen} from './src/operations'
import {apiBase,publish} from './src/api'
import {seed} from './src/data'
import {AppHeader,BottomNavigation,useReducedMotion} from './src/navigation'
import {color as c} from './src/theme'

const KEY='saficity-expo-demo-v1'
export default function App(){const [loaded,error]=useFonts({DMSans_400Regular,DMSans_700Bold,SpaceGrotesk_700Bold});if(!loaded&&!error)return <View style={{flex:1,backgroundColor:c.paper}}/>;return <SafeAreaProvider><SafiApp/></SafeAreaProvider>}
function SafiApp(){
  const [tab,setTab]=useState('home'),[mode,setMode]=useState(apiBase?'live':'demo'),[reports,setReports]=useState(seed),[ready,setReady]=useState(false),[reference,setReference]=useState(''),[receipt,setReceipt]=useState(null),[busy,setBusy]=useState(false)
  const [keyboardVisible,setKeyboardVisible]=useState(false)
  const reducedMotion=useReducedMotion()
  const opacity=useRef(new Animated.Value(1)).current
  useEffect(()=>{AsyncStorage.getItem(KEY).then(raw=>{if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved))setReports(saved)}}).catch(()=>{}).finally(()=>setReady(true))},[])
  useEffect(()=>{if(ready)AsyncStorage.setItem(KEY,JSON.stringify(reports)).catch(()=>{})},[reports,ready])
  useEffect(()=>{const show=Keyboard.addListener('keyboardDidShow',()=>setKeyboardVisible(true));const hide=Keyboard.addListener('keyboardDidHide',()=>setKeyboardVisible(false));return ()=>{show.remove();hide.remove()}},[])
  useEffect(()=>{if(reducedMotion){opacity.setValue(1);return}opacity.setValue(0);const animation=Animated.timing(opacity,{toValue:1,duration:230,useNativeDriver:true});animation.start();return ()=>animation.stop()},[tab,mode,reducedMotion,opacity])
  function go(next){Keyboard.dismiss();setTab(next)}
  function update(id,patch){setReports(previous=>previous.map(report=>report.id===id?{...report,...patch}:report))}
  async function submit(input){
    setBusy(true)
    try{
      let saved
      if(mode==='demo'){
        saved={id:'SC-'+Math.random().toString(36).slice(2,10).toUpperCase(),description:input.description.trim(),landmark:input.landmark.trim(),latitude:input.latitude,longitude:input.longitude,photo:input.photo.display,category:'À qualifier',status:'En attente',createdAt:new Date().toISOString()}
        setReports(previous=>[saved,...previous])
      }else saved=await publish(input)
      setReceipt(saved);setReference(saved.id);go('follow')
    }finally{setBusy(false)}
  }
  const screen=tab==='home'?<HomeScreen go={go} mode={mode} setMode={setMode} setFollowId={setReference} reports={reports}/>:tab==='report'?<ReportScreen mode={mode} onSubmit={submit} busy={busy} go={go}/>:tab==='map'?<MapScreen mode={mode} reports={reports} go={go} setFollowId={setReference}/>:tab==='follow'?<FollowScreen mode={mode} reports={reports} reference={reference} setReference={setReference} receipt={receipt}/>:<OperationsScreen mode={mode} reports={reports} update={update}/>
  return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:c.white}}><StatusBar style="dark" backgroundColor={c.white}/>
    <AppHeader mode={mode}/>
    <Animated.View style={{flex:1,backgroundColor:c.paper,opacity,transform:[{translateY:opacity.interpolate({inputRange:[0,1],outputRange:[8,0]})}]}}>{screen}</Animated.View>
    {!keyboardVisible&&<BottomNavigation current={tab} onNavigate={go} reducedMotion={reducedMotion}/>}
  </SafeAreaView>
}
