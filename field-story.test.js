import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fieldFrame,scrollChapter} from './field-story.js'
test('la scène suit les vrais chapitres, même quand leurs hauteurs diffèrent',()=>{
  const marks=[0,140,400,550]
  assert.equal(scrollChapter(70,marks),.5)
  assert.equal(scrollChapter(270,marks),1.5)
  assert.equal(scrollChapter(550,marks),3)
  assert.equal(scrollChapter(-20,marks),0)
  assert.equal(scrollChapter(900,marks),3)
})
test('la photo devient un point puis un dossier, avant le retour sur la rue nettoyée',()=>{
  assert.deepEqual([0,1,2,3].map(x=>fieldFrame(x).chapter),[0,1,2,3])
  assert.equal(fieldFrame(0).capture,0)
  assert.equal(fieldFrame(1).pin,1)
  assert.equal(fieldFrame(1).ticket,0)
  assert.equal(fieldFrame(2).ticket,1)
  assert.equal(fieldFrame(2).wipe,0)
  assert.equal(fieldFrame(3).wipe,1)
  assert.ok(fieldFrame(2.5).wipe>0&&fieldFrame(2.5).wipe<1)
})
