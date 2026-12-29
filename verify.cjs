// Run with node verify.cjs. Tests logic without contacting analytics.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const nodes={},memory={},getElementById=id=>nodes[id]??={setAttribute(){}}
let now=0
const env={assert,Date:{now:()=>now},expire:()=>now+=7200001,
 document:{getElementById,addEventListener(){}},window:{scrollTo(){}},
 localStorage:{getItem:k=>memory[k],setItem:(k,v)=>memory[k]=v},
 performance,location:{protocol:'file:'},setInterval(){},confirm:()=>true}
const src=['cases.js','missions.js','lab.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
vm.runInNewContext(src+`
assert.equal(bank.length,60)
assert.equal(new Set(bank.map(m=>m.title)).size,60)
for(const [d,size] of [0,11,8,13,10,9,4,5].entries()){
 if(!d)continue
 assert.equal(subset(d).length,size)
 play(d)
 for(let j=0;j<size;j++){
  move(j)
  const m=current()
  assert.equal(m.a.length,4)
  assert.ok(m.key>=0&&m.key<4)
  assert.ok(m.s.includes('*'))
  for(let k=0;k<4;k++){
   matchOutcome(k)
   selectChoice(k);commit()
   assert.ok(app.innerHTML.includes(m.a[k][1]))
   assert.equal(app.innerHTML.includes('Correct ·'),k===m.key)
   step(k,0);assert.ok($('path'+k).innerHTML.includes('span'))
   retry()
  }
 }
}
openExam()
assert.equal(new Set(list).size,60)
flag()
for(let j=0;j<60;j++){
 assert.ok(!app.innerHTML.includes('BEST FIT'))
 assert.ok(!app.innerHTML.includes('Match an outcome'))
 selectChoice(current().key);commit()
 if(j===15){home();openExam();assert.equal(pos,16)}
}
assert.equal(score(ids,test),60)
assert.ok(test.finished)
move(0);assert.ok(app.innerHTML.includes('BEST FIT'))
newExam();expire();tick()
assert.ok(test.finished)
assert.equal(count(ids,test),0)
`,env)
console.log('Passed 240 answer paths, distribution, exam, resume and timeout')
