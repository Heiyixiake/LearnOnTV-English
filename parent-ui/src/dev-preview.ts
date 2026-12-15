import {defaults} from './schema';
import {builtinProviders} from './ai-providers';
import math from '../../data/banks/math-100.json';

let configsByChild:Record<string,any>={'':{...defaults,autoRead:true,readScope:'questionOptions',version:1},c2:{...defaults,autoRead:false,readScope:'question',version:1}};
const activeConfig=(childId:string)=>{if(!configsByChild[childId])configsByChild[childId]={...defaults,version:1};return configsByChild[childId];};
let learning:any={usedMinutes:18,remainingSeconds:720,roundsDoneToday:1,extraPool:2,reason:'',free:false,override:null};
let questions:any[]=math.items.slice(0,12).map((q,i)=>({...q,id:'preview-'+i,type:'single',subject:i%3===0?'Reading':i%3===1?'English':'Math',level:'Grade 2',difficulty:1+(i%3),enabled:true,a:q.a.map(String),
 // #136 Wrong-answer book: 1 in 4 questions is answered wrong, plus one right and one never answered, to preview filters
 stats:{presented:i%3+1,answered:i%3+1,correct:i%4===0?0:i%3+1,lastCorrect:i%4===0?false:i%4===1?true:null}}));
let device:any={name:'Living Room TV · Dev Preview',flavor:'tv',version:'0.3.10',ip:'127.0.0.1',port:5173,
 crashUpload:{consent:false,endpoint:'',builtInEndpoint:'',hasToken:false,builtInToken:false,pending:false},
 desktop:{supported:true,enabled:false,isDefault:false,homePackage:'com.android.tv.settings',homeLabel:'System Launcher'},
 monitor:{service:true,overlay:true,usage:true,accessibility:true,accessibilityEnabled:true,notificationListener:true,notificationListenerConnected:true,gate:false,lastTickSeconds:1,lastError:''},
 autostart:{known:true,ok:true,pending:false,via:'boot',startedAfterSeconds:12,bootBroadcast:true,uptimeMinutes:320,accessibility:true},
 keepalive:{ignoringBattery:true,notifications:true,usbDebugging:false,developerOptions:false,sdk:34,manufacturer:'Xiaomi',brand:'Xiaomi',model:'Mi TV 6',android:'12',
  brandTip:'Xiaomi TV: Settings → Apps → Manage apps → LearnOnTV → turn on Auto-start; set battery saver to "No restrictions"'}};
let grading:any={mode:'manual',passScore:60,provider:'deepseek',endpoint:'https://api.deepseek.com/v1',model:'deepseek-flash',vision:false,temperature:0,hasKey:false,providers:builtinProviders};
let integration:any={enabled:false,read:true,control:false,hasToken:false};
let dailyReport:any={enabled:false,channel:'auto',detectedChannel:'',hasUrl:false,urlHint:'',hasSecret:false,hour:21,minute:0,skipIfIdle:false,status:{}};
let speech:any={mode:'system',autoRead:false,readLanguage:'',readScope:'question',azureKeySet:false,aliyunSecretSet:false};
let children:any[]=[{id:'',name:'Kid 1',createdAt:Date.now()-86400000,active:true},{id:'c2',name:'Alex',createdAt:Date.now(),active:false}];
let automation:any={sources:[],autoAi:false,minimum:30,batch:10,masteryAttempts:5,masteryAccuracy:90,topic:'',types:['single','text'],running:false,status:{}};
let bankSources:any[]=[{name:'LearnOnTV Banks',url:'https://cdn.jsdelivr.net/gh/Heiyixiake/LearnOnTV-English-banks@main/index.json',official:true}];
const marketBanks=[
 {name:'Fun Trivia · 24 questions',subject:'General',level:'Elementary',count:24,author:'LearnOnTV',license:'CC BY 4.0',description:'A mix of reading, math and science trivia for quick after-dinner questions.',url:'https://cdn.jsdelivr.net/gh/Heiyixiake/LearnOnTV-English-banks@main/banks/open-play.json',source:'LearnOnTV Banks'},
 {name:'Grade 2 Mental Math · 60 questions',subject:'Math',level:'Grade 2',count:60,author:'Alex Family',license:'CC BY-SA 4.0',description:'Addition and subtraction within 100, step by step.',url:'https://example.com/banks/math-2.json',source:'Parent share'}
];
const previewFetchedBank={name:'Fun Trivia',items:[
 {q:'How many seasons are there in a year?',type:'single',a:['2','3','4','5'],k:2,difficulty:1,subject:'Science',level:'Elementary'},
 {q:'Which direction does the sun rise from?',type:'single',a:['East','West','South','North'],k:0,difficulty:1,subject:'Science',level:'Elementary'},
 {q:'True or false: Water freezes at 0°C.',type:'boolean',a:['Correct','Incorrect'],k:0,difficulty:2,subject:'Science',level:'Elementary'}
]};
// Matches LocalStore.stemKey on the app side: ignore whitespace, punctuation and case
const stemKey=(stem:string)=>String(stem||'').toLowerCase().replace(/[\s，。？?！!、；;：:（）()"'“”‘’《》<>]/g,'');
let previewReviews:any[]=[
 {id:'review-graded',state:'graded',ts:Date.now()-3600000,gradedAt:Date.now()-3500000,score:85,source:'ai',
  feedback:'The reasoning is right, but the last step wrote metres instead of kilometres.',
  question:{q:'Ben rides his bike 250 metres per minute. How many kilometres does he cover in 12 minutes?',modelAnswer:'250 × 12 = 3000 m = 3 km'},
  input:{text:'250 × 12 = 3000 m, so 3 m.'},
  result:{correct:true,passed:true}},
 {id:'review-pending',state:'pending',ts:Date.now()-120000,
  question:{q:'Solve $x^2-5x+6=0$ and show your work.',modelAnswer:'$(x-2)(x-3)=0$, so $x=2$ or $x=3$.',rubric:'50 points for the factoring setup, 50 points for the conclusion.'},
  input:{text:'x²-5x+6=0, (x-2)(x-3)=0, x=2 or 3'}}
];
const update={current:'0.3.10',version:'0.3.10',checking:false,hasUpdate:false,mirrors:[],log:[],api:''};

function computePreviewStudy(){
 const wrongCount=questions.filter(q=>q.enabled!==false&&q.stats?.lastCorrect===false).length;
 const masteredCount=questions.filter(q=>q.enabled!==false&&Number(q.stats?.correct||0)>0).length;
 return {streakDays:5,todayAnswered:18,todayCorrect:15,dueCount:4,wrongCount,masteredCount,totalQuestions:questions.length};
}

// In-memory preview data: no device requests or persistent authentication.
export async function previewApi(path:string,method:string,body:any){
 const route=path.split('?')[0];
 const study=computePreviewStudy();
 const activeChild=children.find(c=>c.active)?.id||'';
 const config=activeConfig(activeChild);
 if(route==='/api/state')return structuredClone({config,learning,study,today:{answered:study.todayAnswered},questions:questions.length,repetition:{studied:8,due:study.dueCount},children,activeChild,speech:{autoRead:!!config.autoRead,readScope:config.readScope||'question'}});
 if(route==='/api/apps')return{items:[
  {package:'com.android.systemui.screensaver',name:'System Screensaver'},
  {package:'com.example.onlineclass',name:'Online Class · Math'},
  {package:'com.example.video',name:'Streaming TV'},
  {package:'com.example.music',name:'Music'},
 ]};
 if(route==='/api/children'){
  if(method==='POST'){const name=String(body.name||'').trim();if(!name||children.some(c=>c.name===name))throw new Error('Name is empty or already exists');children.push({id:'preview-'+children.length,name,createdAt:Date.now(),active:false});}
  else if(method==='PUT'){children=children.map(c=>c.id===body.id?{...c,name:String(body.name||'').trim()}:c);}
  return structuredClone({items:children,active:children.find(c=>c.active)?.id||''});
 }
 if(route==='/api/children/switch'){children=children.map(c=>({...c,active:c.id===body.id}));return structuredClone({ok:true,items:children,active:body.id});}
 if(route==='/api/children/delete'){children=children.filter(c=>c.id!==body.id);return structuredClone({ok:true,items:children,active:children.find(c=>c.active)?.id||''});}
 if(route==='/api/system-settings')return{ok:true};
 if(route==='/api/reminder'&&method==='POST'){
  const message=String(body?.message||'').trim().slice(0,80);
  if(!message)throw new Error('Enter a reminder message');
  return{ok:true,shownVia:'overlay',message,durationSeconds:Math.min(120,Math.max(5,Number(body?.durationSeconds)||15)),speak:!!body?.speak};
 }
 if(route==='/api/remote'){
  if(body.action==='credit'){learning.remainingSeconds=Math.max(0,learning.remainingSeconds+body.minutes*60);learning.todayLimitMinutes=(learning.todayLimitMinutes??config.dailyMinutes)+body.minutes;return structuredClone({learning});}
  learning.override=body.action==='cancel'?null:{mode:body.action,untilShutdown:body.untilShutdown===true,remainingSeconds:body.untilShutdown?-1:(body.minutes||30)*60,at:Date.now()};
  return structuredClone({learning});
 }
 if(route==='/api/config'){if(method==='PUT')configsByChild[activeChild]={...config,...body,version:config.version+1};return structuredClone({config:configsByChild[activeChild]});}
 if(route==='/api/questions/generate'){
  const subj=body?.subject||'Math';
  return {items:[
   {type:'single',q:`[Variation Practice] ${body?.topic||subj}: Evaluate $15 \\times 4 - 12 = ?$`,a:['46','48','52','60'],k:1,difficulty:2,subject:subj,level:body?.level||'Grade 3',bank:body?.bank||'Default bank',tip:'Multiply first: $15 \\times 4 = 60$, then subtract: $60 - 12 = 48$.'},
   {type:'boolean',q:`[Concept Check] In mixed operations without parentheses, multiply and divide before adding and subtracting.`,a:['Correct','Incorrect'],k:0,difficulty:1,subject:subj,level:body?.level||'Grade 3',bank:body?.bank||'Default bank',tip:'Order of operations: multiplication and division before addition and subtraction.'}
  ],duplicates:0};
 }
 if(route==='/api/questions'){
  if(method==='POST'){const items=body.items||[body];let added=0;for(const item of items){const index=questions.findIndex(q=>q.id===item.id);if(index>=0){questions[index]={...item};added++;continue;}if(body.skipDuplicates&&questions.some(q=>stemKey(q.q)===stemKey(item.q)))continue;questions.push({...item,id:'preview-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)});added++;}return{ok:true,added,skipped:items.length-added};}
  // On a real device filtering and paging happen on the server; the preview simulates it in memory with the same parameters
  const query=new URLSearchParams(path.split('?')[1]||'');
  const keyword=(query.get('search')||'').trim().toLowerCase();
  const all=query.get('all')==='1'||query.get('enabledOnly')==='false';
  const mastered=query.get('answerStatus')==='mastered';
  const wrong=!mastered&&query.get('wrong')==='1';
  const childQuestions=activeChild===''?questions:questions.map(q=>({...q,stats:undefined}));
  let list=childQuestions.filter(q=>(all||q.enabled!==false)
   &&(!keyword||(q.q+' '+q.tip+' '+(q.a||[]).join(' ')+' '+(q.subject||'')+' '+(q.level||'')).toLowerCase().includes(keyword))
   &&(!query.get('bank')||(q.bank||'Default bank')===query.get('bank'))
   &&(!query.get('type')||(q.type||'single')===query.get('type'))
   &&(!query.get('subject')||(q.subject||'')===query.get('subject'))
   &&(!query.get('level')||(q.level||'')===query.get('level'))
   &&(!query.get('difficulty')||String(q.difficulty||2)===query.get('difficulty'))
   &&(!wrong||q.stats?.lastCorrect===false)
   &&(!mastered||(q.stats?.answered>0&&q.stats?.lastCorrect===true)));
  const sort=query.get('sort')||'random';
  if(sort==='diff')list=[...list].sort((a:any,b:any)=>(b.difficulty||2)-(a.difficulty||2));
  else if(sort==='type')list=[...list].sort((a:any,b:any)=>String(a.type).localeCompare(String(b.type))||(b.difficulty||2)-(a.difficulty||2));
  const offset=Number(query.get('offset')||0),limit=Number(query.get('limit')||500);
  return structuredClone({items:list.slice(offset,offset+limit),total:list.length,offset,limit,activeChild});
 }
 if(route==='/api/questions/meta'){
  const banks=[...new Set(questions.map((q:any)=>q.bank||'Default bank'))].sort();
  const subjects=[...new Set(questions.map((q:any)=>q.subject).filter(Boolean))].sort();
  const levels=[...new Set(questions.map((q:any)=>q.level).filter(Boolean))].sort();
  return {banks,subjects,levels,total:questions.length,
   enabled:questions.filter((q:any)=>q.enabled!==false).length,
   paused:questions.filter((q:any)=>q.enabled===false).length,
   wrong:questions.filter((q:any)=>q.stats?.lastCorrect===false).length};
 }
 if(route==='/api/analytics'){
  const daily=Array.from({length:14},(_,i)=>{
   const d=new Date();d.setDate(d.getDate()-(13-i));
   const answered=10+(i%5)*4;
   const acc=i<7?74+(i%3)*4:84+(i%3)*4;
   return {label:d.toLocaleDateString('en-US',{month:'numeric',day:'numeric'}),answered,correct:Math.round(answered*acc/100),accuracy:acc,watch:18+(i%4)*6};
  });
  const forecast=Array.from({length:7},(_,i)=>{
   const d=new Date();d.setDate(d.getDate()+i);
   return {dayOffset:i,label:i===0?'Today':i===1?'Tomorrow':d.toLocaleDateString('en-US',{month:'numeric',day:'numeric'}),dueCount:[4,6,3,5,2,4,1][i]};
  });
  return {
   overview:{totalAnswered:186,accuracyPercent:84,recent7dAccuracy:88,prev7dAccuracy:79,streakDays:study.streakDays,dueNow:study.dueCount,wrongCount:study.wrongCount,masteredQuestions:study.masteredCount},
   maturity:{unseen:2,learning:3,young:4,mature:3},
   daily,
   bySubject:[
    {subject:'Math',total:6,answered:82,accuracy:76,mastered:4,wrong:2},
    {subject:'Reading',total:3,answered:54,accuracy:91,mastered:3,wrong:0},
    {subject:'English',total:3,answered:50,accuracy:86,mastered:2,wrong:1},
   ],
   byBank:[{bank:'Default bank',total:questions.length,covered:study.masteredCount,accuracy:84}],
   hardQuestions:questions.filter(q=>q.stats?.lastCorrect===false).map((q,idx)=>({...q,wrongTimes:3-idx,answered:4,correct:1,tip:q.tip||'Read the question carefully and mind the carrying steps.'})),
   forecast,
  };
 }
 if(route==='/api/backup'){
  const query=new URLSearchParams(path.split('?')[1]||'');
  const withQ=query.get('includeQuestions')!=='0';
  return structuredClone({format:'learnontv-backup',version:1,exportedAt:Date.now(),config,children,questions:withQ?questions:[]});
 }
 if(route==='/api/backup/restore'){
  const src=body?.backup||body||{};
  if(Array.isArray(src.children)&&src.children.length)children=src.children;
  if(Array.isArray(src.questions)&&src.questions.length){
   questions=body?.mode==='merge'?[...questions,...src.questions.filter((nq:any)=>!questions.some(oq=>oq.id===nq.id))]:src.questions;
  }
  return {ok:true,children:children.length,questions:questions.length};
 }
 if(route==='/api/password')return {ok:true,token:'preview-session-'+Date.now()};
 if(route==='/api/banks/market')return structuredClone({sources:bankSources,banks:bankSources.length>1?marketBanks.concat({...marketBanks[1],name:'Parent-made · 20 questions',url:'https://example.com/banks/parent.json',source:'Parent share'}):marketBanks.filter(b=>b.source==='LearnOnTV Banks'),failed:[]});
 if(route==='/api/banks/sources'){
  if(method==='POST'){const url=String(body.url||'').trim();if(!/^https?:\/\//.test(url))throw new Error('Enter an http(s) URL');if(bankSources.some(s=>s.url===url))throw new Error('This address has already been added');bankSources.push({name:String(body.name||'').trim()||'Custom bank source',url,official:false});}
  else if(method==='DELETE')bankSources=bankSources.filter(s=>s.official||s.url!==body.url);
  return structuredClone({sources:bankSources});
 }
 if(route==='/api/banks/fetch')return{ok:true,data:structuredClone(previewFetchedBank)};
 if(route==='/api/speech/probe')return{ok:true,engine:'com.google.android.tts',language:'en-US',langStatus:0,hint:'Local speech is available (com.google.android.tts)'};
 if(route==='/api/speech/engines')return{defaultEngine:'com.google.android.tts',engines:[{name:'com.google.android.tts',label:'Google Text-to-Speech',default:true},{name:'com.example.voice',label:'System Voice',default:false}]};
 if(route==='/api/speech/install-voice')return{ok:true};
 if(route==='/api/speech/test')return{ok:true,mode:'system',reason:'ok',language:'en-US'};
 if(route==='/api/speech'){if(method==='PUT'){const {autoRead,readScope,...shared}=body||{};if('autoRead' in (body||{}))configsByChild[activeChild].autoRead=!!autoRead;if(readScope)configsByChild[activeChild].readScope=readScope;speech={...speech,...shared,azureKeySet:body.clearKeys?false:!!body.azureKey||speech.azureKeySet,aliyunSecretSet:body.clearKeys?false:!!body.aliyunSecret||speech.aliyunSecretSet};delete speech.azureKey;delete speech.aliyunSecret;}return structuredClone({...speech,autoRead:!!configsByChild[activeChild].autoRead,readScope:configsByChild[activeChild].readScope||'question'});}
 if(route==='/api/bank-automation'){if(method==='PUT')automation={...automation,...body};return structuredClone(automation);}
 if(route==='/api/bank-automation/sync'){automation.status={at:Date.now(),ok:true,sources:[]};return structuredClone(automation);}
 if(route==='/api/questions/clear'){const deleted=questions.length;questions=[];return{deleted};}
 if(route==='/api/questions/bank'&&method==='DELETE'){const before=questions.length;questions=questions.filter(q=>(q.bank||'Default bank')!==body.bank);return{deleted:before-questions.length};}
 if(route==='/api/questions/pause'){questions=questions.map(q=>body.ids.includes(q.id)?{...q,enabled:body.enabled}:q);return{updated:body.ids.length};}
 if(route==='/api/questions/delete'){const count=questions.length;questions=questions.filter(q=>!body.ids.includes(q.id));return{deleted:count-questions.length};}
 if(route.startsWith('/api/questions/')&&method==='DELETE'){questions=questions.filter(q=>q.id!==decodeURIComponent(route.split('/').pop()!));return{ok:true};}
 if(route==='/api/device'){if(method==='PUT')device={...device,...body};return structuredClone(device);}
 if(route==='/api/device/launcher'){device.launcherHidden=!!body.hidden;return{ok:true,launcherHidden:device.launcherHidden};}
 if(route==='/api/device/desktop'){device.desktop={...device.desktop,enabled:!!body.enabled,isDefault:!!body.enabled&&device.desktop.isDefault};return structuredClone(device.desktop);}
 if(route==='/api/device/desktop/choose'){if(device.desktop.enabled)device.desktop.isDefault=true;return structuredClone(device.desktop);}
 if(route==='/api/device/crash'){
  const next={...device.crashUpload};
  if('consent' in body)next.consent=!!body.consent;
  if('endpoint' in body)next.endpoint=String(body.endpoint||'');
  if(body.token)next.hasToken=true;
  device.crashUpload=next;
  return{ok:true,crashUpload:structuredClone(next)};
 }
 if(route==='/api/grading'){if(method==='PUT')grading={...grading,...body};return structuredClone(grading);}
 if(route==='/api/grading/test')return{ok:true,message:'Model responded successfully',ms:420};
 if(route==='/api/reviews'){
  const query=new URLSearchParams(path.split('?')[1]||'');
  const state=query.get('state')||'pending';
  const items=(state==='all'?previewReviews:previewReviews.filter(r=>r.state===state)).map(r=>structuredClone(r));
  if(query.get('view')==='summary')for(const r of items){if(r.input?.drawing){r.input.hasDrawing=true;delete r.input.drawing;}}
  return{items};
 }
 if(route.startsWith('/api/reviews/')&&method==='GET')return structuredClone(previewReviews.find(r=>r.id===route.split('/').pop())||{});
 if(route==='/api/coverage'){
  const covered=questions.filter(q=>Number(q.stats?.correct||0)>0).length;
  const pending=questions.filter(q=>Number(q.stats?.correct||0)===0);
  const percent=questions.length?Math.round(covered*100/questions.length):0;
  return{total:questions.length,covered,percent,pending:pending.length,untouched:pending.filter(q=>Number(q.stats?.presented||0)===0).length,
   banks:[{name:'Default bank',total:questions.length,covered,percent}],
   items:pending.slice(0,20).map(q=>({id:q.id,q:q.q,bank:q.bank||'Default bank',subject:q.subject,level:q.level,presented:Number(q.stats?.presented||0),answered:Number(q.stats?.answered||0)}))};
 }
 if(route==='/api/history')return{items:Array.from({length:7},(_,i)=>{const day=new Date();day.setDate(day.getDate()-i);return{label:day.toLocaleDateString('en-US',{month:'numeric',day:'numeric'}),watch:[18,32,25,40,16,35,28][i],answered:15+i*2,accuracy:80+i,rounds:2};})};
 if(route==='/api/events')return{items:[{type:'quiz_pass',ts:Date.now()-600000,payload:{minutes:10}},{type:'answer',ts:Date.now()-700000,payload:{correct:true}}]};
 if(route==='/api/update'||route==='/api/update/check')return structuredClone(update);
 if(route==='/api/integration'){if(method==='PUT')integration={...integration,...body};return structuredClone(integration);}
 if(route==='/api/daily-report'){
  if(method==='PUT'){
   const nextUrl=(body?.url||'').trim();
   const hasUrl=body?.clearUrl&&!nextUrl?false:(!!nextUrl||dailyReport.hasUrl);
   dailyReport={...dailyReport,enabled:!!body?.enabled,channel:body?.channel||'auto',hour:body?.hour??21,minute:body?.minute??0,skipIfIdle:!!body?.skipIfIdle,hasUrl,urlHint:hasUrl?(nextUrl?'https://example.com/••••':dailyReport.urlHint):'',hasSecret:body?.clearSecret&&!body?.secret?false:(!!body?.secret||dailyReport.hasSecret)};
  }
  return structuredClone(dailyReport);
 }
 if(route==='/api/daily-report/test'){
  return{ok:true,channel:'wecom',message:'Today\'s learning report was sent (dev preview)',preview:'[Daily Report] Today · Living Room TV\n[Kid 1]\n· Answered: 12 questions (83% accuracy, 2 rounds passed)\n· Watch time: 18 min / 40 min limit\n· Wrong answers to review: 3 · Due for review: 4 · Streak: 3 days'};
 }
 if(route==='/api/logs')return{lines:[]};
 if(route==='/api/peers'){
  return {
   self:{id:'preview-self',name:device.name,ip:'192.168.1.10',port:8099,host:'192.168.1.10:8099',version:device.version,isTv:device.flavor==='tv',questions:questions.length},
   peers:[
    {id:'preview-peer-1',name:'Bedroom TV',ip:'192.168.1.20',port:8099,host:'192.168.1.20:8099',version:'0.5.7',isTv:true,questions:48,lastSeenAt:Date.now()-2000,online:true},
    {id:'preview-peer-2',name:'Study Tablet',ip:'192.168.1.35',port:8099,host:'192.168.1.35:8099',version:'0.5.7',isTv:false,questions:32,lastSeenAt:Date.now()-5000,online:true},
   ],
  };
 }
 if(route==='/api/peers/probe'){
  const h=String(body?.host||'').trim();
  if(!h)throw new Error('Enter a valid local network device address');
  return {ok:true,peer:{id:'preview-probe-'+h,name:`Device ${h.split(':')[0]}`,host:h,version:'0.5.7',isTv:true,questions:24,online:true}};
 }
 if(route==='/api/peers/sync'){
  const targets=Array.isArray(body?.targets)?body.targets:[];
  const scopes=Array.isArray(body?.scopes)?body.scopes:[];
  return {
   ok:true,
   results:targets.map((t:any)=>({host:t.host,name:t.host==='192.168.1.20:8099'?'Bedroom TV':t.host==='192.168.1.35:8099'?'Study Tablet':t.host,ok:true,message:`Synced ${scopes.join(', ')} (dev preview simulation)`})),
  };
 }
 if(route==='/api/holidays')return{year:new Date().getFullYear(),count:0};
 if(route==='/api/logout')return{ok:true};
 throw new Error('This action is not supported in the dev preview');
}
