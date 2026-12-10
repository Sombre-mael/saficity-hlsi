import React,{useEffect,useRef,useState} from 'react'
import {Animated,Platform,Pressable,SafeAreaView,StatusBar as NativeStatusBar,View} from 'react-native'
import {StatusBar} from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {HomeScreen,ReportScreen,MapScreen,FollowScreen} from './src/citizen'
import {OperationsScreen} from './src/operations'
import {publish} from './src/api'
import {seed} from './src/data'
import {Typography} from './src/ui'
import {color as c} from './src/theme'

const KEY='saficity-expo-demo-v1'
const tabs=[['home','Accueil','⌂'],['report','Signaler','＋'],['map','Carte','◇'],['follow','Suivi','◎'],['ops','Équipes','↗']]
export default function App(){
  const [tab,setTab]=useState('home'),[mode,setMode]=useState('demo'),[reports,setReports]=useState(seed),[ready,setReady]=useState(false),[reference,setReference]=useState(''),[receipt,setReceipt]=useState(null),[busy,setBusy]=useState(false)
  const opacity=useRef(new Animated.Value(1)).current
  useEffect(()=>{AsyncStorage.getItem(KEY).then(raw=>{if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved))setReports(saved)}}).catch(()=>{}).finally(()=>setReady(true))},[])
  useEffect(()=>{if(ready)AsyncStorage.setItem(KEY,JSON.stringify(reports)).catch(()=>{})},[reports,ready])
  useEffect(()=>{opacity.setValue(0);Animated.timing(opacity,{toValue:1,duration:240,useNativeDriver:true}).start()},[tab,mode])
  function go(next){setTab(next)}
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
  const screen=tab==='home'?<HomeScreen go={go} mode={mode} setMode={setMode} reports={reports}/>:tab==='report'?<ReportScreen mode={mode} onSubmit={submit} busy={busy}/>:tab==='map'?<MapScreen mode={mode} reports={reports} go={go} setFollowId={setReference}/>:tab==='follow'?<FollowScreen mode={mode} reports={reports} reference={reference} setReference={setReference} receipt={receipt}/>:<OperationsScreen mode={mode} reports={reports} update={update}/>
  return <SafeAreaView style={{flex:1,backgroundColor:c.paper,paddingTop:Platform.OS==='android'?NativeStatusBar.currentHeight:0}}><StatusBar style="dark" backgroundColor={c.white}/>
    <View style={{minHeight:58,backgroundColor:c.white,borderBottomWidth:1,borderColor:c.line,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><View style={{width:30,height:30,backgroundColor:c.ink,alignItems:'center',justifyContent:'center'}}><Typography style={{color:c.lime,fontSize:19,fontWeight:'900'}}>◇</Typography></View><Typography style={{fontSize:20,fontWeight:'900',letterSpacing:-1}}>SafiCity</Typography></View><View style={{paddingHorizontal:9,paddingVertical:5,backgroundColor:mode==='demo'?c.sage:c.lime}}><Typography style={{fontSize:10,fontWeight:'900'}}>{mode==='demo'?'DÉMO':'SERVEUR'}</Typography></View></View>
    <Animated.View style={{flex:1,opacity}}>{screen}</Animated.View>
    <View style={{flexDirection:'row',backgroundColor:c.white,borderTopWidth:1,borderColor:c.line,paddingBottom:Platform.OS==='ios'?8:3}}>{tabs.map(([id,label,icon])=><Pressable key={id} onPress={()=>go(id)} accessibilityRole="tab" accessibilityState={{selected:tab===id}} style={{flex:1,minHeight:59,alignItems:'center',justifyContent:'center',borderTopWidth:3,borderTopColor:tab===id?c.lime:'transparent'}}><Typography style={{fontSize:20,lineHeight:22,color:tab===id?c.ink:c.muted}}>{icon}</Typography><Typography style={{fontSize:10,fontWeight:tab===id?'900':'700',color:tab===id?c.ink:c.muted}}>{label}</Typography></Pressable>)}</View>
  </SafeAreaView>
}
