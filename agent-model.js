import {categories} from './model.js'
import {hasPoint,photoData} from './report-evidence.js'
export const priorities=['Normale','Prioritaire','Urgente']
export const queueTabs=[
  {id:'waiting',label:'À vérifier',icon:'inbox',statuses:['En attente']},
  {id:'active',label:'À intervenir',icon:'truck',statuses:['Validé','En cours']},
  {id:'closed',label:'Clôturés',icon:'archive',statuses:['Résolu','Rejeté']},
  {id:'all',label:'Tous',icon:'list',statuses:[]}
]
export const decisions={
  'En attente':[{to:'Validé',label:'Valider le dépôt'},{to:'Rejeté',label:'Rejeter le signalement',note:true}],
  'Validé':[{to:'En cours',label:'Démarrer l’intervention'},{to:'Rejeté',label:'Rejeter le signalement',note:true}],
  'En cours':[{to:'Résolu',label:'Clôturer en démo',note:true}],
  'Résolu':[],'Rejeté':[]
}
const normalize=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
export function queueResults(reports,tab,{query='',priority='Toutes',order='priorite'}={}){
  const group=queueTabs.find(t=>t.id===tab)?.statuses??[]
  const lookup=normalize(query)
  return reports.filter(r=>(!group.length||group.includes(r.status))&&(priority==='Toutes'||(r.priority||'Normale')===priority)&&(!lookup||normalize([r.id,r.landmark,r.description,r.category].join(' ')).includes(lookup))).sort((a,b)=>{
    const rank=priorities.indexOf(b.priority||'Normale')-priorities.indexOf(a.priority||'Normale')
    const d1=String(a.createdAt??a.date??''),d2=String(b.createdAt??b.date??'')
    return (order==='priorite'?rank:0)||(order==='ancien'?d1.localeCompare(d2):d2.localeCompare(d1))
  })
}
export function agentLocation(report,position,iso=new Date().toISOString()){
  if(!hasPoint(position))return {error:'Indique une latitude et une longitude valides.'}
  if(['Résolu','Rejeté'].includes(report.status))return {error:'Un dossier clôturé ne peut plus être déplacé.'}
  return {patch:{lat:position.lat,lng:position.lng,agentEvents:[{title:'Point sur la carte confirmé',note:'',qualification:position.lat.toFixed(5)+' · '+position.lng.toFixed(5),at:iso},...(report.agentEvents??[])]}}
}
export function agentUpdate(report,form,kind,to,iso=new Date().toISOString()){
  const note=String(form.note??'').trim().slice(0,500),category=form.category,priority=form.priority
  if(!categories.includes(category)||!priorities.includes(priority))return {error:'Sélectionne une catégorie et une priorité valides.'}
  const categoryChanged=category!==report.category,priorityChanged=priority!==(report.priority||'Normale')
  const qualification=[categoryChanged?'Catégorie : '+category:'',priorityChanged?'Priorité : '+priority:''].filter(Boolean).join(' · ')
  let title=qualification?'Qualification mise à jour':'Note d’intervention'
  if(kind==='move'){
    const d=decisions[report.status]?.find(x=>x.to===to)
    if(!d)return {error:'Cette transition n’est pas disponible.'}
    if(to==='Validé'&&!hasPoint(report))return {error:'Place le dépôt sur la carte avant de le valider.'}
    if(to==='En cours'&&!report.agencyId)return {error:'Affecte une agence avant de démarrer l’intervention.'}
    if(to==='Résolu'&&report.agencyStatus!=='À contrôler')return {error:'Attends la preuve de collecte de l’agence avant de clôturer.'}
    if(to==='Résolu'&&(!photoData(report.agencyAfterPhoto)||report.agencyAfterPhoto===report.photo))return {error:'La preuve de collecte doit contenir une photo différente de la photo de départ.'}
    if(d.note&&note.length<5)return {error:to==='Résolu'?'Ajoute une courte note décrivant l’intervention avant de clôturer.':'Ajoute le motif avant de rejeter ce signalement.'}
    if(to==='Validé'&&category==='À qualifier')return {error:'Choisis une catégorie avant de valider le dépôt.'}
    title=report.status+' → '+to
  }else if(kind!=='save'||(!qualification&&!note))return {error:'Aucune modification ni note à enregistrer.'}
  return {patch:{...(kind==='move'&&to==='Résolu'?{afterPhoto:report.agencyAfterPhoto,agencyStatus:'Terminée'}:{}),category,priority,status:kind==='move'?to:report.status,agentEvents:[{title,note,qualification,at:iso},...(report.agentEvents??[])]}}
}
