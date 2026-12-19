/* П. A pure planner; the caller owns opt-in, voice lifecycle and playback. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{}, TYPE='listen-sound';
const SIMPLE=/^[аоуыиэ]$/u, ONSET=/^[мнлрсзвфпбтдкгх]$/u;
// И is fine in isolation. After a consonant it changes the sound (МИ ≠ [м]).
const CV=/^[мнлрсзвфпбтдкгх][аоуыэ]$/u;
const TITLE='Звуки на слух', INSTRUCTION='Нажми «Послушать», затем выбери букву.';
const norm=t=>typeof t==='string'?t.normalize('NFC').toLowerCase().replace(/([ауоыиэ])\u0301/gu,'$1'):'';
const unique=xs=>Array.from(new Set(xs));
const available=s=>s?.enabled===true && s.speechAvailable===true;
function samples(x,allow){
 if(!x||x.adult===true||x.role==='adult'||x.audience==='adult'||x.readBy==='adult')return [];
 const w=norm(x.text);
 if(!w||!allow(w))return [];
 // Contradictory source metadata must not turn a closed/clustered word into a
 // sequence of spurious simple syllables, even if a custom gate trusts its types.
 const kinds=x.syllableTypes??x.record?.syllableTypes;
 if(kinds!=null&&(!Array.isArray(kinds)||kinds.some(k=>!['vowel','cv','open','direct','v','г','сг'].includes(k))))return [];
 const given=x.syllables??x.record?.syllables;
 if(given!=null&&(!Array.isArray(given)||!given.length||!given.every(s=>typeof s==='string'&&s.length>0)||given.map(norm).join('')!==w))return [];
 if(SIMPLE.test(w)||CV.test(w))return !given||given.length===1?[w]:[];
 if(!given||given.length<2)return [];
 const parts=given.map(norm);
 // Never play a reduced vowel extracted from a polysyllabic word. Only
 // independently pronounceable, unambiguously hard CV syllables are used.
 return parts.every(p=>CV.test(p)&&allow(p))?parts:[];
}
function build(block,context={}){
 const {stage,difficulty,material,sheetMaterial,approveUnit:allow,audioState}=context;
 if(!available(audioState)||!Number.isInteger(stage)||stage<1||stage>4||
    !block||typeof block.id!=='string'||!block.id||block.hidden||block.visible===false||
    block.adult===true||block.audience==='adult'||block.readBy==='adult'||block.role==='adult'||
    !Array.isArray(material)||typeof allow!=='function')return null;
 const spec=block.interactive;
 if(spec?(spec.type!==TYPE||spec.difficulty&&spec.difficulty!=='both'&&spec.difficulty!==difficulty):block.type!=='warmup')return null;
 const source=unique(material.flatMap(x=>samples(x,allow)));
 if(!source.length)return null;
 const pool=unique([...source,...(Array.isArray(sheetMaterial)?sheetMaterial:[]).flatMap(x=>samples(x,allow))].flatMap(s=>Array.from(s))).filter(c=>(SIMPLE.test(c)||ONSET.test(c))&&allow(c));
 if(pool.length<2)return null;
 const normal=difficulty==='normal',id=block.id+'/'+TYPE;
 // Alternate onsets rather than serving all near-identical MA/MO/MУ prompts first.
 const queues=new Map();
 for(const s of source){if(!pool.includes(s[0]))continue;if(!queues.has(s[0]))queues.set(s[0],[]);queues.get(s[0]).push(s);}
 const items=[];
 for(let n=0;;n++){
  let added=false;
  for(const [target,queue] of queues){
   const spoken=queue[n];if(!spoken)continue;
   const i=items.length,itemId=id+'-'+i, same=pool.filter(x=>x!==target&&ONSET.test(x)===ONSET.test(target));
   const other=pool.filter(x=>ONSET.test(x)!==ONSET.test(target));
   const rotate=(xs,k)=>xs.slice(k).concat(xs.slice(0,k));
   const wrong=[...rotate(same,i%(same.length||1)),...rotate(other,i%(other.length||1))].slice(0,normal?2:1);
   const letters=wrong.slice();letters.splice((i+block.id.length)% (wrong.length+1),0,target);
   const choices=letters.map((c,j)=>({id:itemId+'-letter-'+j,text:c.toUpperCase()}));
   items.push({id:itemId,type:TYPE,spoken,targetSound:target,choices,answerId:choices[letters.indexOf(target)].id,
    prompt:SIMPLE.test(spoken)?'Послушай звук. Какая буква его обозначает?':'Послушай слог. Какая буква обозначает первый звук?'});
   added=true;if(items.length===(normal?8:5))break;
  }
  if(!added||items.length===(normal?8:5))break;
 }
 return items.length?{id,blockId:block.id,type:TYPE,title:TITLE,instruction:INSTRUCTION,items}:null;
}
const recognizes=item=>item?.type===TYPE;
function check(item,reply){
 return recognizes(item)&&typeof reply==='string'&&reply===item.answerId&&
 Array.isArray(item.choices)&&item.choices.filter(t=>norm(t.text)===item.targetSound).length===1&&
 item.choices.some(t=>t.id===reply&&norm(t.text)===item.targetSound);
}
I.listen=Object.freeze({type:TYPE,available,build,recognizes,check});
})(window.RW=window.RW||{});
