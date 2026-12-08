import test from 'node:test'
import assert from 'node:assert/strict'
import {coordinates,changeReport,demo} from './model.js'
test('coordonnées valides et décimales françaises',()=>assert.deepEqual(coordinates('-11,6642','27.4826'),{lat:-11.6642,lng:27.4826}))
test('coordonnées invalides ou manquantes',()=>{for(const p of [['','27'],['abc','1'],['91','0'],['0','-181'],['Infinity','7']])assert.equal(coordinates(...p),null)})
test('mise à jour immuable du statut',()=>{const r=changeReport(demo,'SC-DEMO2',{status:'Résolu'});assert.equal(r[1].status,'Résolu');assert.equal(demo[1].status,'En attente');assert.equal(r[0],demo[0])})

import {locationDraft,locationKey,nearbyReport} from './model.js'
test('un repère écrit ne crée pas de coordonnées',()=>{
  assert.deepEqual(locationDraft('','','Ruashi, près du marché'),{position:null,landmark:'Ruashi, près du marché'})
  assert.equal(locationDraft('x','y',''),null)
  assert.notEqual(locationKey(locationDraft('','','Rue du marché')),locationKey(locationDraft('','','Rue du stade')))
})
test('suggestion de doublon non bloquante, active et proche',()=>{
  assert.equal(nearbyReport(demo,locationDraft('-11.6585','27.485',''))?.id,'SC-DEMO1')
  assert.equal(nearbyReport(demo,locationDraft('','','RUASHI - PRES DU MARCHE'))?.id,'SC-DEMO1')
  assert.equal(nearbyReport(demo,locationDraft('-11.668','27.496','')),null)
  assert.equal(nearbyReport(demo,locationDraft('','','Ruashi')),null)
})
