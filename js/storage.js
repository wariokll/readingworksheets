(function(R){
'use strict';
const U=R.util, key='rw.local.v1', blank=()=>({version:1,edits:{},kits:{},progress:{},stars:{},play:{errors:{},stickers:{},rounds:0,results:{},review:{},lastTraining:null},ink:false});
const safe=k=>typeof k==='string' && k.length>0 && k.length<=160 && !['__proto__','constructor','prototype'].includes(k);
const obj=v=>v!==null && typeof v==='object' && !Array.isArray(v);
const fail=()=>{throw new Error('Файл не соответствует формату «Читаем с нуля», версия 1.')};
function checkTree(v,depth=0){
 if(depth>32) fail();
 if(Array.isArray(v)){if(v.length>10000)fail();v.forEach(x=>checkTree(x,depth+1))}
 else if(obj(v)){for(const [k,x] of Object.entries(v)){if(!safe(k))fail();checkTree(x,depth+1)}}
}
function checkSheet(s){
 if(!obj(s)||!safe(s.id)||!safe(s.kitId)||typeof s.title!=='string'||!Array.isArray(s.blocks)||s.blocks.length>128||!U.own(U.kinds,s.kind))fail();
 const seen=new Set();
 for(const b of s.blocks){if(!obj(b)||!safe(b.id)||seen.has(b.id)||typeof b.type!=='string'||!obj(b.content))fail();seen.add(b.id)}
}
function checkKit(k){
 if(!obj(k)||!safe(k.id)||typeof k.title!=='string'||!Array.isArray(k.sheets)||k.sheets.length>500)fail();
 const ids=new Set();
 for(const s of k.sheets){checkSheet(s);if(s.kitId!==k.id||ids.has(s.id))fail();ids.add(s.id)}
}
function parse(txt){
 if(typeof txt!=='string'||txt.length>16000000)throw new Error('Файл слишком большой.');
 let v;try{v=JSON.parse(txt)}catch{fail()}
 checkTree(v);
 if(!obj(v)||v.version!==1||!['edits','kits','progress','stars'].every(k=>obj(v[k]))||typeof v.ink!=='boolean')fail();
 for(const [id,k] of Object.entries(v.kits)){checkKit(k);if(k.id!==id||U.own(R.kits,id))fail()}
 for(const [kid,ss] of Object.entries(v.edits)){
  if(!obj(ss))fail();
  for(const [sid,s] of Object.entries(ss)){checkSheet(s);if(s.id!==sid||s.kitId!==kid)fail()}
 }
 for(const field of ['progress','stars'])for(const m of Object.values(v[field])){
  if(!obj(m))fail();for(const n of Object.values(m))if(field==='progress'?typeof n!=='boolean':!Number.isInteger(n)||n<0||n>3)fail()
 }
 const play=v.play===undefined?blank().play:v.play;
 if(!obj(play)||!obj(play.errors)||!obj(play.stickers)||!Number.isInteger(play.rounds)||play.rounds<0||play.rounds>1000000||Object.keys(play.errors).length>2000||Object.keys(play.stickers).length>500)fail();
 for(const n of Object.values(play.errors))if(!Number.isInteger(n)||n<1||n>9999)fail();
 for(const marker of Object.values(play.stickers))if(marker!==true)fail();
 const results=play.results??{};if(!obj(results)||Object.keys(results).length>500)fail();
 for(const group of Object.values(results)){
  if(!obj(group)||Object.keys(group).length>500)fail();
  for(const [sid,x] of Object.entries(group)){
   if(!obj(x)||x.sheetId!==sid||!['solo','parent'].includes(x.mode)||!['easy','normal'].includes(x.difficulty)||!Number.isInteger(x.stars)||x.stars<0||x.stars>3||!Number.isInteger(x.attempts)||x.attempts<0||x.attempts>5000||x.best!==undefined&&(!Number.isInteger(x.best)||x.best<x.stars||x.best>3)||!Array.isArray(x.mistakes)||x.mistakes.length>256||!x.mistakes.every(safe)||typeof x.completedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x.completedAt)||Number.isNaN(Date.parse(x.completedAt)))fail();
  }
 }
 const review=play.review??{};if(!obj(review)||Object.keys(review).length>500)fail();
 const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/u.test(x)&&!Number.isNaN(Date.parse(x));
 for(const rows of Object.values(review)){
  if(!obj(rows)||Object.keys(rows).length>2000)fail();
  for(const x of Object.values(rows))if(!obj(x)||!Number.isInteger(x.step)||x.step<0||x.step>4||!day(x.reviewedOn)||!day(x.dueOn)||![1,3,7,14,30].includes(x.days)||!safe(x.sourceSheetId))fail();
 }
 const lastTraining=play.lastTraining??null;
 if(lastTraining&&(!obj(lastTraining)||!day(lastTraining.day)||lastTraining.at!==undefined&&(typeof lastTraining.at!=='string'||!Number.isFinite(Date.parse(lastTraining.at)))||lastTraining.kits!==undefined&&(!Array.isArray(lastTraining.kits)||lastTraining.kits.length>100||!lastTraining.kits.every(safe))||!Array.isArray(lastTraining.errors)||lastTraining.errors.length>100||lastTraining.errors.some(x=>!obj(x)||!safe(x.kitId)||!safe(x.sheetId)||!safe(x.wordId))))fail();
 return {version:1,edits:v.edits,kits:v.kits,progress:v.progress,stars:v.stars,play:{errors:play.errors,stickers:play.stickers,rounds:play.rounds,results,review,lastTraining},ink:v.ink};
}
let state=blank(), warning='', undo=[], redo=[];
try{const txt=localStorage.getItem(key);if(txt)state=parse(txt)}catch{warning='Не удалось прочитать сохранение. Правки можно сохранить через экспорт JSON.'}
function publish(){try{localStorage.setItem(key,JSON.stringify(state));warning=''}catch{warning='Изменения есть только в этой вкладке. Скачайте экспорт JSON перед закрытием.'}
 window.dispatchEvent(new CustomEvent('rw:change',{detail:{warning}}))}
function transaction(fn,remember=true){
 const before=JSON.stringify(state);fn();if(before===JSON.stringify(state))return false;
 if(remember){undo.push(before);if(undo.length>24)undo.shift();redo=[]}publish();return true
}
function travel(from,to){if(!from.length)return false;to.push(JSON.stringify(state));state=JSON.parse(from.pop());publish();return true}
function entry(map,id){if(!safe(id))fail();return map[id]||(map[id]={})}
function raw(k){return U.own(state.kits,k)?state.kits[k]:U.own(R.kits,k)?R.kits[k]:null}
function baseSheet(k,id){return (raw(k)?.sheets||[]).find(s=>s.id===id)||null}
function getSheet(k,id){if(!baseSheet(k,id))return null;return U.clone(state.edits[k]?.[id]||baseSheet(k,id))}
function getKit(k){const b=raw(k);if(!b)return null;return {...U.clone(b),sheets:b.sheets.map(s=>getSheet(k,s.id))}}
R.store={
 getKit,getSheet,baseSheet:(k,s)=>U.clone(baseSheet(k,s)),
 listKits:()=>[...Object.keys(R.kits),...Object.keys(state.kits)].map(getKit),
 isCustom:k=>U.own(state.kits,k),isEdited:(k,s)=>U.own(state.edits[k],s),
 saveSheet(k,id,s){if(arguments.length===1){s=k;k=s.kitId;id=s.id}else if(arguments.length===2){s=id;id=s.id}
  if(!baseSheet(k,id)||!safe(id)||s.id!==id||s.kitId!==k)fail();checkTree(s);checkSheet(s);
  return transaction(()=>{entry(state.edits,k)[id]=U.clone(s)})},
 saveKit(k){checkTree(k);checkKit(k);if(U.own(R.kits,k.id))throw new Error('Готовый комплект нельзя заменить. Создайте копию.');
  return transaction(()=>{state.kits[k.id]=U.clone(k);delete state.edits[k.id]})},
 resetSheet(k,s){return transaction(()=>{if(state.edits[k])delete state.edits[k][s]})},
 resetAll(){return transaction(()=>{state=blank()})},
 undo:()=>travel(undo,redo),redo:()=>travel(redo,undo),canUndo:()=>!!undo.length,canRedo:()=>!!redo.length,
 done:(k,s)=>!!state.progress[k]?.[s],stars:(k,s)=>state.stars[k]?.[s]||0,
 setDone(k,s,v){if(!baseSheet(k,s))fail();return transaction(()=>{entry(state.progress,k)[s]=!!v})},
 setStars(k,s,v){if(!baseSheet(k,s)||!Number.isInteger(v)||v<0||v>3)fail();return transaction(()=>{entry(state.stars,k)[s]=v})},
 playStats:()=>U.clone(state.play),
 finishTraining(entries){
  if(!Array.isArray(entries)||!R.interactive?.training?.advanceReview)return false;
  const now=new Date(),date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  const current=entries.slice(0,100).filter(x=>obj(x)&&safe(x.kitId)&&safe(x.sheetId)&&safe(x.wordId)&&U.own(R.dictionary,x.wordId)&&baseSheet(x.kitId,x.sheetId)&&typeof x.correct==='boolean');
  if(!current.length)return false;
  return transaction(()=>{
   const errors=new Map();
   for(const x of current){
    if(!U.own(state.play.review,x.kitId)&&Object.keys(state.play.review).length>=500)continue;
    const rows=entry(state.play.review,x.kitId);
    if(!U.own(rows,x.wordId)&&Object.keys(rows).length>=2000)continue;
    const next=R.interactive.training.advanceReview(rows[x.wordId],{correct:x.correct,now:date});
    rows[x.wordId]={...next,sourceSheetId:x.sheetId};
    if(!x.correct)errors.set(x.kitId+'/'+x.wordId,{kitId:x.kitId,sheetId:x.sheetId,wordId:x.wordId});
   }
   state.play.lastTraining={day:date,at:now.toISOString(),kits:[...new Set(current.map(x=>x.kitId))],errors:[...errors.values()]};
  },false);
 },
 finishPlay(k,s,summary,details={}){
  if(!baseSheet(k,s)||!summary||!Number.isInteger(summary.total)||summary.total<1||!Array.isArray(summary.activityStars))fail();
  const result=summary.activityStars.filter(x=>obj(x)&&Number.isInteger(x.stars)&&x.stars>=0&&x.stars<=3);
  const completed=(summary.correct||0)+(summary.revealed||0)+(summary.read||0)>0;
  if(!completed)return false;
  const missed=[...new Set((Array.isArray(details.mistakes)?details.mistakes:[]).slice(0,256))].filter(id=>safe(id)&&U.own(R.dictionary,id));
  const rating=Math.max(1,Math.min(3,Math.round(result.reduce((n,x)=>n+x.stars,0)/Math.max(1,result.length))));
  return transaction(()=>{
   const ratings=entry(state.stars,k);ratings[s]=Math.max(ratings[s]||0,rating);
   if(!summary.skipped)entry(state.progress,k)[s]=true;
   state.play.rounds=Math.min(1000000,state.play.rounds+1);
   if(safe(k)&&(U.own(state.play.stickers,k)||Object.keys(state.play.stickers).length<500))state.play.stickers[k]=true;
   if(U.own(state.play.results,k)||Object.keys(state.play.results).length<500){
    const records=entry(state.play.results,k);
    if(U.own(records,s)||Object.keys(records).length<500)records[s]={sheetId:s,mode:details.mode==='parent'?'parent':'solo',difficulty:details.difficulty==='normal'?'normal':'easy',stars:rating,best:Math.max(records[s]?.best??records[s]?.stars??0,rating),attempts:Number.isInteger(details.attempts)?Math.max(0,Math.min(5000,details.attempts)):0,mistakes:missed,completedAt:new Date().toISOString()};
   }
   let size=Object.keys(state.play.errors).length;
   for(const id of missed){
    if(!U.own(state.play.errors,id)&&size>=2000)continue;
    if(!U.own(state.play.errors,id))size++;
    state.play.errors[id]=Math.min(9999,(state.play.errors[id]||0)+1);
   }
  });
 },
 ink:()=>state.ink,setInk(v){return transaction(()=>{state.ink=!!v})},
 warning:()=>warning,exportJSON:()=>JSON.stringify(state,null,2),
 importJSON(txt){const v=parse(txt);return transaction(()=>{state=v})},
 duplicate(k,s){
  const kit=getKit(k),sheet=getSheet(k,s);if(!sheet)fail();
  const custom=U.own(state.kits,k),kid=custom?k:U.id(),sid=U.id();
  kit.id=kid;if(!custom)kit.title+=' · моя копия';
  kit.sheets.forEach(x=>x.kitId=kid);sheet.kitId=kid;sheet.id=sid;sheet.title+=' · копия';
  kit.sheets.splice(kit.sheets.findIndex(x=>x.id===s)+1,0,sheet);
  kit.sheets.forEach((x,i)=>x.number=i+1);this.saveKit(kit);return {kitId:kid,sheetId:sid}
 }
};
})(window.RW);
