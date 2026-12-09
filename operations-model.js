import {hasPoint,photoData} from './report-evidence.js'

export const demoAgencies=[
  {id:'ruashi',name:'Agence Ruashi'},
  {id:'kenya',name:'Agence Kenya'}
]

export const agencyName=id=>demoAgencies.find(agency=>agency.id===id)?.name??'Agence inconnue'

const event=(title,note,at)=>({title,note,at})
const history=(report,item)=>[item,...(report.agencyEvents??[])]

export function assignAgency(report,agencyId,at=new Date().toISOString()){
  if(report.status!=='Validé')return {error:'Valide le dépôt avant de l’affecter à une agence.'}
  if(!hasPoint(report))return {error:'Confirme le point du dépôt avant l’affectation.'}
  if(report.agencyId)return {error:'Ce dossier est déjà affecté à une agence.'}
  if(!demoAgencies.some(agency=>agency.id===agencyId))return {error:'Choisis une agence disponible.'}
  return {patch:{agencyId,agencyStatus:'À traiter',agencyAssignedAt:at,agencyEvents:history(report,event('Mission attribuée',agencyName(agencyId),at))}}
}

export function startAgencyMission(report,at=new Date().toISOString()){
  if(!report.agencyId||report.status!=='En cours'||report.agencyStatus!=='À traiter')return {error:'Cette mission ne peut pas démarrer.'}
  return {patch:{agencyStatus:'En intervention',agencyEvents:history(report,event('Collecte démarrée','L’agence intervient sur le terrain.',at))}}
}

export function submitAgencyProof(report,{afterPhoto,note},at=new Date().toISOString()){
  if(!report.agencyId||report.status!=='En cours'||!['En intervention','À corriger'].includes(report.agencyStatus))return {error:'Cette mission ne peut pas recevoir de preuve.'}
  if(!photoData(afterPhoto)||afterPhoto===report.photo)return {error:'Ajoute une photo après collecte différente de la photo de départ.'}
  const clean=String(note??'').trim().slice(0,500)
  if(clean.length<5)return {error:'Décris brièvement la collecte avant de transmettre la preuve.'}
  return {patch:{agencyStatus:'À contrôler',agencyAfterPhoto:afterPhoto,agencyNote:clean,agencySubmittedAt:at,agencyEvents:history(report,event('Preuve transmise',clean,at))}}
}

export function requestAgencyCorrection(report,note,at=new Date().toISOString()){
  if(report.agencyStatus!=='À contrôler'||report.status!=='En cours')return {error:'Aucune preuve de collecte ne peut être corrigée ici.'}
  const clean=String(note??'').trim().slice(0,500)
  if(clean.length<5)return {error:'Indique ce que l’agence doit corriger.'}
  return {patch:{agencyStatus:'À corriger',agencyReviewNote:clean,agencyEvents:history(report,event('Correction demandée',clean,at))}}
}
