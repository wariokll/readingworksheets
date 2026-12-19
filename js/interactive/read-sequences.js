/* E3, Б/Л/Н: read-only sequences over the approved, current printed block. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const TYPES=Object.freeze({ladder:'syllable-ladder',pyramid:'word-pyramid',chain:'reading-chain'});
const COPY=Object.freeze({
 [TYPES.ladder]:Object.freeze({title:'Слоги-лесенка',instruction:'Прочитай слог вслух и нажми «Прочитал», чтобы шагнуть выше.'}),
 [TYPES.pyramid]:Object.freeze({title:'Слова-пирамидка',instruction:'Читай слоги по порядку. На последней ступеньке произнеси слово целиком.'}),
 [TYPES.chain]:Object.freeze({title:'Чтение по цепочке',instruction:'Прочитай слово вслух. Продолжай в своём темпе.'})
});
const literal=x=>String(x??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'');
const norm=x=>literal(x).toLocaleLowerCase('ru');
const vowelCount=x=>String(x??'').match(/[аеёиоуыэюя]/giu)?.length||0;
const isToken=x=>typeof x==='string'&&/^[а-яё]+$/iu.test(literal(x));
const safeRole=(r)=>r==='word'?'word':r==='unit'?'unit':'any';
function partsOf(x,approve){
 const syllables=Array.isArray(x?.syllables)?x.syllables.slice():[];
 if(!syllables.length||syllables.length>8||syllables.map(norm).join('')!==norm(x.text))return [];
 if(!syllables.every(t=>isToken(t)&&vowelCount(t)===1&&approve(t)))return [];
 return syllables;
}
function stressOf(x){return Number.isInteger(x?.stress)&&x.stress>=0&&x.stress<vowelCount(x.text)?x.stress:null}
function mark(t,idx){
 if(!Number.isInteger(idx))return t;
 let n=-1;
 return literal(t).replace(/[аеёиоуыэюя]/giu,c=>++n===idx&&c.toLocaleLowerCase('ru')!=='ё'?c+'\u0301':c);
}
function getType(b,stage,difficulty){
 const requested=b.interactive;
 if(requested){
  if(!Object.prototype.hasOwnProperty.call(COPY,requested.type))return null;
  if(requested.difficulty&&requested.difficulty!=='both'&&requested.difficulty!==difficulty)return null;
  return requested.type;
 }
 if(b.type==='ladder')return TYPES.ladder;
 if(b.type==='pyramid')return TYPES.pyramid;
 if(b.type==='chain')return TYPES.chain;
 // Classic worksheet schema has no native pyramid blocks in generated later kits.
 // Columns in those kits are the natural place to grow the words already printed.
 if(b.type==='columns'&&stage>=4)return TYPES.pyramid;
 return null;
}
function stepsLadder(material,approve,cap){
 const steps=[];
 for(const x of material){
  const syllables=(safeRole(x.role)==='unit'||vowelCount(x.text)===1)&&isToken(x.text)&&vowelCount(x.text)===1&&approve(x.text)?[x.text]:partsOf(x,approve);
  for(const p of syllables){
   steps.push({tile:{text:p},display:{kind:'syllable',parts:[p],complete:true},spoken:p});
   if(steps.length===cap)return steps;
  }
 }
 return steps;
}
function stepsChain(material,isWord,cap){
 return material.filter(x=>isToken(x.text)&&isWord(x)).slice(0,cap).map(x=>{
  const stress=stressOf(x), text=x.text;
  const wordId=x.record?.id||'';
  return {tile:{text:vowelCount(text)>1?mark(text,stress):text,syllables:x.syllables,stress},wordId,display:{kind:'word',parts:[text],complete:true},spoken:literal(text)};
 });
}
function chooseGroups(groups,cap){
 // Preserve original word order. Fit the largest number of *whole* pyramids
 // (and then steps) without cutting a word before its last step.
 const best=Array.from({length:cap+1},()=>null);best[0]=[];
 for(const g of groups)for(let k=cap;k>=g.parts.length;k--){
  const prev=best[k-g.parts.length];if(!prev)continue;
  const candidate=prev.concat(g);
  if(!best[k]||candidate.length>best[k].length)best[k]=candidate;
 }
 let pick=[];
 for(const p of best)if(p&&p.length>=pick.length)pick=p;
 return pick;
}
function stepsPyramid(material,approve,isWord,cap){
 const groups=[],seen=new Set();
 for(const x of material){
  const key=norm(x.text);if(!isWord(x)||!isToken(x.text)||seen.has(key))continue;
  const parts=partsOf(x,approve);
  if(parts.length<2||parts.length>cap)continue;
  seen.add(key);groups.push({x,parts});
  if(groups.length>=32)break;
 }
 return chooseGroups(groups,cap).flatMap(({x,parts},group)=>parts.map((_t,i)=>{
  const prefix=parts.slice(0,i+1), complete=i+1===parts.length;
  const stress=stressOf(x), wordId=complete?x.record?.id||'':'';
  return {wordId, group, rung:i+1, rungs:parts.length,
   // A prefix is represented as discrete syllables and an explicit continuation,
   // never as a standalone displayed lexical word, addressable wordId, or spoken word.
   tile:{text:complete?mark(x.text,stress):prefix.join(' · ')+' · …',syllables:complete?parts:undefined,stress:complete?stress:null},
   display:{kind:complete?'word':'parts',parts:prefix,complete},
   spoken:complete?literal(x.text):''
  };
 }));
}
function build(block,context={}){
 if(!block||typeof block.id!=='string'||block.hidden||block.visible===false)return null;
 const difficulty=context.difficulty==='normal'?'normal':'easy', cap=difficulty==='normal'?8:5;
 const type=getType(block,Number(context.stage)||0,difficulty);if(!type)return null;
 if(!Array.isArray(context.material)||typeof context.isWord!=='function'||typeof context.approveUnit!=='function')return null;
 const material=context.material.filter(x=>x&&isToken(x.text));if(!material.length)return null;
 const approve=context.approveUnit, isWord=context.isWord;
 const steps=type===TYPES.ladder?stepsLadder(material,approve,cap):type===TYPES.chain?
  stepsChain(material,isWord,cap):stepsPyramid(material,approve,isWord,cap);
 if(!steps.length||type!==TYPES.ladder&&steps.length<2)return null;
 const id=block.id+'/'+type;
 const items=steps.map((s,i)=>({...s,id:id+'-'+i,type,readOnly:true,step:i+1,totalSteps:steps.length,tile:{...s.tile,id:id+'-tile-'+i}}));
 return {id,blockId:block.id,type,title:COPY[type].title,instruction:COPY[type].instruction,items};
}
function recognizes(item){return !!item&&item.readOnly===true&&Object.prototype.hasOwnProperty.call(COPY,item.type)}
function check(item,reply){return recognizes(item)&&reply===true}
I.readSequences=Object.freeze({types:TYPES,copy:COPY,build,recognizes,check});
})(window.RW=window.RW||{});