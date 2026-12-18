import test from 'node:test'
import assert from 'node:assert/strict'
import {apiOrigin,createApi} from './api.js'
const id='3e81d603-560a-4ac1-9893-e5fb1cbc21fb'
const second='7f36db78-f86f-4347-8009-75ef4db69e90'
const origin='https://saficity-test.example'
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}})
const sample={id,status:'pending',latitude:-11.664,longitude:27.482,description:'Sacs au pied du mur',image_url:'https://storage.example/depot.jpg',created_at:'2026-12-08T12:00:00Z'}
const photo='data:image/jpeg;base64,AA=='

test('le contrat relie deux clients distincts et masque les dépôts non approuvés',async()=>{
  let report=null
  const fetcher=async(url,req)=>{
    const path=new URL(url).pathname
    if(path==='/api/reports'&&req.method==='POST'){
      assert.ok(req.body instanceof FormData);assert.equal(req.body.get('photo').name,'depot.jpg');assert.equal(req.body.get('latitude'),'-11.664')
      assert.equal(req.headers.Authorization,undefined);assert.equal(req.credentials,'omit')
      report={...sample};return json({id,status:'pending',created_at:sample.created_at},201)
    }
    if(path==='/api/admin/login'){assert.deepEqual(JSON.parse(req.body),{login:'agent_test',password:'test-only-password'});return json({access_token:'token-fictif'})}
    if(path.startsWith('/api/admin/')&&req.headers.Authorization!=='Bearer token-fictif')return json({},401)
    if(path==='/api/admin/reports')return json([report])
    if(path==='/api/admin/stats')return json({total:1,by_status:{[report.status]:1}})
    if(path.endsWith('/status')){report={...report,...JSON.parse(req.body)};return new Response(null,{status:204})}
    if(path.endsWith('/location')){assert.deepEqual(JSON.parse(req.body),{latitude:-11.66,longitude:27.48});report={...report,...JSON.parse(req.body)};return new Response(null,{status:204})}
    if(path.endsWith('/resolve')){assert.ok(req.body instanceof FormData);assert.equal(req.body.get('after_photo').name,'apres-intervention.jpg');report={...report,status:'resolved',after_image_url:'https://storage.example/apres.jpg'};return json(report)}
    if(path==='/api/reports')return json([report])
    if(path==='/api/reports/'+id)return json(report)
    return json({},404)
  }
  const publicApi=createApi(origin,{fetcher}),admin=createApi(origin,{fetcher,serverManagedResolve:true,evidenceV3:true})
  const receipt=await publicApi.publish({lat:sample.latitude,lng:sample.longitude,photo,description:sample.description})
  assert.equal(receipt.id,id);assert.equal(receipt.photo,'')
  assert.deepEqual(await publicApi.publicReports(),[])
  const pending=await publicApi.follow(id)
  assert.equal(pending.photo,'');assert.equal(pending.description,'');assert.equal(pending.lat,null)
  await assert.rejects(admin.agentReports(''),{status:401})
  const token=await admin.login('agent_test','test-only-password')
  assert.equal((await admin.agentReports(token))[0].photo,sample.image_url)
  assert.equal((await admin.agentStats(token)).byStatus['En attente'],1)
  await admin.updateLocation(token,id,{lat:-11.66,lng:27.48})
  await admin.moderate(token,id,'Validé','Plastiques')
  assert.equal((await publicApi.publicReports())[0].status,'Validé')
  await admin.moderate(token,id,'En cours','Plastiques')
  assert.equal((await publicApi.follow(id)).status,'En cours')
  assert.equal((await admin.resolve(token,id,photo)).status,'Résolu')
  assert.equal((await publicApi.follow(id)).afterPhoto,'https://storage.example/apres.jpg')
  await assert.rejects(publicApi.follow(second),{status:404})
})
test('échecs, endpoint absent et clôture non confirmée ne sont pas des succès',async()=>{
  const noNetwork=()=>{throw Error('ne doit pas appeler le réseau')}
  assert.equal(apiOrigin('https://abc.example/extra'),'')
  assert.equal(apiOrigin('http://localhost:8000'),'http://localhost:8000')
  await assert.rejects(createApi('',{fetcher:noNetwork}).publicReports(),/pas encore configurée/)
  await assert.rejects(createApi(origin,{fetcher:noNetwork}).resolve('fake',id),/reste en cours/)
  const rejected=createApi(origin,{serverManagedResolve:true,evidenceV3:true,fetcher:()=>json({},409)})
  await assert.rejects(rejected.resolve('fake',id,photo),{status:409})
  const unchanged=createApi(origin,{serverManagedResolve:true,evidenceV3:true,fetcher:()=>json({...sample,status:'in_progress'})})
  await assert.rejects(unchanged.resolve('fake',id,photo),/pas confirmé la clôture/)
  await assert.rejects(unchanged.moderate('fake',id,'Résolu','Opération interdite'),/directement/)
  await assert.rejects(createApi(origin,{fetcher:noNetwork}).publish({lat:null,lng:null,photo,description:'test'}),/coordonnées/)
})

test('les coordonnées Decimal du backend deviennent des nombres pour la carte',async()=>{
  const report={...sample,status:'validated',latitude:'-11.664',longitude:'27.482'}
  const api=createApi(origin,{fetcher:()=>json([report])})
  const [item]=await api.publicReports()
  assert.equal(item.lat,-11.664)
  assert.equal(item.lng,27.482)
})

test('aucune photo après ne sort avant clôture ; aucun élément sans point sur la carte',async()=>{
  const premature={...sample,status:'in_progress',after_image_url:'https://storage.example/after.jpg'}
  const publicApi=createApi(origin,{fetcher:(url)=>Promise.resolve(json(url.endsWith('/'+id)?premature:{items:[{...premature,id:second,latitude:null},premature]}))})
  assert.equal((await publicApi.follow(id)).afterPhoto,'')
  assert.equal((await publicApi.publicReports()).length,1)
  const noEvidence=createApi(origin,{serverManagedResolve:true,evidenceV3:true,fetcher:()=>json({...sample,status:'resolved'})})
  await assert.rejects(noEvidence.resolve('fake',id,photo),/pas confirmé la clôture avec sa photo/)
  const noV3=createApi(origin,{serverManagedResolve:true,fetcher:()=>{throw Error('Ne doit pas appeler l’API')}})
  await assert.rejects(noV3.updateLocation('fake',id,{lat:-11.66,lng:27.48}),/pas activée/)
  await assert.rejects(noV3.resolve('fake',id,photo),/reste en cours/)
})
