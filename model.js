export const statuses=['En attente','Validé','En cours','Résolu','Rejeté']
export const categories=['À qualifier','Plastiques','Déchets ménagers','Gravats','Autres']
export const center=[-11.6642,27.4826]
export const demo=[
  {id:'SC-DEMO1',landmark:'Ruashi, près du marché',description:'Déchets ménagers au bord de la voie.',category:'Déchets ménagers',status:'En cours',lat:-11.658,lng:27.485,agencyId:'ruashi',agencyStatus:'En intervention'},
  {id:'SC-DEMO2',description:'Dépôt de bouteilles et sachets.',category:'Plastiques',status:'En attente',lat:-11.668,lng:27.475},
  {id:'SC-DEMO3',landmark:'Ruashi, près du marché',description:'Sacs et bouteilles retirés le long du mur.',category:'Déchets ménagers',status:'Résolu',lat:-11.668,lng:27.496,agencyId:'ruashi',agencyStatus:'Terminée'}
].map(r=>({...r,date:'2026-12-07',sample:true}))
export function coordinates(a,b){
  if(!String(a).trim()||!String(b).trim()) return null
  const lat=Number(String(a).trim().replace(',','.')),lng=Number(String(b).trim().replace(',','.'))
  return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?{lat,lng}:null
}
export function changeReport(reports,id,patch){
  return reports.map(r=>r.id===id?{...r,...patch}:r)
}

// Written landmarks are kept as provided; they never generate a fake map point.
export function locationDraft(lat,lng,landmark){
  const position=coordinates(lat,lng)
  const label=landmark.trim()
  if(!position&&label.length<5)return null
  return {position,landmark:label}
}
export function locationKey(place){
  return place?JSON.stringify([place.position?.lat??null,place.position?.lng??null,place.landmark]):''
}
const normalized=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const hasPoint=r=>Number.isFinite(r?.lat)&&Number.isFinite(r?.lng)
function distance(a,b){
  const rad=Math.PI/180
  const dh=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lng-b.lng)*rad/2)**2
  return 12742000*Math.asin(Math.sqrt(Math.min(dh,1)))
}
export function nearbyReport(reports,place){
  if(!place)return null
  const label=normalized(place.landmark)
  return reports.filter(r=>r.status==='Validé'||r.status==='En cours').map(r=>{
    const dist=hasPoint(place.position)&&hasPoint(r)?distance(place.position,r):null
    const sameLandmark=label.length>=12&&label===normalized(r.landmark)
    return {r,rank:dist??(sameLandmark?201:Infinity)}
  }).filter(({rank})=>rank<=201).sort((a,b)=>a.rank-b.rank)[0]?.r??null
}
