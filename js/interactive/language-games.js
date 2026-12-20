/* E3, К/М. Independent classic-script planner; common E2 gates are mandatory. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const TYPES=Object.freeze({cipher:'decode-word',reading:'read-and-answer'});
const COPY=Object.freeze({
 [TYPES.cipher]:Object.freeze({title:'Зашифрованное слово',instruction:'Смотри на ключ. Замени каждую цифру слогом и выбери получившееся слово.'}),
 [TYPES.reading]:Object.freeze({title:'Прочитай и ответь',instruction:'Прочитай по одному предложению. Потом прочитай вопрос и варианты ответа.'})
});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>Array.isArray(v)?v:v==null?[]:[v];
const literal=x=>String(x??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'');
const norm=x=>literal(x).toLocaleLowerCase('ru');
const simple=x=>typeof x==='string'&&/^[а-яё]+$/iu.test(literal(x));
const identifier=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,40}$/u.test(x)&&x!=='constructor';
const vowels=x=>String(x??'').match(/[аеёиоуыэюя]/giu)?.length||0;
const canonical=x=>String(x??'').normalize('NFC').replace(/\s+/gu,' ').trim();
const lexemes=x=>norm(x).match(/[а-яё]+/giu)||[];
const textKey=x=>lexemes(x).join(' ');
const childText=x=>typeof x==='string'&&x.length>0&&x.length<=4000&&/^[а-яё\u0301\s.,!?:;…—–«»„“”"'()-]+$/iu.test(x)&&lexemes(x).length>0;
const visible=b=>!!b&&!b.hidden&&b.visible!==false&&b.adult!==true&&b.audience!=='adult';
const hash=s=>Array.from(s).reduce((a,c)=>(Math.imul(a^c.codePointAt(0),16777619))>>>0,2166136261);
const uniq=(xs,key)=>[...new Map(xs.map(x=>[key(x),x])).values()];
function mixed(xs,key){const out=xs.slice();let r=hash(key)||1;for(let n=out.length-1;n>0;n--){r=(Math.imul(r,1664525)+1013904223)>>>0;const j=r%(n+1);[out[n],out[j]]=[out[j],out[n]]}return out}
function words(x){
 if(typeof x==='string')return childText(x)?[canonical(x)]:null;
 if(Array.isArray(x)){const a=x.map(words);return a.some(y=>y===null)?null:a.flat();}
 if(x&&typeof x.text==='string'&&x.adult!==true&&x.audience!=='adult'&&x.readBy!=='adult'&&x.role!=='adult')return words(x.text);
 return null
}
function sentences(text){
 const parts=canonical(text).match(/[^.!?…]+(?:[.!?…]+[»”"')]*|$)/gu)||[];
 return parts.map(canonical).filter(childText)
}
function source(sheet,textBlockId,questionBlockId){
 const t=sheet?.blocks?.find(b=>b.id===textBlockId), q=sheet?.blocks?.find(b=>b.id===questionBlockId);
 if(!visible(t)||!visible(q)||t.type!=='text'||q.type!=='question')return null;
 const tc=t.content||{},qc=q.content||{};
 const raw=words(tc.sentences??tc.lines??tc.text), question=words(qc.text??qc.question??qc.prompt);
 if(!raw?.length||question?.length!==1)return null;
 const passage=raw.flatMap(sentences);
 if(!passage.length||passage.length>12)return null;
 return {raw,passage,question:question[0]};
}
function sourceDigest(sheet,textBlockId,questionBlockId){
 const s=source(sheet,textBlockId,questionBlockId);if(!s)return null;
 const normalized=JSON.stringify([s.raw,s.question]);return 'rw1-'+normalized.length+'-'+hash(normalized).toString(16).padStart(8,'0')
}
function includesWords(text,phrase){
 const hay=lexemes(text),needle=lexemes(phrase);
 return needle.length>0&&hay.some((_,i)=>needle.every((w,j)=>hay[i+j]===w))
}
function phoneticParts(x,approve){
 const a=Array.isArray(x?.syllables)?x.syllables.slice():[];
 if(a.length<2||a.length>6||a.map(norm).join('')!==norm(x.text)||!a.every(t=>simple(t)&&vowels(t)===1&&approve(t)))return null;
 return a
}
function asWord(x){return {text:x.text,wordId:x.record?.id||'',stress:x.stress,syllables:Array.isArray(x.syllables)?x.syllables.slice():undefined}}
function build(block,context={}){
 if(!visible(block)||typeof block.id!=='string'||typeof context.approveText!=='function')return null;
 const s=block.interactive||R.languageGameOverrides?.[block.id];
 if(!s||!own(COPY,s.type))return null;
 const difficulty=context.difficulty==='normal'?'normal':'easy',high=difficulty==='normal';
 if(s.difficulty&&s.difficulty!=='both'&&s.difficulty!==difficulty)return null;
 const id=block.id+'/'+s.type, opts=list(s.items).slice(0,high?8:5), items=[];
 if(s.type===TYPES.cipher){
  if(typeof context.isWord!=='function'||typeof context.approveUnit!=='function')return null;
  const local=list(context.material).filter(x=>x&&simple(x.text)&&context.isWord(x)), sheet=list(context.sheetWords).filter(x=>x&&simple(x.text)&&context.isWord(x));
  const usable=xs=>uniq(xs.filter(x=>childText(x.text)&&context.approveText(x.text)&&phoneticParts(x,context.approveUnit)),x=>norm(x.text));
  const lookup=(xs,ref)=>xs.find(x=>x.record?.id===ref)||xs.find(x=>simple(ref)&&norm(x.text)===norm(ref));
  for(const [j,d] of opts.entries()){
   if(!d||typeof d!=='object')continue;
   const targets=usable(d.source==='sheet'?sheet:local);
   const target=lookup(targets,d.wordId||d.text);
   if(!target)continue;
   const base=phoneticParts(target,context.approveUnit),keySyllables=uniq(base,norm);
   // A run of one repeated syllable has no code to distinguish; leave it to E2 assembly.
   if(keySyllables.length<2)continue;
   const approved=usable([...local,...sheet]).filter(x=>norm(x.text)!==norm(target.text));
   const authored=list(d.choices);
   const specified=authored.map(x=>lookup(approved,x));
   if(authored.length&&(specified.some(x=>!x)||new Set(specified.map(x=>norm(x.text))).size!==specified.length))continue;
   const scored=(authored.length?specified:approved).filter(w=>phoneticParts(w,context.approveUnit).length===base.length)
    .map((x,i)=>({x,i,score:phoneticParts(x,context.approveUnit).filter(t=>base.some(a=>norm(t)===norm(a))).length+(norm(x.text)[0]===norm(target.text)[0]?1:0)}));
   scored.sort((a,b)=>high?b.score-a.score||a.i-b.i:a.score-b.score||a.i-b.i);
   const distractors=scored.slice(0,high?3:1).map(z=>z.x);
   if(!distractors.length)continue;
   const seed=id+'-'+j, extra=uniq(distractors.flatMap(x=>phoneticParts(x,context.approveUnit)),norm).filter(t=>!keySyllables.some(x=>norm(t)===norm(x)));
   const values=high?[...keySyllables,...extra.slice(0,2)]:keySyllables;
   const legend=mixed(values,seed+':keys').map((syllable,i)=>({symbol:String(i+1),syllable}));
   const code=base.map(syl=>legend.find(x=>norm(x.syllable)===norm(syl)).symbol);
   const choices=[target,...distractors].map((x,i)=>({id:seed+'-'+i,...asWord(x)}));
   items.push({id:seed,type:TYPES.cipher,legend,code,choices:mixed(choices,seed+':answers:'+difficulty),answerId:choices[0].id,wordId:target.record?.id||''});
  }
 }
 if(s.type===TYPES.reading){
  for(const [j,d] of opts.entries()){
   if(!d||typeof d!=='object'||d.textBlockId!==block.id)continue;
   const src=source(context.sheet,d.textBlockId,d.questionBlockId);
   if(!src||d.reviewedSource!==sourceDigest(context.sheet,d.textBlockId,d.questionBlockId))continue;
   if(!src.passage.every(x=>childText(x)&&context.approveText(x))||!childText(src.question)||!context.approveText(src.question))continue;
   const options=list(d.options);
   if(options.length<2||options.length>3||options.some(alt=>!identifier(alt?.id)||!childText(alt?.text)||alt.text.length>120||!context.approveText(alt.text)))continue;
   if(new Set(options.map(a=>a.id)).size!==options.length||new Set(options.map(a=>textKey(a.text))).size!==options.length)continue;
   const correct=options.find(a=>a.id===d.correctId),jEvidence=d.evidenceSentence;
   if(!correct||!Number.isInteger(jEvidence)||jEvidence<0||jEvidence>=src.passage.length||!includesWords(src.passage[jEvidence],correct.text))continue;
   // An actually stated alternative in the supporting sentence is deemed
   // ambiguous unless the worksheet author writes a less ambiguous item.
   const others=options.filter(a=>a.id!==d.correctId);
   if(others.some(a=>includesWords(src.passage[jEvidence],a.text)))continue;
   const seed=id+'-'+j, prepared=[correct,...others.slice(0,high?2:1)].map((a,i)=>({id:seed+'-'+i,text:canonical(a.text)}));
   items.push({id:seed,type:TYPES.reading,passage:src.passage.slice(),question:src.question,choices:mixed(prepared,seed+':answers:'+difficulty),answerId:prepared[0].id,evidenceSentence:jEvidence});
  }
 }
 return items.length?{id,blockId:block.id,type:s.type,...COPY[s.type],items}:null;
}
function recognizes(item){return !!item&&own(COPY,item.type)}
function check(item,reply){
 if(!recognizes(item))return false;
 if(typeof reply==='string')return reply===item.answerId;
 return item.type===TYPES.reading&&reply?.readCount===item.passage.length&&reply.choiceId===item.answerId
}
function readPage(item,index){
 if(item?.type!==TYPES.reading||!Array.isArray(item.passage)||!item.passage.length||!Number.isInteger(index)||index<0||index>=item.passage.length)return null;
 return {text:item.passage[index],index,total:item.passage.length,atStart:index===0,atEnd:index===item.passage.length-1,label:'Предложение '+(index+1)+' из '+item.passage.length}
}
I.languageGames=Object.freeze({types:TYPES,copy:COPY,build,recognizes,check,readPage,sourceDigest});
})(window.RW=window.RW||{});