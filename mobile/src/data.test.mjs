import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,transition,publicStatus} from './data.js'

test('le dossier passe de la validation à la preuve et à la clôture',()=>{
  let report={...seed[1]}
  const apply=(action,input)=>{const result=transition(report,action,input);assert.ok(result.patch,result.error);report={...report,...result.patch}}
  apply('validate',{category:'Plastiques'})
  assert.equal(publicStatus(report.status),true)
  apply('assign',{agencyId:'ruashi'})
  apply('intervene')
  apply('agency-start')
  apply('agency-proof',{photo:'data:image/jpeg;base64,AAE=',note:'Bouteilles retirées.'})
  apply('resolve')
  assert.equal(report.status,'Résolu')
  assert.equal(report.agencyStatus,'Terminée')
  assert.equal(report.afterPhoto,report.agencyAfterPhoto)
})

test('la clôture attend la preuve et le retour de l’agent est explicite',()=>{
  const report={...seed[0]}
  assert.match(transition(report,'resolve').error,/disponible/)
  assert.match(transition(report,'agency-proof',{photo:'x',note:'non'}).error,/Décris/)
  const submitted={...report,...transition(report,'agency-proof',{photo:'x',note:'Collecte faite.'}).patch}
  assert.match(transition(submitted,'correction',{note:'non'}).error,/Précise/)
  assert.equal(transition(submitted,'correction',{note:'Reprendre la photo.'}).patch.agencyStatus,'À corriger')
})
