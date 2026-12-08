import {test} from 'node:test'
import assert from 'node:assert/strict'
import {framedCrop} from './signature-capture.js'
const img={width:1050,height:700}
test('le cadrage respecte le recadrage cover du téléphone',()=>{
  assert.deepEqual(framedCrop({left:130,top:180,width:120,height:70},{left:0,top:0,width:350,height:350,layoutWidth:350,layoutHeight:350},img),[473.5,360,240,140])
})
test('le cadrage respecte le zoom et la position du plan',()=>{
  assert.deepEqual(framedCrop({left:200,top:100,width:90,height:60},{left:50,top:20,width:630,height:420,layoutWidth:420,layoutHeight:280},img),[250,133.33,150,100])
  assert.equal(framedCrop(null,null,img),null)
})
