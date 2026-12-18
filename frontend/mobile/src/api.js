const raw=process.env.EXPO_PUBLIC_SAFICITY_API_URL?.trim()||'https://saficity-backend.vercel.app'
export const apiBase=/^https:\/\/[^/?#]+\/?$/.test(raw)?raw.replace(/\/$/,''):''
const status={pending:'En attente',validated:'Validé',in_progress:'En cours',resolved:'Résolu',rejected:'Rejeté'}
const category={plastic_waste:'Plastiques',household_waste:'Déchets ménagers',construction_waste:'Gravats',other:'Autres'}
const reverse={Plastiques:'plastic_waste','Déchets ménagers':'household_waste',Gravats:'construction_waste',Autres:'other'}
const uuid=id=>/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(String(id))
const coordinate=(value,limit)=>{const number=typeof value==='number'?value:typeof value==='string'&&value.trim()?Number(value):NaN;return Number.isFinite(number)&&Math.abs(number)<=limit?number:null}
const image=value=>{try{return value?new URL(value,apiBase).href:''}catch{return ''}}
export function normalize(input,audience='public'){
  const r=input?.report??input
  if(!r||!uuid(r.id)||!status[r.status])throw Error('Réponse du serveur invalide.')
  const base={id:r.id,status:status[r.status],createdAt:r.created_at??''}
  if(audience==='receipt'||(audience==='public'&&!['validated','in_progress','resolved'].includes(r.status)))return {...base,description:'',landmark:'',category:'À qualifier',latitude:null,longitude:null,photo:'',afterPhoto:''}
  return {...base,description:r.description??'',landmark:r.landmark??'',category:category[r.category]??'À qualifier',latitude:coordinate(r.latitude,90),longitude:coordinate(r.longitude,180),photo:image(r.image_url??r.photo_url),afterPhoto:r.status==='resolved'?image(r.after_image_url):''}
}
async function request(path,{method='GET',token,body}={}){
  if(!apiBase)throw Error('Configure EXPO_PUBLIC_SAFICITY_API_URL pour utiliser le serveur.')
  const headers={Accept:'application/json'};if(token)headers.Authorization=`Bearer ${token}`;if(body&&!(body instanceof FormData))headers['Content-Type']='application/json'
  let response
  try{response=await fetch(apiBase+path,{method,headers,body:body instanceof FormData?body:body?JSON.stringify(body):undefined})}
  catch{throw Error('Impossible de joindre le serveur SafiCity. Vérifie ta connexion.')}
  if(!response.ok)throw Error(({401:'Session expirée.',403:'Action non autorisée.',404:'Dossier introuvable.',409:'Le dossier a changé. Actualise-le.',413:'La photo dépasse la limite du serveur.',422:'Données refusées par le serveur.',503:'Le service SafiCity est temporairement indisponible.'})[response.status]??`Erreur serveur (${response.status}).`)
  if(response.status===204)return null
  return response.json()
}
export async function publish({photo,description,latitude,longitude}){
  if(!photo?.uri||!Number.isFinite(latitude)||!Number.isFinite(longitude))throw Error('Photo et point GPS nécessaires.')
  const body=new FormData();body.append('photo',{uri:photo.uri,type:photo.type||'image/jpeg',name:photo.name||'depot.jpg'});body.append('description',description.trim());body.append('latitude',String(latitude));body.append('longitude',String(longitude))
  const receipt=normalize(await request('/api/reports',{method:'POST',body}),'receipt')
  if(receipt.status!=='En attente')throw Error('Le serveur n’a pas confirmé la mise en attente du signalement.')
  return receipt
}
export async function publicReports(){const result=await request('/api/reports');return (Array.isArray(result)?result:result.items??result.reports??[]).filter(r=>['validated','in_progress','resolved'].includes(r.status)).map(normalize)}
export async function follow(id){if(!uuid(id))throw Error('Référence invalide.');return normalize(await request('/api/reports/'+encodeURIComponent(id)))}
export async function login(username,password){const result=await request('/api/admin/login',{method:'POST',body:{login:username,password}});if(!result?.access_token)throw Error('Connexion non confirmée.');return result.access_token}
export async function agentReports(token){const result=await request('/api/admin/reports',{token});return (Array.isArray(result)?result:result.items??result.reports??[]).map(r=>normalize(r,'agent'))}
export async function moderate(token,report,to,selectedCategory){const body={status:to,category:reverse[selectedCategory]};await request(`/api/admin/reports/${encodeURIComponent(report.id)}/status`,{method:'PATCH',token,body})}
