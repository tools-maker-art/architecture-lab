const $=id=>document.getElementById(id)
const read=k=>{try{return localStorage.getItem('lab1'+k)}catch{}}
function save(k,v){try{localStorage.setItem('lab1'+k,v)}catch{}}
const measurement='G-D07X3PS2ET'
const tracking=location.protocol==='https:' && read('ga')!=='no'
if(tracking){
 window.dataLayer=window.dataLayer||[]
 window.gtag=function(){window.dataLayer.push(arguments)}
 window.gtag('js',new Date())
 window.gtag('config',measurement,{allow_google_signals:false,allow_ad_personalization_signals:false})
 const tag=document.createElement('script')
 tag.async=true
 tag.src='https://www.googletagmanager.com/gtag/js?id='+measurement
 document.head.append(tag)
}
function eventLog(name,fields={}){
 if(tracking)window.gtag('event',name,{lab:'architecture_lab',domain_id:name==="lab_complete"&&exam?0:current()?.d||0,mode:exam?"exam":"practice",...fields})
}

const domains=['','Solution Design and Architecture','Models, Prompting and Context Engineering','Integration','Evaluation, Testing and Optimization','Governance, Safety and Risk Management','Stakeholder Communication and Lifecycle Management','Developer Productivity and Operational Enablement']
const weights=[0,18,13,21,17,16,7,8]
const bank=cases.map(([topic,title,story,q,keys,...choices])=>{
 const key=choices.pop()
 let s=story+' '+q
 for(const word of keys.split('|'))s=s.replace(word,'*'+word+'*')
 return {d:1,title,s,key,a:choices.map(([label,path,trace,why])=>[label,why,path.split('|'),trace.split('|')])}
}).concat(missions)
const ids=bank.map((_,n)=>n)
const subset=d=>ids.filter(n=>bank[n].d===d)
const letters='ABCD'
const app=$('app')
const button=(label,action,attrs='')=>'<button onclick="'+action+'" '+attrs+'>'+label+'</button>'
const loadState=(k,fallback)=>{try{return JSON.parse(read(k))??fallback}catch{return fallback}}
const practice=loadState('practice60',{answers:loadState('answers',{}),history:{}})
let test=loadState('mock60',null),exam=false,group=0,pos=0,list=[],state=practice
let startTime=null,spent=0
const current=()=>bank[list[pos]]
const revealed=()=>exam?state.finished:list[pos] in state.answers
const score=(arr,obj)=>arr.filter(n=>obj.answers[n]===bank[n].key).length
const count=(arr,obj)=>arr.filter(n=>n in obj.answers).length
function persist(){save('practice60',JSON.stringify(practice));save('mock60',JSON.stringify(test))}
function pause(){if(startTime!==null)spent+=performance.now()-startTime;startTime=null}
function resume(){if(current()&&!document.hidden&&!revealed()&&startTime===null)startTime=performance.now()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{tick();resume()}})
function navTop(){window.scrollTo(0,0)}
function home(){
 pause();exam=false;list=[];state=practice;navTop()
 app.innerHTML='<section class="hero"><small>FULL MOCK · 60 CASES / 120 MIN</small><h1>Architecture Lab</h1><p>Choose a design under competing constraints. Exam feedback stays hidden until submission. The clock keeps running when you leave.</p>'+
 button(test?(test.finished?'Review exam':'Resume exam'):'Start full exam','openExam()','id="lock"')+
 (test?.finished?' '+button('New attempt','newExam()'):'')+'</section><h2>Practice by domain</h2><p>Explore each path, commit your design and replay the outcome. Practice is untimed and separate from your exam.</p><section id="grid">'+
 domains.slice(1).map((name,k)=>{
 const d=k+1,arr=subset(d),c=count(arr,practice)
 return '<article><small>0'+d+' / '+weights[d]+'% WEIGHT</small><h2>'+name+'</h2><progress value="'+c+'" max="'+arr.length+'"></progress><p>'+c+' / '+arr.length+' tried · '+score(arr,practice)+' correct</p>'+button(c===arr.length?'Review cases':'Play domain','play('+d+')')+'</article>'
 }).join('')+'</section>'
}
function play(d){
 exam=false;group=d;state=practice;list=subset(d)
 move(Math.max(0,list.findIndex(n=>!(n in state.answers))))
}
function newExam(){
 if(confirm('Replace the previous exam result? Practice progress will stay.')){test=null;openExam()}
}
function openExam(){
 if(!test){
 const order=ids.slice()
 for(let j=order.length-1;j>0;j--){
 const k=Math.floor(Math.random()*(j+1))
 ;[order[j],order[k]]=[order[k],order[j]]
 }
 test={order,answers:{},flags:{},pos:0,end:Date.now()+7200000,finished:false}
 }
 exam=true;group=0;state=test;list=test.order;persist()
 if(test.finished)return report()
 if(!tick())move(test.pos)
}
function move(j){
 if(tick())return
 pause();spent=0;pos=j
 if(exam){state.pos=j;persist()}
 resume();navTop();render()
 if(!revealed())eventLog('lab_case_start',{case_id:list[pos]+1})
}
function tick(){
 if(!test||test.finished)return false
 const t=Math.ceil((test.end-Date.now())/1000)
 if(t<=0){
 test.finished=true;persist()
 if(exam){eventLog('lab_complete',{correct_count:score(ids,test),case_count:60});report();return true}
 if(!current())home()
 }else if($('clock'))$('clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 return false
}
function finish(){
 if(tick()||test.finished)return
 if(!confirm('Submit '+count(ids,test)+' of 60 answers? Unanswered cases score zero.'))return
 test.finished=true;persist();eventLog('lab_complete',{correct_count:score(ids,test),case_count:60});report()
}
function report(){
 pause();navTop()
 app.innerHTML=button('← Lobby','home()')+'<h1>'+score(ids,test)+' / 60</h1><p>'+count(ids,test)+' attempted · Raw practice score. Select a domain to review its first miss or first case.</p><section id="grid">'+domains.slice(1).map((name,k)=>{
 const arr=list.filter(n=>bank[n].d===k+1),first=arr.find(n=>test.answers[n]!==bank[n].key)??arr[0]
 return button(name+' · '+score(arr,test)+' / '+arr.length,'move('+list.indexOf(first)+')')
 }).join('')+'</section>'+jump()
}
function jump(){
 return '<details><summary>Case map · '+count(list,state)+' / '+list.length+' answered</summary><nav id="steps">'+list.map((n,j)=>button((j+1)+(state.flags?.[n]?' ⚑':'')+(n in state.answers?(exam&&!state.finished?' •':state.answers[n]===bank[n].key?' ✓':' ×'):''),'move('+j+')','aria-pressed="'+(pos===j)+'"')).join('')+'</nav></details>'
}
let pick,challenge
function render(){
 const n=list[pos],m=current(),done=revealed()
 pick=state.answers[n]
 challenge=Math.floor(Math.random()*4)
 const question=done?m.s.replace(/\*([^*]+)\*/g,'<mark>$1</mark>'):m.s.replaceAll('*','')
 app.innerHTML='<nav>'+button('← Lobby','home()')+(exam&&!done?'<b id="clock"></b>'+button(state.flags[n]?'⚑ Marked':'Flag','flag()')+button('Finish','finish()'):exam?button('Results','report()'):'')+'</nav>'+jump()+
 '<small>D'+m.d+' · CASE '+(pos+1)+' / '+list.length+' · EXPERT</small><h1>'+m.title+'</h1><p>'+question+'</p>'+
 (done?'<h2>'+(pick===undefined?'Skipped':pick===m.key?'Correct':'Review your decision')+' · Best design '+letters[m.key]+'</h2>':'<small>SELECT ONE DESIGN</small>')+
 (!exam&&!done?'<details><summary>Play · Match an outcome to its design</summary><div id="match"></div></details>':'')+
 '<section id="grid">'+m.a.map(([label,why,path],k)=>{
 const win=m.key===k
 return '<article class="'+(done?win?'pass':'fail':'')+'">'+button('<strong>'+letters[k]+'</strong>'+label,'selectChoice('+k+')','id="opt'+k+'" aria-pressed="'+(pick===k)+'" '+(done?'aria-disabled="true"':''))+
 (done?'<p>'+(win?'<b>✓ BEST FIT</b>':'<em>× MISSED CONSTRAINT</em>')+(pick===k?' · Your pick':'')+'</p><div id="path'+k+'"></div>'+button('Replay steps','step('+k+',0)')+'<p>'+why+'</p>':exam?'':'<details><summary>Trace this design</summary><div id="path'+k+'"></div></details>')+'</article>'
 }).join('')+'</section><nav id="bar">'+
 (pos?button('Back','move(pos-1)'):'')+
 (!exam||done?button('Copy for chat','copyCase()','id="copy"'):'')+
 (!exam&&done?button('Retry','retry()'):'')+
 (exam&&!done?button('Skip','advance()'):'')+
 button(done?(pos===list.length-1?exam?'Results':'Domain list':'Next →'):exam?'Save →':'Commit',done?'advance()':'commit()','id="lock" '+(!done&&pick===undefined?'disabled':''))+'</nav><div id="note"></div>'
 if(!exam&&!done)matchOutcome()
 if(done||!exam)m.a.forEach((a,k)=>step(k,99))
 tick()
}
function matchOutcome(guess){
 const m=current(),hit=guess===challenge
 $('match').innerHTML='<article><small>TRACE THE OUTCOME</small><p>'+m.a[challenge][1]+'</p><nav>'+
 m.a.map((_,k)=>button(letters[k],'matchOutcome('+k+')','aria-pressed="'+(guess===k)+'"')).join('')+'</nav>'+
 (guess===undefined?'':hit?'<p>✓ Matched design '+letters[guess]+'</p>'+button('Another outcome','challenge=(challenge+1)%4;matchOutcome()'):'<p>Try again. Trace design '+letters[guess]+' below.</p>')+'</article>'
}
function step(k,j){
 const [label,why,path,trace]=current().a[k]
 const nodes=path||label.split(' → ')
 $('path'+k).innerHTML='<div class="path">'+nodes.slice(0,j+1).map((v,x)=>'<span class="'+(x===j?'live':'')+'">'+v+(revealed()&&trace?' · '+trace[x]:'')+'</span>').join('')+'</div>'+
 (j<nodes.length-1?button('Next step ↓','step('+k+','+(j+1)+')'):j===99&&!revealed()?button('Walk through','step('+k+',0)'):'')
}
function flag(){if(tick()||test.finished)return;test.flags[list[pos]]=!test.flags[list[pos]];persist();const old=pick;render();if(old!==undefined)selectChoice(old)}
function selectChoice(k){
 if(tick()||revealed())return
 pick=k;current().a.forEach((_,x)=>$('opt'+x).setAttribute('aria-pressed',k===x));$('lock').disabled=false
}
function advance(){
 if(pos+1<list.length)return move(pos+1)
 if(!exam)return home()
 if(test.finished)return report()
 const missing=list.findIndex(n=>!(n in test.answers))
 if(missing>=0&&missing!==pos)return move(missing)
 finish()
}
function commit(){
 if(tick()||revealed()||pick===undefined)return
 const n=list[pos]
 pause();state.answers[n]=pick;persist()
 eventLog('lab_commit',{case_id:n+1,time_spent_ms:Math.round(spent),correct_count:Number(pick===current().key)})
 if(exam)return advance()
 if(count(list,state)===list.length)eventLog('lab_complete',{correct_count:score(list,state),case_count:list.length})
 render();navTop()
}
function retry(){delete state.answers[list[pos]];persist();move(pos)}
async function copyCase(){
 const m=current()
 const msg=['Architecture Lab D'+m.d+' #'+(list[pos]+1),m.title,m.s.replaceAll('*',''),...m.a.map(([v],j)=>letters[j]+'. '+v),revealed()?'My choice '+(letters[pick]||'skipped')+'. Key '+letters[m.key]+'. '+m.a[m.key][1]:'Please avoid spoilers.','My question — '].join('\n')
 try{await navigator.clipboard.writeText(msg);$('copy').textContent='Copied ✓'}catch{$('note').innerHTML='<textarea aria-label="Copy case" rows="5"></textarea>';const a=$('note').firstChild;a.value=msg;a.select()}
}
home();tick();setInterval(tick,500);eventLog('lab_open')
