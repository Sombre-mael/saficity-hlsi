import React,{useState} from 'react'
import {Image,StyleSheet,View} from 'react-native'
import {Lucide} from '@react-native-vector-icons/lucide'
import {clean,depot,Typography} from './ui'
import {color as c} from './theme'

export function BeforeAfter(){
  const [width,setWidth]=useState(0)
  const [split,setSplit]=useState(.58)
  const position=width*split
  function move(event){if(!width)return;setSplit(Math.max(.12,Math.min(.88,event.nativeEvent.locationX/width)))}
  return <View>
    <View style={styles.frame} onLayout={e=>setWidth(e.nativeEvent.layout.width)} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={move} onResponderMove={move} accessible accessibilityRole="adjustable" accessibilityLabel="Comparer la rue avant et après le nettoyage" accessibilityValue={{min:0,max:100,now:Math.round(split*100)}} accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={e=>setSplit(previous=>Math.max(.12,Math.min(.88,previous+(e.nativeEvent.actionName==='increment'?.1:-.1))))}>
      <Image source={clean} style={styles.fullImage} resizeMode="cover" pointerEvents="none"/>
      <View style={[styles.beforeClip,{width:position}]} pointerEvents="none"><Image source={depot} style={{width,height:'100%'}} resizeMode="cover"/></View>
      <View style={styles.photoTag} pointerEvents="none"><Typography style={styles.photoTagText}>RUASHI · SCÈNE ILLUSTRATIVE</Typography></View>
      <View style={[styles.splitLine,{left:position-1}]} pointerEvents="none"/>
      <View style={[styles.handle,{left:position-24}]} pointerEvents="none"><Lucide name="move-horizontal" size={21} color={c.ink}/></View>
    </View>
    <View style={styles.scale}><Typography style={styles.scaleText}>Avant</Typography><View style={styles.track}><View style={[styles.trackPoint,{left:`${split*100}%`}]}/></View><Typography style={styles.scaleText}>Après</Typography></View>
    <Typography style={styles.caption}>Ruashi, Lubumbashi · Scène illustrative</Typography>
  </View>
}

const styles=StyleSheet.create({frame:{height:260,backgroundColor:'#a8b9a6',overflow:'hidden'},fullImage:{width:'100%',height:'100%'},beforeClip:{position:'absolute',top:0,bottom:0,left:0,overflow:'hidden'},photoTag:{position:'absolute',top:10,left:10,paddingHorizontal:9,paddingVertical:7,backgroundColor:c.white},photoTagText:{fontSize:10,fontWeight:'700',letterSpacing:.3},splitLine:{position:'absolute',top:0,bottom:0,width:2,backgroundColor:c.white},handle:{position:'absolute',top:106,width:48,height:48,borderRadius:24,backgroundColor:c.lime,alignItems:'center',justifyContent:'center',shadowColor:c.ink,shadowOffset:{width:0,height:4},shadowOpacity:.2,shadowRadius:7,elevation:4},scale:{flexDirection:'row',alignItems:'center',gap:13,marginTop:15},scaleText:{fontSize:13,fontWeight:'700'},track:{flex:1,height:3,backgroundColor:'#91aaa3',position:'relative'},trackPoint:{position:'absolute',top:-7,width:17,height:17,marginLeft:-8,borderRadius:9,borderWidth:3,borderColor:c.ink,backgroundColor:c.lime},caption:{fontSize:12,color:c.muted,marginTop:11}})
