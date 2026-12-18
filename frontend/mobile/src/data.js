export const center={latitude:-11.6642,longitude:27.4826,latitudeDelta:.035,longitudeDelta:.035}
export const agencies=[{id:'ruashi',name:'Agence Ruashi'},{id:'kenya',name:'Agence Kenya'}]
export const categories=['Plastiques','Déchets ménagers','Gravats','Autres']
export const seed=[
  {id:'SC-DEMO1',description:'Déchets ménagers au bord de la voie.',landmark:'Ruashi, près du marché',category:'Déchets ménagers',status:'En cours',latitude:-11.658,longitude:27.485,agencyId:'ruashi',agencyStatus:'En intervention',sample:true,createdAt:'2026-12-07'},
  {id:'SC-DEMO2',description:'Dépôt de bouteilles et sachets.',landmark:'Ruashi, rue du marché',category:'Plastiques',status:'En attente',latitude:-11.668,longitude:27.475,sample:true,createdAt:'2026-12-07'},
  {id:'SC-DEMO3',description:'Sacs et bouteilles retirés le long du mur.',landmark:'Ruashi, près du marché',category:'Déchets ménagers',status:'Résolu',latitude:-11.668,longitude:27.496,agencyId:'ruashi',agencyStatus:'Terminée',sample:true,createdAt:'2026-12-07'}
]
export const publicStatus=status=>['Validé','En cours','Résolu'].includes(status)
export const validPoint=r=>Number.isFinite(r?.latitude)&&Number.isFinite(r?.longitude)&&Math.abs(r.latitude)<=90&&Math.abs(r.longitude)<=180
export const agencyName=id=>agencies.find(a=>a.id===id)?.name??'Agence inconnue'
export function transition(report,action,{category,note,agencyId,photo}={}){
  if(action==='validate'&&report.status==='En attente'){
    if(!validPoint(report))return {error:'Ajoute un point sur la carte avant de valider.'}
    if(!categories.includes(category))return {error:'Choisis une catégorie.'}
    return {patch:{status:'Validé',category}}
  }
  if(action==='reject'&&report.status==='En attente'){
    if(String(note??'').trim().length<5)return {error:'Indique le motif du rejet.'}
    return {patch:{status:'Rejeté',reviewNote:note.trim()}}
  }
  if(action==='assign'&&report.status==='Validé'&&!report.agencyId){
    if(!agencies.some(a=>a.id===agencyId))return {error:'Choisis une agence.'}
    return {patch:{agencyId,agencyStatus:'À traiter'}}
  }
  if(action==='intervene'&&report.status==='Validé'&&report.agencyId)return {patch:{status:'En cours'}}
  if(action==='agency-start'&&report.status==='En cours'&&report.agencyStatus==='À traiter')return {patch:{agencyStatus:'En intervention'}}
  if(action==='agency-proof'&&report.status==='En cours'&&['En intervention','À corriger'].includes(report.agencyStatus)){
    if(!photo)return {error:'Ajoute la photo après collecte.'}
    if(String(note??'').trim().length<5)return {error:'Décris la collecte en quelques mots.'}
    return {patch:{agencyStatus:'À contrôler',agencyAfterPhoto:photo,agencyNote:note.trim()}}
  }
  if(action==='correction'&&report.agencyStatus==='À contrôler'){
    if(String(note??'').trim().length<5)return {error:'Précise ce que l’agence doit corriger.'}
    return {patch:{agencyStatus:'À corriger',agencyReviewNote:note.trim()}}
  }
  if(action==='resolve'&&report.status==='En cours'&&report.agencyStatus==='À contrôler'&&report.agencyAfterPhoto)return {patch:{status:'Résolu',agencyStatus:'Terminée',afterPhoto:report.agencyAfterPhoto}}
  return {error:'Cette action n’est pas disponible pour ce dossier.'}
}
