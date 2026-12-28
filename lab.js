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
 if(tracking)window.gtag('event',name,{lab:'architecture_lab',domain_id:1,...fields})
}
let activeSince=null,elapsed=0
function pauseAttempt(){
 if(activeSince!==null)elapsed+=performance.now()-activeSince
 activeSince=null
}
function resumeAttempt(){
 if(!document.hidden && !(i in answers) && activeSince===null)activeSince=performance.now()
}
function beginAttempt(){
 elapsed=0
 activeSince=null
 if(!(i in answers)){
  resumeAttempt()
  eventLog('lab_case_start',{case_id:i+1})
 }
}
document.addEventListener('visibilitychange',()=>document.hidden?pauseAttempt():resumeAttempt())
let i=Number(read('index'))||0, answers=JSON.parse(read('answers')||'{}'),pick
function diagram(path,trace,win){
 const color=trace?(win?'#79e4c6':'#ffae84'):'#8ec3ff'
 const rows=path.split('|'),events=trace?.split('|')
 return '<svg viewBox="0 0 320 150" role="img" aria-label="'+(trace?path+' → '+trace:path)+'">'+
 rows.map((r,j)=>'<rect x="22" y="'+(8+j*50)+'" width="143" height="34" rx="8" stroke="'+color+'" fill="#19293b"/><text x="94" y="'+(29+j*50)+'" text-anchor="middle">'+r+'</text>'+
 (j<2?'<path d="M94 '+(42+j*50)+'v14m-4 -5l4 5 4 -5" fill="none" stroke="#86a4bf"/>':'')+
 (events?'<text x="173" y="'+(29+j*50)+'" style="fill:'+color+'">'+events[j]+'</text>':'')).join('')+
 (events&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'<circle cx="11" cy="125" r="5" fill="'+color+'"><animate attributeName="cy" values="25;25;75;75;125;125" dur="3s"/></circle>':'')+'</svg>'
}
function go(n){i=n;save('index',i);render();beginAttempt();window.scrollTo(0,0)}
function render(){
 const [topic,title,story,q,keys,...opts]=cases[i],correct=opts.pop(),done=i in answers
 pick=answers[i]
 $('steps').innerHTML=cases.map((c,n)=>'<button aria-label="Case '+(n+1)+'" aria-pressed="'+(n===i)+'">'+(n+1)+(n in answers?(answers[n]===c[9]?' ✓':' ×'):'')+'</button>').join('')
 Array.from($('steps').children).forEach((b,n)=>b.onclick=()=>go(n))
 let brief=story
 if(done)for(const key of keys.split('|'))brief=brief.replace(key,'<mark>'+key+'</mark>')
 $('app').innerHTML='<small>CASE 0'+(i+1)+' &nbsp; / &nbsp; EXPERT</small><h1>'+title+'</h1><p>'+brief+'</p><strong>'+q+'</strong>'+
 (done?'<h3 id="result">'+(pick===correct?'Correct':'Review your choice')+' · '+topic+'</h3><p>Highlighted phrases decide the outcome. Follow each design through the same case.</p>':'')+
 '<section id="grid">'+opts.map(([answer,path,trace,why],n)=>'<article><button class="choice" aria-pressed="'+(pick===n)+'" '+(done?'aria-disabled="true"':'')+'><strong>'+ 'ABCD'[n]+'</strong>'+answer+'</button>'+
 (done?'<p>'+(n===correct?'<b>✓ BEST DESIGN</b>':'<em>× Constraint missed</em>')+(pick===n?' · Your pick':'')+'</p>'+diagram(path,trace,n===correct)+'<p>'+why+'</p>':'<details><summary>View architecture</summary>'+diagram(path)+'</details>')+'</article>').join('')+
 '</section><nav id="bar"><button id="copy">Copy for chat</button>'+
 (done?'<button id="again">Retry</button><button id="lock">'+(Object.keys(answers).length===cases.length?'Review results':'Next case →')+'</button>':'<button id="lock" disabled>Commit answer</button>')+'</nav><div id="note"></div>'
 const buttons=Array.from(document.querySelectorAll('.choice'))
 if(!done)buttons.forEach((b,n)=>b.onclick=()=>{pick=n;buttons.forEach((x,k)=>x.setAttribute('aria-pressed',k===n));$('lock').disabled=false})
 $('lock').onclick=()=>{
 if(done){
 const next=cases.map((_,k)=>(i+k+1)%cases.length).find(k=>!(k in answers))
 if(next!==undefined)return go(next)
 $('note').innerHTML='<h2>'+cases.filter((c,n)=>answers[n]===c[9]).length+' / '+cases.length+' correct</h2>'+cases.map((c,n)=>'<p>'+ (answers[n]===c[9]?'✓ ':'× ')+(n+1)+' · '+c[0]+'</p>').join('')
 $('note').scrollIntoView();return
 }
 if(pick===undefined)return
 answers[i]=pick;save('answers',JSON.stringify(answers));pauseAttempt()
 eventLog('lab_commit',{case_id:i+1,time_spent_ms:Math.round(elapsed),correct_count:Number(pick===correct)})
 if(cases.every((_,n)=>n in answers)){
  eventLog('lab_complete',{correct_count:cases.filter((c,n)=>answers[n]===c[9]).length,case_count:cases.length})
 }
 render();$('result').scrollIntoView()
 }
 if(done)$('again').onclick=()=>{delete answers[i];save('answers',JSON.stringify(answers));go(i)}
 $('copy').onclick=async()=>{
 const msg=['Architecture Lab / D1 / '+(i+1),story,q,...opts.map((o,n)=>'ABCD'[n]+'. '+o[0]),done?'My choice '+ 'ABCD'[pick]+'. Key '+ 'ABCD'[correct]+'. '+opts[correct][3]:'Please avoid spoilers.','My question — '].join('\n')
 try{await navigator.clipboard.writeText(msg);$('copy').textContent='Copied ✓'}catch{$('note').innerHTML='<textarea aria-label="Copy case" rows="5"></textarea>';const a=$('note').firstChild;a.value=msg;a.select()}
 }
}
render()
eventLog("lab_open")
beginAttempt()
let end=Number(read('deadline'))
function tick(){
 if(!end)return
 const left=Math.ceil((end-Date.now())/1000)
 $('clock').textContent=left<=0?'Time up · Continue review':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 $('start').textContent='Reset clock'
}
$('start').onclick=()=>{
 if(end){end=0;$('clock').textContent='12:00';$('start').textContent='Start timed practice'}
 else end=Date.now()+cases.length*120000
 save('deadline',end);tick()
}
tick();setInterval(tick,500)
