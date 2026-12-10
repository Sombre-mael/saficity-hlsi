import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize} from './api.js'

const id='123e4567-e89b-12d3-a456-426614174000'
const pending={id,status:'pending',description:'Dépôt près du domicile',landmark:'Portail rouge',latitude:-11.66,longitude:27.48,image_url:'https://example.org/private.jpg'}

test('le suivi public masque les preuves avant validation',()=>{
  const report=normalize(pending)
  assert.equal(report.id,id)
  assert.equal(report.status,'En attente')
  assert.equal(report.description,'')
  assert.equal(report.landmark,'')
  assert.equal(report.latitude,null)
  assert.equal(report.photo,'')
})

test('le reçu masque les preuves même si le serveur les renvoie',()=>{
  const report=normalize({...pending,status:'validated'},'receipt')
  assert.equal(report.description,'')
  assert.equal(report.longitude,null)
})

test('la file agent conserve les détails utiles à la vérification',()=>{
  const report=normalize(pending,'agent')
  assert.equal(report.description,pending.description)
  assert.equal(report.latitude,pending.latitude)
})

test('les coordonnées Decimal du backend deviennent des nombres',()=>{
  const report=normalize({...pending,status:'validated',latitude:'-11.66',longitude:'27.48'})
  assert.equal(report.latitude,-11.66)
  assert.equal(report.longitude,27.48)
})
