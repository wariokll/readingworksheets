/* Offline training and spaced review over current, already-gated worksheet plans. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const TYPES=Object.freeze({
 'assemble-word':'Собери слово из слогов','syllable-ladder':'Слоги-лесенка',
 'picture-to-word':'Найди слово к картинке','word-to-picture':'Найди картинку к слову',
 'fill-syllable':'Дополни слог','add-letter':'Допиши букву','odd-one':'Найди лишнее',
 'match-syllable-word':'Соедини слог со словом','strike-syllable':'Вычеркни слог',
 'decode-word':'Зашифрованное слово','word-pyramid':'Слова-пирамидка',
 'read-and-answer':'Прочитай и ответь','reading-chain':'Чтение по цепочке',
 memory:'Найди пару','listen-sound':'Звуки: на слух'
});
const DAYS=Object.freeze([1,3,7,14,30]), DAY=86400000;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>Array.isArray(v)?v:v==null?[]:[v];
const norm=v=>String(v??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'').toLocaleLowerCase('ru').trim();
const unique=xs=>[...new Set(xs)];
const clone=x=>JSON.parse(JSON.stringify(x));
const hash=v=>Array.from(String(v)).reduce((a,c)=>(Math.imul(a^c.codePointAt(0),16777619))>>>0,2166136261);
const ascii=(a,b)=>a<b?-1:a>b?1:0;
const dayInput=t=>{
 if(t instanceof Date||Number.isFinite(t)){const d=new Date(t);return Number.isFinite(d.getTime())?d.toISOString().slice(0,10):null}
 if(typeof t!=='string'||!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d\.\d{3}Z)?$/u.test(t))return null;
 const n=Date.parse(t.length===10?t+'T00:00:00.000Z':t);
 if(!Number.isFinite(n))return null;
 const d=new Date(n).toISOString();
 return (t.length===10?d.slice(0,10):d)===t?d.slice(0,10):null
};
const plusDays=(day,n)=>new Date(Date.parse(day+'T00:00:00.000Z')+n*DAY).toISOString().slice(0,10);
function advanceReview(previous,options={}){
 const reviewedOn=dayInput(options.now??new Date());if(!reviewedOn)throw new TypeError('Неверная дата повторения.');
 const curr=Number.isInteger(previous?.step)?Math.min(DAYS.length-1,Math.max(-1,previous.step)):-1;
 const step=options.correct===true?Math.min(DAYS.length-1,curr+1):0, days=DAYS[step];
 return {step,reviewedOn,dueOn:plusDays(reviewedOn,days),days}
}
function wordKey(id){
 const w=own(R.dictionary,id)?R.dictionary[id]:null;
 return w?.text?norm(w.text):null
}
function idsOf(item){
 const ids=[item.wordId,item.word?.wordId,item.word?.id];
 if(item.type==='match-syllable-word')for(const q of item.right||[])ids.push(q.wordId);
 if(item.type==='memory')for(const q of item.cards||[])if(q.kind==='word')ids.push(q.wordId);
 return unique(ids.filter(v=>typeof v==='string'&&wordKey(v)))
}
function reportData(kitIds,store){
 const kits=unique(list(kitIds).filter(k=>typeof k==='string'&&k.length<=160)).map(k=>store?.getKit?.(k)).filter(k=>k?.id&&Array.isArray(k.sheets)).sort((a,b)=>ascii(a.id,b.id));
 const stats=store?.playStats?.()||{},saved=stats.results||{},records=[],reviewed=[];
 for(const kit of kits)for(const sheet of kit.sheets){
  if(typeof sheet?.id!=='string')continue;
  const rec=own(saved,kit.id)&&own(saved[kit.id],sheet.id)?saved[kit.id][sheet.id]:null;
  const at=rec?.sheetId===sheet.id&&dayInput(rec.completedAt)?rec.completedAt:null;
  const done=store?.done?.(kit.id,sheet.id)===true;
  const scope={kitId:kit.id,sheetId:sheet.id,number:sheet.number??null,title:sheet.title||'',at,done};
  if(at)records.push({...scope,mistakes:unique(list(rec.mistakes).filter(w=>typeof w==='string'&&wordKey(w)))});
  if(done)reviewed.push(scope)
 }
 const last=stats.lastTraining, at=last?.at||last?.day;
 const ids=new Set(list(last?.kits));
 if(dayInput(at))for(const kit of kits)if(ids.has(kit.id)){
  const inTraining=list(last.errors).filter(x=>x?.kitId===kit.id&&wordKey(x.wordId)&&kit.sheets.some(s=>s.id===x.sheetId));
  if(!inTraining.length)records.push({kitId:kit.id,sheetId:null,at,done:false,mistakes:[]});
  else {
   const groups=new Map();
   for(const x of inTraining){const words=groups.get(x.sheetId)||[];words.push(x.wordId);groups.set(x.sheetId,words);}
   for(const [sheetId,words] of groups)records.push({kitId:kit.id,sheetId,at,done:false,mistakes:unique(words)});
  }
 }
 const latest=(a,b)=>ascii(b.at||'',a.at||'')||ascii(b.kitId,a.kitId)||(Number(b.number)||0)-(Number(a.number)||0)||ascii(a.sheetId,b.sheetId);
 records.sort(latest);reviewed.sort(latest);
 return {kits,records,reviewed}
}
function latestSheets(kitIds,{store=R.store,limit=10}={}){
 return reportData(kitIds,store).reviewed.slice(0,Math.max(0,Math.min(50,Number.isInteger(limit)?limit:10))).map(x=>({...x}))
}
function recentErrors(records,reviewed,today,reviewState){
 const master=new Map(), latest=new Map(), due=new Map();
 const scope=(k,w)=>k+'\u0000'+w;
 const latestStamp=records[0]?.at;
 for(const x of records)for(const id of x.mistakes){
  const key=wordKey(id), scopeKey=scope(x.kitId,key),v={id,key,kitId:x.kitId,sheetId:x.sheetId,at:x.at};
  if(x.at===latestStamp&&!latest.has(scopeKey))latest.set(scopeKey,v);
  if(x.done&&!master.has(scopeKey)){const day=dayInput(x.at);if(day<=today)master.set(scopeKey,{...v,reviewedOn:day,dueOn:plusDays(day,DAYS[0]),step:0})}
 }
 const known=new Set(reviewed.map(r=>r.kitId)),sheets=new Set(reviewed.map(r=>scope(r.kitId,r.sheetId)));
 // Scheduling stores the originating completed sheet and actual lexical ID.
 // A completed session can overwrite its earlier error list, so an already
 // scheduled item remains repeatable only within a selected, completed sheet.
 // The current worksheet planner still checks eligibility of all resulting items.
 for(const k of known)if(own(reviewState,k))for(const [id,value] of Object.entries(reviewState[k]||{})){
  const key=wordKey(id),mk=scope(k,key),existing=master.get(mk);
  if(!key||!value||!Number.isInteger(value.step)||value.step<0||value.step>=DAYS.length||!existing&&!sheets.has(scope(k,value.sourceSheetId)))continue;
  const fresh=dayInput(value.reviewedOn),deadline=dayInput(value.dueOn);
  if(!fresh||!deadline||existing&&fresh<existing.reviewedOn||fresh>today||deadline!==plusDays(fresh,DAYS[value.step]))continue;
  master.set(mk,{...(existing||{id,key,kitId:k,sheetId:value.sourceSheetId,at:null}),step:value.step,reviewedOn:fresh,dueOn:deadline});
 }
 for(const [k,x] of master)if(x.dueOn<=today)due.set(k,x);
 return {scope,latest,due,nextReviewOn:[...master.values()].map(x=>x.dueOn).filter(d=>d>today).sort(ascii)[0]||null}
}
function packs(activity){
 const items=Array.isArray(activity?.items)?activity.items.filter(x=>x?.id&&x.type===activity.type):[];
 if(!items.length)return [];
 if(activity.type==='syllable-ladder'||activity.type==='reading-chain')return [items];
 if(activity.type==='word-pyramid'){
  const byGroup=new Map();
  for(const x of items){const g=x.group??x.id;if(!byGroup.has(g))byGroup.set(g,[]);byGroup.get(g).push(x)}
  return [...byGroup.values()].filter(g=>g[g.length-1]?.display?.complete===true);
 }
 return items.map(x=>[x])
}
function signature(type,items){
 return JSON.stringify([type,items.map(x=>[
  idsOf(x).map(wordKey),norm(x.word?.text||x.tile?.text||x.target||''),
  Array.isArray(x.parts)?x.parts.map(v=>v==null?null:norm(v)):[],
  Array.isArray(x.choices)?x.choices.map(t=>norm(t.text||t.description||t.picture?.id||'')).sort(ascii):[],
  Array.isArray(x.tiles)?x.tiles.map(t=>norm(t.text)).sort(ascii):[],
  Array.isArray(x.cards)?x.cards.map(t=>norm(t.text||t.description||t.picture?.id||'')).sort(ascii):[],
  Array.isArray(x.passage)?x.passage.map(norm):[],norm(x.question||'')
 ])])
}
function choose(candidates,limit){
 const ordered=candidates.slice(), used=new Set(), byKit=new Map(),counts=new Map(),pairs=new Map();
 for(const x of ordered){if(!byKit.has(x.kitId))byKit.set(x.kitId,[]);byKit.get(x.kitId).push(x)}
 const chosen=[];
 for(let slots=limit;slots>0;){
  const eligible=[];
  for(const [k,q] of byKit){
   const unseen=q.filter(x=>!used.has(x.key));
   const complete=unseen.filter(x=>x.items.length<=slots);
   const possibilities=complete.length?complete:unseen.filter(x=>x.trimmable).map(x=>({...x,items:x.items.slice(0,slots)}));
   if(possibilities.length){
    const lowest=Math.min(...possibilities.map(x=>x.rank));
    const pool=possibilities.filter(x=>x.rank===lowest);
    pool.sort((a,b)=>(pairs.get(a.kitId+'\u0000'+a.sheetId)||0)-(pairs.get(b.kitId+'\u0000'+b.sheetId)||0)||a.order-b.order||ascii(a.sourceKey,b.sourceKey));
    eligible.push(pool[0])
   }
  }
  eligible.sort((a,b)=>a.rank-b.rank||(counts.get(a.kitId)||0)-(counts.get(b.kitId)||0)||a.order-b.order||ascii(a.sourceKey,b.sourceKey));
  const next=eligible[0];if(!next)break;
  chosen.push(next);used.add(next.key);slots-=next.items.length;
  counts.set(next.kitId,(counts.get(next.kitId)||0)+next.items.length);
  const source=next.kitId+'\u0000'+next.sheetId;pairs.set(source,(pairs.get(source)||0)+1);
 }
 return chosen
}
function build(options={}){
 const store=options.store||R.store,makePlan=options.buildSheet||I.buildSheet;
 const type=typeof options.type==='string'?options.type:'any',difficulty=options.difficulty==='normal'?'normal':'easy',mode=options.mode==='parent'?'parent':'solo';
 const purpose=options.purpose==='repeat'?'repeat':'practice',onlyMistakes=options.onlyMistakes===true;
 const limit=Math.max(1,Math.min(10,Number.isInteger(options.limit)?options.limit:10));
 const today=dayInput(options.now??new Date());
 const data=reportData(options.kitIds,store),state=recentErrors(data.records.filter(x=>dayInput(x.at)<=today),data.reviewed,today||'0000-01-01',options.reviewState);
 const plan={version:1,kind:'training',purpose,difficulty,mode,type,onlyMistakes,kitId:null,sheetId:null,kitIds:data.kits.map(k=>k.id),estimatedMinutes:5,
  durationLabel:'Около 5 минут',maxItems:limit,count:0,activities:[],sourceIndex:Object.create(null),notes:[],emptyReason:null,
  latestSheets:data.reviewed.slice(0,10).map(x=>({...x})),review:{scheduleDays:DAYS.slice(),today,nextReviewOn:state.nextReviewOn,dueCount:state.due.size}};
 const fail=(key,note)=>{plan.emptyReason=key;plan.notes=[note];return plan};
 if(!today)return fail('invalid-today','Не удалось определить дату для повторения.');
 if(!data.kits.length)return fail('no-kits','Выберите хотя бы один комплект.');
 if(type!=='any'&&!own(TYPES,type))return fail('unsupported-type','Выберите вид занятия из списка.');
 if(typeof makePlan!=='function')return fail('not-available','Тренировка ещё не загружена.');
 if(purpose==='repeat'&&!data.reviewed.length)return fail('nothing-reviewed','Для повторения нужен хотя бы один пройденный лист.');
 const targets=purpose==='repeat'?state.due:state.latest;
 if(onlyMistakes&&!targets.size)return fail(purpose==='repeat'?'nothing-due':'no-recent-mistakes',purpose==='repeat'?
  'Сегодня нет слов, которые пора повторить.' : 'В последнем завершённом занятии по выбранным комплектам нет записанных слов с ошибками.');
 const sheetScope=new Set(data.reviewed.map(x=>x.kitId+'\u0000'+x.sheetId)),reviewOrder=new Map(data.reviewed.map((s,i)=>[s.kitId+'\u0000'+s.sheetId,i]));
 const candidates=[],seed=String(options.seed??today).slice(0,80), restrict=purpose==='repeat'||options.onlyCompleted===true;
 for(const k of data.kits)for(const sheet of k.sheets){
  if(typeof sheet?.id!=='string')continue;
  const scope=k.id+'\u0000'+sheet.id;
  if(restrict&&!sheetScope.has(scope))continue;
  // Always plan against the live edited sheet. Never substitute dictionary words
  // or replay snapshots that may now fall outside that sheet's letter/structure gate.
  let p;try{p=makePlan(sheet,{difficulty,mode,audioState:options.audioState})}catch{continue}
  for(const a of p?.activities||[]){
   if(!a?.id||!a.blockId||type!=='any'&&a.type!==type)continue;
   if(!own(TYPES,a.type)&&a.type!=='read-aloud')continue;
   for(const items of packs(a)){
    const wordIds=unique(items.flatMap(idsOf)),keys=unique(wordIds.map(wordKey));
    // Some exercises contain several actual answer terms. A mistaken distractor
    // does not qualify the exercise, and a multiword board must be wholly in scope.
    const matching=keys.map(x=>targets.get(state.scope(k.id,x))).filter(Boolean);
    if(onlyMistakes&&(!keys.length||keys.length!==matching.length))continue;
    const sourceKey=k.id+'/'+sheet.id+'/'+a.id+'/'+items[0].id;
    const rank=purpose==='repeat'?(matching.length?Math.min(...matching.map(x=>Math.max(-3650,(Date.parse(x.dueOn)-Date.parse(today))/DAY))):1+Math.min(1000,reviewOrder.get(scope)??1000)):a.type==='read-aloud'?2:0;
    candidates.push({kitId:k.id,sheetId:sheet.id,number:sheet.number??null,sheetTitle:sheet.title||'',activity:a,items,wordIds,matching,
     key:signature(a.type,items),sourceKey,rank,order:hash(seed+'\u0000'+sourceKey),trimmable:a.type==='reading-chain'||a.type==='syllable-ladder'});
   }
  }
 }
 const selected=choose(candidates,limit);
 if(!selected.length)return fail(onlyMistakes?'mistakes-not-on-selected-lessons':candidates.length?'limit-too-short':'no-exercises',
  onlyMistakes?'Подходящих заданий со словами из ошибок нет в текущих листах выбранных комплектов.':candidates.length?'Для этого занятия требуется больше шагов.':'В выбранных комплектах нет подходящих заданий.');
 for(const [i,p] of selected.entries()){
  const source=p.activity,activityId='training-'+i;
  const items=p.items.map((entry,j)=>{
   const itemId=activityId+'-'+j,ids=idsOf(entry), ownIds=ids.length?ids:source.type==='word-pyramid'?p.wordIds:[];
   const sourceTag={kitId:p.kitId,sheetId:p.sheetId,sheetNumber:p.number,sheetTitle:p.sheetTitle,blockId:source.blockId,
    activityId:source.id,itemId:entry.id,wordId:ownIds[0]||null,wordIds:ownIds.slice(),
    matchedMistakes:p.matching.filter(x=>ownIds.some(id=>wordKey(id)===x.key)).map(x=>({wordId:x.id,sheetId:x.sheetId,dueOn:x.dueOn||null}))};
   plan.sourceIndex[itemId]=sourceTag;
   const q={...clone(entry),id:itemId,source:sourceTag};if(p.trimmable){q.step=j+1;q.totalSteps=p.items.length}return q
  });
  const a={...clone(source),id:activityId,items};
  plan.activities.push(a);plan.count+=items.length
 }
 return plan
}
I.training=Object.freeze({types:TYPES,scheduleDays:DAYS,advanceReview,latestSheets,build});
})(window.RW=window.RW||{});