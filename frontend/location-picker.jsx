import React,{useEffect,useRef} from 'react'
import L from 'leaflet'
import {center} from './model'
export default function LocationPicker({position,onPick,onAvailability}){
  const node=useRef(null),map=useRef(null),marker=useRef(null)
  useEffect(()=>{
    if(!node.current)return
    const inst=L.map(node.current,{scrollWheelZoom:false}).setView(position?[position.lat,position.lng]:center,position?16:14)
    map.current=inst
    let loaded=false
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'})
    tiles.on('tileload',()=>{loaded=true;onAvailability('ready')})
    tiles.on('tileerror',()=>{if(!loaded)onAvailability('unavailable')})
    tiles.addTo(inst)
    inst.on('click',({latlng})=>{if(loaded)onPick(Number(latlng.lat.toFixed(5)),Number(latlng.lng.toFixed(5)))})
    const timer=setTimeout(()=>{if(!loaded)onAvailability('unavailable')},5000)
    return()=>{clearTimeout(timer);inst.remove();map.current=null;marker.current=null}
  },[])
  useEffect(()=>{
    if(!map.current)return
    if(!position){marker.current?.remove();marker.current=null;return}
    if(marker.current)marker.current.setLatLng([position.lat,position.lng])
    else marker.current=L.circleMarker([position.lat,position.lng],{radius:10,weight:3,color:'#fbf7ec',fillColor:'#b7351d',fillOpacity:1}).addTo(map.current)
  },[position?.lat,position?.lng])
  return <div className="map picker-map" ref={node} aria-label="Choisir l’emplacement sur la carte"/>
}
