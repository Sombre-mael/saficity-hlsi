import {hasPoint,photoBlob} from './report-evidence.js'
const statuses={pending:'En attente',validated:'Validé',in_progress:'En cours',resolved:'Résolu',rejected:'Rejeté'}
const categories={'À qualifier':null,'Plastiques':'plastic_waste','Déchets ménagers':'household_waste','Gravats':'construction_waste','Autres':'other'}
const labelsByCategory=Object.fromEntries(Object.entries(categories).filter(([,v])=>v).map(([k,v])=>[v,k]))
const coordinate=(value,limit)=>{const number=typeof value==='number'?value:typeof value==='string'&&value.trim()?Number(value):NaN;return Number.isFinite(number)&&Math.abs(number)<=limit?number:null}
export const isUuid=value=>/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(String(value))
export const isPublicStatus=status=>['validated','in_progress','resolved'].includes(status)
export class ApiError extends Error{
  constructor(message,status=0){super(message);this.status=status}
}
export function apiOrigin(value){
  if(!value?.trim())return ''
  try{
    const u=new URL(value.trim())
    const local=['localhost','127.0.0.1','[::1]'].includes(u.hostname)
    if((u.protocol!=='https:'&&!(u.protocol==='http:'&&local))||u.username||u.password||u.hash||u.search||u.pathname!=='/')return ''
    return u.origin
  }catch{return ''}
}
const messages={
  401:'Connexion refusée ou expirée. Connecte-toi de nouveau.',
  403:'Ce compte n’est pas autorisé à effectuer cette action.',
  404:'Ce dossier ou cette route n’est pas disponible.',
  409:'Le dossier a changé ou la vérification n’a pas abouti. Actualise la file avant de réessayer.',
  413:'L’image est trop lourde pour le serveur.',
  422:'Le serveur ne valide pas les informations envoyées. Vérifie les champs ou le contrat de l’API.',
  429:'Trop de demandes. Attends un instant avant de réessayer.',
  503:'Le service SafiCity est temporairement indisponible. Réessaie plus tard.'
}
function imageUrl(value,origin){
  if(typeof value!=='string'||!value)return ''
  try{const u=new URL(value,origin);return (u.protocol==='https:'||(u.protocol==='http:'&&u.origin===origin&&origin.startsWith('http://')))&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function row(input,origin,audience){
  const r=input?.report??input
  if(!r||!isUuid(r.id)||!Object.hasOwn(statuses,r.status))throw new ApiError('Le serveur a renvoyé un dossier dans un format inattendu.')
  const created=typeof r.created_at==='string'?r.created_at:''
  const base={id:r.id,status:statuses[r.status],createdAt:created,date:created.slice(0,10)}
  if(audience==='receipt'||(audience==='public'&&!isPublicStatus(r.status)))return {...base,description:'',landmark:'',photo:'',lat:null,lng:null,category:'À qualifier'}
  return {...base,
    lat:coordinate(r.latitude,90),lng:coordinate(r.longitude,180),
    description:typeof r.description==='string'?r.description:'',landmark:typeof r.landmark==='string'?r.landmark:'',
    category:labelsByCategory[r.category]??(typeof r.category==='string'&&Object.hasOwn(categories,r.category)?r.category:'À qualifier'),
    photo:imageUrl(r.image_url||r.photo_url,origin),afterPhoto:r.status==='resolved'?imageUrl(r.after_image_url,origin):''}
}
function rows(payload){
  const list=Array.isArray(payload)?payload:payload?.items??payload?.reports
  if(!Array.isArray(list))throw new ApiError('La liste renvoyée par le serveur est illisible.')
  return list
}
export function createApi(base,{serverManagedResolve=false,evidenceV3=false,fetcher=globalThis.fetch}={}){
  const origin=apiOrigin(base)
  async function request(route,{method='GET',body,token='',signal}={}){
    if(!origin)throw new ApiError('L’adresse de l’API SafiCity n’est pas encore configurée.')
    const headers={Accept:'application/json'}
    if(token)headers.Authorization='Bearer '+token
    if(body&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
    const timeout=AbortSignal.timeout(16000),responseSignal=signal?AbortSignal.any([signal,timeout]):timeout
    let response
    try{response=await fetcher(origin+route,{method,body,headers,signal:responseSignal,credentials:'omit',cache:'no-store',redirect:'error'})}
    catch{throw new ApiError(timeout.aborted?'Le serveur tarde à répondre. Aucun résultat n’a été confirmé.':'Impossible de joindre le serveur SafiCity. Vérifie la connexion et réessaie.')}
    if(!response.ok)throw new ApiError(messages[response.status]??'Le serveur n’a pas confirmé l’opération.',response.status)
    if(response.status===204)return null
    if(!response.headers.get('content-type')?.includes('application/json'))throw new ApiError('Le serveur n’a pas renvoyé de réponse JSON.')
    try{return await response.json()}catch{throw new ApiError('La réponse du serveur est illisible.')}
  }
  const path=id=>{if(!isUuid(id))throw new ApiError('Référence de signalement invalide.',400);return '/api/reports/'+encodeURIComponent(id)}
  const adminPath=id=>path(id).replace('/api/reports/','/api/admin/reports/')
  return {
    configured:Boolean(origin),evidenceV3:evidenceV3===true,serverManagedResolve:serverManagedResolve===true&&evidenceV3===true,
    async publish(input){
      if(!Number.isFinite(input.lat)||!Number.isFinite(input.lng)||Math.abs(input.lat)>90||Math.abs(input.lng)>180)throw new ApiError('Confirme des coordonnées valides avant d’envoyer ce dépôt.')
      const image=photoBlob(input.photo)
      const data=new FormData()
      data.set('photo',image,'depot.jpg');data.set('description',input.description.trim());data.set('latitude',String(input.lat));data.set('longitude',String(input.lng));if(evidenceV3&&input.landmark?.trim())data.set('landmark',input.landmark.trim())
      const r=row(await request('/api/reports',{method:'POST',body:data}),origin,'receipt')
      if(r.status!=='En attente')throw new ApiError('Le serveur n’a pas confirmé la mise en attente du signalement.')
      return r
    },
    async publicReports(signal){return rows(await request('/api/reports',{signal})).filter(r=>isPublicStatus(r?.status)).map(r=>row(r,origin,'public')).filter(hasPoint)},
    async follow(id,signal){return row(await request(path(id),{signal}),origin,'public')},
    async login(username,password){
      const data=await request('/api/admin/login',{method:'POST',body:{login:username,password}})
      if(typeof data?.access_token!=='string'||!data.access_token.trim())throw new ApiError('Le serveur n’a pas ouvert de session agent.')
      return data.access_token
    },
    async agentReports(token,signal){return rows(await request('/api/admin/reports',{token,signal})).map(r=>row(r,origin,'agent'))},
    async agentStats(token,signal){
      const data=await request('/api/admin/stats',{token,signal}), counts=data?.by_status??data
      if(!counts||typeof counts!=='object')throw new ApiError('Compteurs du serveur indisponibles.')
      const map=Object.fromEntries(Object.entries(counts).filter(([k,v])=>Object.hasOwn(statuses,k)&&Number.isSafeInteger(v)&&v>=0).map(([k,v])=>[statuses[k],v]))
      return {byStatus:map,total:Number.isSafeInteger(data.total)&&data.total>=0?data.total:null}
    },
    async moderate(token,id,status,category){
      const target=Object.keys(statuses).find(k=>statuses[k]===status)
      if(!['validated','in_progress','rejected'].includes(target))throw new ApiError('Cette décision ne peut pas modifier le statut directement.')
      const body={status:target};if(Object.hasOwn(categories,category)&&categories[category])body.category=categories[category]
      await request(adminPath(id)+'/status',{method:'PATCH',body,token})
    },
    async updateLocation(token,id,point){
      if(!evidenceV3)throw new ApiError('La correction du point n’est pas activée sur le serveur.')
      if(!hasPoint(point))throw new ApiError('Le point ne contient pas de coordonnées valides.')
      await request(adminPath(id)+'/location',{method:'PATCH',token,body:{latitude:point.lat,longitude:point.lng}})
    },
    async resolve(token,id,afterPhoto){
      if(!serverManagedResolve||!evidenceV3)throw new ApiError('La preuve et la procédure Halisi ne sont pas configurées. Le dépôt reste en cours.')
      const body=new FormData();body.set('after_photo',photoBlob(afterPhoto),'apres-intervention.jpg')
      const result=row(await request(adminPath(id)+'/resolve',{method:'POST',token,body}),origin,'agent')
      if(result.id!==id||result.status!=='Résolu'||!result.afterPhoto)throw new ApiError('Le serveur n’a pas confirmé la clôture avec sa photo. Actualise le dossier avant de réessayer.')
      return result
    }
  }
}
