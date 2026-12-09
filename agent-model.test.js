import test from 'node:test'
import assert from 'node:assert/strict'
import {demo} from './model.js'
import {agentLocation,agentUpdate,queueResults} from './agent-model.js'
import {assignAgency,startAgencyMission,submitAgencyProof,requestAgencyCorrection} from './operations-model.js'
test('la file filtre par statut, repère et priorité',()=>{
  const items=[...demo,{id:'SC-4',landmark:'Ruashi, près du marché',status:'Validé',priority:'Urgente',date:'2026-12-07'}]
  assert.deepEqual(queueResults(items,'active',{query:'pres du marche'}).map(r=>r.id),['SC-4','SC-DEMO1'])
  assert.deepEqual(queueResults(items,'waiting').map(r=>r.id),['SC-DEMO2'])
  assert.equal(queueResults(items,'closed',{priority:'Urgente'}).length,0)
})
test('validation, intervention et clôture exigent des contrôles et historisent',()=>{
  const f={category:'À qualifier',priority:'Urgente',note:'',afterPhoto:'data:image/jpeg;base64,AA=='}
  const r={...demo[1],category:'À qualifier'}
  assert.match(agentUpdate(r,f,'move','Validé').error,/catégorie/)
  const v=agentUpdate(r,{...f,category:'Plastiques'},'move','Validé').patch
  assert.equal(v.status,'Validé')
  assert.equal(v.priority,'Urgente')
  const validated={...r,...v}
  assert.match(agentUpdate(validated,{...f,category:'Plastiques'},'move','En cours').error,/agence/)
  const assigned={...validated,...assignAgency(validated,'ruashi').patch}
  const i=agentUpdate(assigned,{...f,category:'Plastiques'},'move','En cours').patch
  const active={...assigned,...i}
  const started={...active,...startAgencyMission(active).patch}
  const submitted={...started,...submitAgencyProof(started,{afterPhoto:f.afterPhoto,note:'Sacs retirés.'}).patch}
  assert.match(agentUpdate(submitted,{...f,category:'Plastiques',note:''},'move','Résolu').error,/note/)
  const done=agentUpdate(submitted,{...f,category:'Plastiques',note:'Sacs enlevés.'},'move','Résolu').patch
  assert.equal(done.status,'Résolu')
  assert.equal(done.agencyStatus,'Terminée')
  assert.equal(done.agentEvents.length,3)
  assert.equal(done.agentEvents[0].note,'Sacs enlevés.')
})
test('on ne saute pas les étapes et on n’enregistre pas de faux événement',()=>{
  const r=demo[1],f={category:r.category,priority:'Normale',note:''}
  assert.match(agentUpdate(r,f,'move','Résolu').error,/transition/)
  assert.match(agentUpdate(r,f,'save').error,/Aucune/)
  assert.match(agentUpdate(r,f,'move','Rejeté').error,/motif/)
})

test('un repère écrit exige un point avant validation ; une clôture exige une preuve distincte',()=>{
  const written={id:'local',status:'En attente',category:'Plastiques',landmark:'Près du marché',lat:null,lng:null,photo:'data:image/jpeg;base64,AA=='}
  const f={category:'Plastiques',priority:'Normale',note:'Intervention achevée.'}
  assert.match(agentUpdate(written,f,'move','Validé').error,/carte/)
  assert.match(agentLocation(written,{lat:90.01,lng:27}).error,/valides/)
  const located={...written,...agentLocation(written,{lat:-11.65,lng:27.48}).patch}
  assert.equal(agentUpdate(located,f,'move','Validé').patch.status,'Validé')
  const active={...located,status:'En cours',agencyId:'ruashi',agencyStatus:'À contrôler'}
  assert.match(agentUpdate(active,f,'move','Résolu').error,/photo/)
  assert.match(agentUpdate({...active,agencyAfterPhoto:written.photo},f,'move','Résolu').error,/différente/)
  const afterPhoto='data:image/jpeg;base64,AAE='
  const done=agentUpdate({...active,agencyAfterPhoto:afterPhoto},f,'move','Résolu').patch
  assert.equal(done.afterPhoto,afterPhoto)
  assert.equal(done.status,'Résolu')
  assert.equal(active.status,'En cours')
})

test('une agence ne voit qu’une mission attribuée et une correction retourne au terrain',()=>{
  const base={...demo[0],agencyStatus:'À traiter'}
  assert.match(startAgencyMission({...base,agencyId:null}).error,/ne peut pas/)
  const started={...base,...startAgencyMission(base).patch}
  assert.match(submitAgencyProof(started,{afterPhoto:'',note:'Collecte faite'}).error,/photo/)
  const submitted={...started,...submitAgencyProof(started,{afterPhoto:'data:image/jpeg;base64,AAE=',note:'Collecte faite'}).patch}
  assert.equal(submitted.agencyStatus,'À contrôler')
  assert.match(requestAgencyCorrection(submitted,'non').error,/corriger/)
  const correction=requestAgencyCorrection(submitted,'Reprendre la photo au même endroit.').patch
  assert.equal(correction.agencyStatus,'À corriger')
  assert.equal(correction.agencyEvents[0].title,'Correction demandée')
})
