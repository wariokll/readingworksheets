/* Offline E2 exercise planner. It never writes to the worksheet, dictionary or progress. */
(function(R){
'use strict';
const API=R.interactive=R.interactive||{};
const TYPES=Object.freeze({
 assemble:'assemble-word',picture:'picture-to-word',fill:'fill-syllable',
 match:'match-syllable-word',strike:'strike-syllable',read:'read-aloud'
});
const INSTRUCTIONS={
 [TYPES.assemble]:'Собери слово из слогов.',
 [TYPES.picture]:'Выбери слово к картинке.',
 [TYPES.fill]:'Выбери пропущенный слог.',
 [TYPES.match]:'Соедини каждый первый слог со словом.',
 [TYPES.strike]:'Отметь все такие же слоги.',
 [TYPES.read]:'Прочитай вслух и нажми «Прочитал».'
};
const names={syllables:TYPES.assemble,'picture-word':TYPES.picture,match:TYPES.match};
const V=/[аеёиоуыэюя]/giu, WORD=/^[а-яё]+$/iu;
const fields=['tokens','wordIds','words','syllables','letters','rows','columns','sentences','lines','text','items','choices','options','left','right'];
const seen=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>Array.isArray(v)?v:v==null?[]:[v];
const norm=v=>String(v??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'').toLocaleLowerCase('ru');
const literal=v=>String(v??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'');
const num=v=>typeof v==='number'?v:Number(/^kit-(\d+)$/u.exec(String(v))?.[1]||0);
const uniq=(xs,key)=>[...new Map(xs.map(x=>[key(x),x])).values()];
const vowelCount=v=>String(v??'').match(V)?.length||0;
const isAdult=x=>x?.adult===true||x?.audience==='adult'||x?.role==='adult'||x?.readBy==='adult';
const mediaOk=v=>typeof v==='string'&&(/^[a-z0-9][a-z0-9_-]{0,80}$/iu.test(v)||/^(?:img\/)?[\p{L}\d][\p{L}\d._-]{0,90}\.svg$/iu.test(v)&&!v.includes('..'));
const pseudoId=(str)=>Array.from(str).reduce((a,c)=>(Math.imul(a,31)+c.codePointAt(0))>>>0,2166136261);
function mixed(xs,key){const out=xs.slice();let r=pseudoId(key)||1;for(let n=out.length-1;n>0;n--){r=(Math.imul(r,1664525)+1013904223)>>>0;const j=r%(n+1);[out[n],out[j]]=[out[j],out[n]]}return out}
function bool(v){return v===true}
function ref(v,role,dict,lex){
 if(typeof v==='string'){
  if(seen(dict,v)){const e=dict[v];return [{...e,text:e.text,key:norm(e.text),role,record:e}]}
  return (v.match(/[а-яё]+(?:\u0301[а-яё]*)*/giu)||[]).map(t=>{
   const e=lex.get(norm(t))?.[0];return {...e,text:t,key:norm(t),role,record:e||null}
  });
 }
 if(v&&typeof v==='object'){
  if(v.wordId!=null)return seen(dict,v.wordId)?ref(v.wordId,role,dict,lex):[];
  if(typeof v.syllable==='string')return ref(v.syllable,'unit',dict,lex);
  if(typeof v.letter==='string')return ref(v.letter,'unit',dict,lex);
  if(typeof v.text==='string'){
   const r=ref(v.text,role,dict,lex);
   if(r.length===1&&WORD.test(norm(v.text))&&Array.isArray(v.syllables))return [{...r[0],syllables:v.syllables,stress:v.stress,inline:true}];
   return r
  }
 }
 return [];
}
function tokens(content,dict,lex){
 const out=[];
 function walk(x,role){
  if(x==null||isAdult(x))return;
  if(Array.isArray(x)){x.forEach(v=>walk(v,role));return}
  if(typeof x==='string'||typeof x==='object'&&('wordId'in x||'syllable'in x||'letter'in x||typeof x.text==='string')){
   out.push(...ref(x,role,dict,lex));return
  }
  if(typeof x==='object')for(const k of fields)if(seen(x,k))walk(x[k],k==='syllables'||k==='letters'?'unit':k==='wordIds'||k==='words'?'word':role)
 }
 // Do not infer machine answers or student text from adult instructions.
 for(const k of fields)if(seen(content,k))walk(content[k],k==='syllables'||k==='letters'?'unit':k==='wordIds'||k==='words'?'word':'any');
 return out;
}
function buildSheet(sheet,opts={}){
 if(!sheet||typeof sheet.id!=='string'||!Array.isArray(sheet.blocks))throw new Error('Лист не найден.');
 const difficulty=opts.difficulty==='normal'?'normal':'easy',mode=opts.mode==='solo'?'solo':'parent';
 const harder=difficulty==='normal', notes=[],dict=R.dictionary||{},lex=new Map(),horizon=num(sheet.sourceKitId||sheet.kitId);
 const unit=Number(sheet.unit)||0;
 for(const d of Object.values(dict))if(d?.text&&WORD.test(norm(d.text))){
  const k=norm(d.text);if(!lex.has(k))lex.set(k,[]);lex.get(k).push(d)
 }
 // Explicit first-lesson gates on seed entries take precedence over author aliases.
 const gateRec=r=>{
  const k=num(r.kit||r.firstKit),u=Number(r.unit||r.firstUnit)||0;
  return !k||!horizon||k<horizon||k===horizon&&(!u||!unit||u<=unit)
 };
 const known=v=>seen(dict,v)?dict[v]:null;
 function fromRef(v,role){return ref(v,role,dict,lex)[0]||null}
 const cache=new Map();
 function allowed(x,block){
  if(!x||!WORD.test(x.key)||(!x.inline&&x.record&&!gateRec(x.record)))return false;
  const seed=lex.get(x.key)?.find(d=>num(d.kit)&&Number(d.unit));
  if(seed&&!gateRec(seed))return false;
  if(!R.validator?.validateSheet)return false;
  const content=x.inline?{tokens:[{text:x.text,syllables:x.syllables,stress:x.stress}]}:
   x.record?{tokens:[{text:x.text,syllables:x.syllables,stress:x.stress,syllableTypes:x.syllableTypes}]}:{tokens:[x.text]};
  const b={id:'play-content',type:block?.type==='warmup'?'warmup':'columns',content};
  const key=JSON.stringify([b.type,content]);
  if(!cache.has(key)){const report=R.validator.validateSheet({...sheet,blocks:[b]},x.record?[x.record]:[],{edited:false});
   // Only the token-level errors here, never a printable layout/cadence issue.
   cache.set(key,!report.issues.some(e=>e.blockId===b.id&&e.severity==='error'))}
  return cache.get(key);
 }
 const blocks=sheet.blocks.filter(b=>b&&!b.hidden&&b.visible!==false&&!isAdult(b)&&!['parentTip','selfAssessment','picture','question'].includes(b.type));
 const byBlock=new Map(blocks.map(b=>[b.id,tokens(b.content||{},dict,lex).filter(x=>allowed(x,b))]));
 const relevant=opts.onlyBlockId?blocks.filter(b=>b.id===opts.onlyBlockId):blocks;
 const all=blocks.flatMap(b=>byBlock.get(b.id)||[]), readOnly=[];
 const pickTypes=new Set(['game','new','warmup','columns','ladder','pyramid','chain','text']);
 const external=uniq(Object.values(dict).filter(d=>num(d.kit)&&Number(d.unit)&&gateRec(d)&&horizon).map(e=>({...e,text:e.text,key:norm(e.text),record:e,role:'word'})),x=>x.key);
 const wordLike=x=>x&&x.role!=='unit'&&x.key.length>=2&&!['call','vowel','syllable'].includes(x.record?.category)&&!(lex.get(x.key)||[]).some(e=>e.category==='call');
 const split=x=>Array.isArray(x?.syllables)&&x.syllables.length>=2&&x.syllables.map(norm).join('')===x.key?x.syllables:null;
 const byText=(a,v)=>a.find(x=>x.key===norm(v));
 const blockWords=b=>uniq((byBlock.get(b.id)||[]).filter(wordLike),x=>x.key);
 const basicPool=b=>uniq(all.filter(x=>wordLike(x)&&allowed(x,b)),x=>x.key);
 const wordLabel=x=>({id:x.record?.id||'',text:x.text,syllables:split(x),stress:x.stress});
 const canonicalSyllables=(xs,b)=>{
  const raw=xs.flatMap(x=>x.role==='unit'||x.record?.category==='syllable'?[x.text]:Array.isArray(x.syllables)?x.syllables:[]);
  return uniq(raw.map(x=>fromRef(x,'unit')).filter(x=>x&&vowelCount(x.text)===1&&allowed(x,b)),x=>x.key).map(x=>x.text)
 };
 function image(w){
  const original=R.art?.forWord(w.record?.id,w.key);
  const key=w.image||(lex.get(w.key)||[]).find(x=>x.image&&gateRec(x))?.image||original?.src;
  if(!mediaOk(key))return null;
  const id=key.replace(/^img\//u,'').replace(/\.svg$/iu,'');
  const alt=R.art?.meta(key)?.alt||R.imageMeta?.[id]?.alt||w.imageAlt||w.text;
  return {id,src:key,alt};
 }
 function rank(a,b,w){const score=x=>(x.key[0]===w.key[0]?4:0)+(x.key.length===w.key.length?3:0)-(Math.abs(x.key.length-w.key.length));return harder?score(b)-score(a):score(a)-score(b)}
 function tiles(xs,id){return xs.map((text,i)=>({id:id+'-'+i,text}))}
 function target(b,d){
  if(!d)return null;const p=d.wordId?known(d.wordId):null;
  if(d.wordId&&!p)return null;return byText(d.source==='sheet'?basicPool(b):blockWords(b),p?.text||d.text||'')
 }
 function make(type,b,d={},seq=0){
  const id=b.id+'-'+type+'-'+seq,L=blockWords(b),primary=target(b,d);
  if(!(byBlock.get(b.id)||[]).length||(d.wordId||d.text)&&!primary)return null;
  const primaryWords=primary?[primary]:L;
  const near=basicPool(b), units=canonicalSyllables(harder?all.concat(external):all,b);
  if(type===TYPES.assemble){
   const w=primaryWords.filter(x=>split(x)&&split(x).length<=(harder?5:3))[primary?0:seq];if(!w)return null;
   const expected=split(w);if(!expected.every(t=>allowed(fromRef(t,'unit'),b)))return null;const extra=harder?units.find(t=>!expected.some(x=>norm(x)===norm(t))):null;
   let options=mixed(tiles(extra?[...expected,extra]:expected,id),id);
   if(options.length>1&&options.slice(0,expected.length).every((x,i)=>norm(x.text)===norm(expected[i]))&&new Set(options.map(x=>norm(x.text))).size>1)options=options.slice(1).concat(options[0]);
   return {id,type,word:wordLabel(w),wordId:w.record?.id||'',tiles:options,expected:expected.slice()};
  }
  if(type===TYPES.picture){
   const w=primaryWords.filter(x=>image(x))[primary?0:seq];if(!w)return null;
   const picture=image(w),pool=uniq([...L,...near,...external.filter(x=>allowed(x,b)&&wordLike(x))],x=>x.key);
   const other=pool.filter(x=>x.key!==w.key&&(x.key[0]===w.key[0]||x.key.length===w.key.length)&&image(x)?.id!==picture.id).sort((a,b)=>rank(a,b,w));
   if(other.length<2)return null;const selected=[w,...other.slice(0,harder?3:2)],selectedTiles=selected.map((x,i)=>({id:id+'-'+i,text:x.text,wordId:x.record?.id||'',syllables:split(x),stress:x.stress}));
   return {id,type,picture,choices:mixed(selectedTiles,id),answerId:selectedTiles[0].id,wordId:w.record?.id||''};
  }
  if(type===TYPES.fill){
   // A parent may write blank parts in a printed game item; the typed word reference must
   // still be present on the same worksheet and pass this block's letter/structure gate.
   const field=(byBlock.get(b.id)||[]).filter(x=>x.role==='unit'||vowelCount(x.text)===1);
   const validHints=field.length?field.map(x=>x.text):[];
   const w=primaryWords.filter(x=>split(x))[primary?0:seq];if(!w)return null;
   const p=split(w),index=Number.isInteger(d.index)?d.index:(harder?seq%p.length:p.length-1);
   if(index<0||index>=p.length)return null;
   const answer=p[index];if(!allowed(fromRef(answer,'unit'),b))return null;
   const variants=uniq([...validHints,...units],norm).filter(x=>{if(norm(x)===norm(answer)||list(d.exclude).some(e=>norm(e)===norm(x)))return false;
    const alternative=p.map((t,i)=>norm(i===index?x:t)).join('');
    // Never mark an equally valid completion from the known vocabulary as wrong.
    return !(lex.get(alternative)||[]).some(e=>gateRec(e)&&allowed({...e,key:alternative,record:e},b))
   });
   if(!variants.length)return null;
   const ans=tiles([answer,...variants.slice(0,harder?3:2)],id),parts=p.map((t,i)=>i===index?null:t);
   if(parts.some(t=>t!==null&&!allowed(fromRef(t,'unit'),b)))return null;
   return {id,type,word:wordLabel(w),wordId:w.record?.id||'',parts,choices:mixed(ans,id),answerId:ans[0].id};
  }
  if(type===TYPES.match){
   let usable=(d.source==='sheet'?near:L).filter(x=>split(x)&&allowed(fromRef(x.syllables[0],'unit'),b));if(primary){if(!split(primary)||!allowed(fromRef(primary.syllables[0],'unit'),b))return null;usable=[primary,...usable.filter(x=>x.key!==primary.key)]}
   usable=uniq(mixed(usable,id),x=>norm(x.syllables?.[0])).slice(0,harder?4:2);if(usable.length<2)return null;
   const left=tiles(usable.map(x=>x.syllables[0]),id+'-l'),right=usable.map((w,i)=>({id:id+'-r-'+i,text:w.text,wordId:w.record?.id||'',syllables:split(w),stress:w.stress}));
   return {id,type,left:mixed(left,id+'l'),right:mixed(right,id+'r'),pairs:left.map((x,i)=>({leftId:x.id,rightId:right[i].id}))};
  }
  if(type===TYPES.strike){
   let row=(byBlock.get(b.id)||[]).flatMap(x=>x.role==='unit'||vowelCount(x.text)===1?[x.text]:x.syllables||[]).filter(t=>allowed(fromRef(t,'unit'),b));
   if(row.length<2)return null;
   const match=bool(d.caseSensitive)?literal:norm,distinct=uniq(row,match);if(distinct.length<2)return null;
   let needle=typeof d.target==='string'?distinct.find(t=>match(t)===match(d.target)):distinct[seq%distinct.length];
   if(!needle)return null;
   // Reuse existing print occurrences; do not combine this activity with other letter types.
   row=row.slice(0,harder?12:7);if(!row.some(x=>match(x)===match(needle))||!row.some(x=>match(x)!==match(needle)))return null;
   const options=tiles(row,id);
   return {id,type,target:needle,tiles:options,answerIds:options.filter(x=>match(x.text)===match(needle)).map(x=>x.id)};
  }
  return null;
 }
 function configured(b){
  const c=b.interactive;if(!c||typeof c!=='object'||!seen(INSTRUCTIONS,c.type)||c.type===TYPES.read||c.difficulty&&c.difficulty!=='both'&&c.difficulty!==difficulty)return null;
  return {type:c.type,items:Array.isArray(c.items)?c.items.slice(0,8):[]};
 }
 const activities=[],registered=new Set();
 function add(b,type,items,instruction=INSTRUCTIONS[type]){
  if(!items.length||activities.length>=6)return false;
  const key=b.id+'/'+type;if(registered.has(key))return false;
  registered.add(key);activities.push({id:key,blockId:b.id,type,instruction,items:items.slice(0,8)});
  return true;
 }
 function generate(b,type,items){
  const spec=items?.length?items: Array.from({length:harder?8:5},()=>({}));
  const generated=spec.map((d,i)=>d&&typeof d==='object'&&!Array.isArray(d)?make(type,b,d,i):null).filter(Boolean);
  return uniq(generated,x=>JSON.stringify([x.word?.text,x.picture?.id,x.parts||null,x.expected||null,x.target||null,x.left?.map(t=>t.text).sort(),x.right?.map(t=>t.text).sort()]));
 }
 for(const b of relevant){
  const lg=API.languageGames?.build(b,{sheet,difficulty,stage:horizon,material:byBlock.get(b.id)||[],sheetWords:basicPool(b),isWord:wordLike,approveUnit:t=>allowed(fromRef(t,'unit'),b),approveText:t=>{const ts=tokens({text:t},dict,lex);return !!ts.length&&ts.every(x=>allowed(x,b))}});
  if(lg&&add(b,lg.type,lg.items,lg.instruction))continue;
  const seq=API.readSequences?.build(b,{difficulty,material:byBlock.get(b.id)||[],isWord:wordLike,approveUnit:t=>allowed(fromRef(t,'unit'),b),stage:horizon});
  if(seq&&add(b,seq.type,seq.items,seq.instruction))continue;
  const choice=API.wordChoice?.build(b,{difficulty,material:byBlock.get(b.id)||[],sheetWords:basicPool(b),sheetMaterial:all.filter(x=>allowed(x,b)),isWord:wordLike,media:image,approveUnit:t=>allowed(fromRef(t,'unit'),b)});
  if(choice&&add(b,choice.type,choice.items,choice.instruction))continue;
  const pg=API.pictureGames?.build(b,{difficulty,material:byBlock.get(b.id)||[],sheetWords:basicPool(b),sheetMaterial:all.filter(x=>allowed(x,b)),eligibleImageWords:()=>external.filter(x=>allowed(x,b)&&image(x)),isWord:wordLike,media:image,artMeta:R.art?.meta,approveUnit:t=>allowed(fromRef(t,'unit'),b),stage:horizon}); 
  if(pg&&add(b,pg.type,pg.items,pg.instruction))continue;
  const heard=API.listen?.build(b,{stage:horizon,difficulty,material:byBlock.get(b.id)||[],sheetMaterial:all.filter(x=>allowed(x,b)),approveUnit:t=>allowed(fromRef(t,'unit'),b),audioState:opts.audioState});
  if(heard&&add(b,heard.type,heard.items,heard.instruction))continue;
  const cfg=configured(b);
  if(cfg){if(add(b,cfg.type,generate(b,cfg.type,cfg.items)))continue;
   notes.push('Задание изменилось: готовая настройка больше не подходит этому блоку.')}
  const old=names[b.content?.gameType]||b.content?.gameType;
  const auto=b.type==='game'?[old,TYPES.strike,TYPES.match,TYPES.fill,TYPES.assemble,TYPES.picture]:
   ['columns','ladder','chain','new','text'].includes(b.type)?[TYPES.picture,TYPES.assemble,TYPES.fill,TYPES.match,TYPES.strike]:
   b.type==='warmup'?[TYPES.strike]:[];
  for(const type of uniq(auto.filter(t=>seen(INSTRUCTIONS,t)),x=>x)){
   if(add(b,type,generate(b,type)))break
  }
  if(pickTypes.has(b.type))readOnly.push(b);
 }
 // Very early leaf: the printed A/А/А does not contain a matching-syllable or word exercise.
 // A plainly labelled read-aloud is useful and needs no fake distractor or sound availability.
 for(const b of readOnly){
  if(activities.length>=Math.min(3,relevant.length)||activities.some(a=>a.blockId===b.id))continue;
  const rec=byBlock.get(b.id)||[];
  const items=rec.slice(0,harder?8:5).map((w,i)=>({id:b.id+'-read-'+i,type:TYPES.read,readOnly:true,tile:{id:b.id+'-t-'+i,text:w.text},wordId:w.record?.id||''}));
  add(b,TYPES.read,items)
 }
 if(!activities.length)notes.push('В этом блоке пока нет материала, который можно показать без новых букв или слогов.');
 else if(activities.length<3||activities.some(a=>a.items.length<5))notes.push('Короткая практика: показываем только знакомый материал, без новых слов и букв.');
 return {version:1,kitId:sheet.kitId,sheetId:sheet.id,difficulty,mode,activities,notes:[...new Set(notes)]};
}
function check(item,reply){
 if(API.readSequences?.recognizes(item))return API.readSequences.check(item,reply);
 if(API.wordChoice?.recognizes(item))return API.wordChoice.check(item,reply);
 if(API.pictureGames?.recognizes(item))return API.pictureGames.check(item,reply);
 if(API.languageGames?.recognizes(item))return API.languageGames.check(item,reply);
 if(API.listen?.recognizes(item))return API.listen.check(item,reply);
 if(!item||!seen(INSTRUCTIONS,item.type))return false;
 if(item.type===TYPES.read)return reply===true;
 if(item.type===TYPES.picture||item.type===TYPES.fill)return typeof reply==='string'&&reply===item.answerId;
 if(item.type===TYPES.assemble){
  if(!Array.isArray(reply)||reply.length!==item.expected.length||new Set(reply).size!==reply.length)return false;
  return reply.every((id,i)=>norm(item.tiles.find(t=>t.id===id)?.text)===norm(item.expected[i]));
 }
 if(item.type===TYPES.strike){
  return Array.isArray(reply)&&new Set(reply).size===reply.length&&reply.length===item.answerIds.length&&reply.every(id=>item.answerIds.includes(id));
 }
 if(item.type===TYPES.match){
  return Array.isArray(reply)&&reply.length===item.pairs.length&&item.pairs.every(p=>reply.some(q=>q?.leftId===p.leftId&&q?.rightId===p.rightId));
 }
 return false
}
function plan(kitId,sheetId,options){
 const sheet=R.store?.getSheet(kitId,sheetId);
 if(!sheet)throw new Error('Лист не найден.');
 return buildSheet(sheet,options)
}
function validateDataset(kits=R.kits){
 const issues=[],types={},res={sheets:0,activities:0,items:0,types,issues,ok:true};
 const all=Array.isArray(kits)?kits:Object.values(kits||{});
 for(const k of all)for(const s of k?.sheets||[]){
  res.sheets++;
  for(const difficulty of ['easy','normal']){
   const p=buildSheet(s,{difficulty});
   if(!p.activities.length)issues.push({kitId:k.id,sheetId:s.id,difficulty,code:'empty-session'});
   for(const a of p.activities){res.activities++;res.items+=a.items.length;types[a.type]=(types[a.type]||0)+a.items.length}
  }
 }
 res.ok=issues.length===0;return res
}
Object.assign(API,{types:TYPES,buildSheet,plan,check,validateDataset});
})(window.RW=window.RW||{});