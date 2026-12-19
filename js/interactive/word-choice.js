/* E3, Е/Ж: strictly gated single-answer choice exercises. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const TYPES=Object.freeze({letter:'add-letter',odd:'odd-one'});
const COPY=Object.freeze({
 [TYPES.letter]:Object.freeze({title:'Допиши букву',instruction:'Посмотри на рисунок. Выбери букву на пустое место.'}),
 [TYPES.odd]:Object.freeze({title:'Найди лишнее',instruction:'Сравни и выбери одну лишнюю карточку.'})
});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>Array.isArray(v)?v:v==null?[]:[v];
const literal=x=>String(x??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'');
const norm=x=>literal(x).toLocaleLowerCase('ru');
const folded=x=>norm(x).replaceAll('ё','е');
const word=x=>typeof x==='string'&&/^[а-яё]+$/iu.test(literal(x));
const letter=x=>word(x)&&Array.from(literal(x)).length===1;
const vowelCount=x=>String(x??'').match(/[аеёиоуыэюя]/giu)?.length||0;
const uniq=(xs,key)=>[...new Map(xs.map(x=>[key(x),x])).values()];
const adultText=x=>typeof x==='string'?x:x?.adult===true&&typeof x.text==='string'?x.text:'';
const PHONETIC=['аоыуюяеёиэ','рлмн','бпвф','зсжшщцч','дткгх','йьъ'];
const pictures=Object.freeze({
 bridge:'Настил над рекой, который соединяет два берега.',
 cat:'Домашнее животное с усами, лапами и хвостом.',
 moon:'Круглый или серповидный светлый диск в ночном небе.',
 elephant:'Крупное животное с большими ушами и длинным хоботом.',
 house:'Здание с крышей, дверью и окнами, где живут люди.',
 onion:'Овощ со слоями, округлый, с сухой шелухой.',
 ball:'Круглая игрушка, которую бросают и ловят.',
 table:'Предмет мебели с плоской поверхностью и ножками.',
 fox:'Рыжий зверь с острыми ушами и пушистым хвостом.',
 vase:'Высокий сосуд, в который ставят цветы.',
 cup:'Небольшой сосуд с ручкой, из которого пьют.',
 kettle:'Сосуд с ручкой и носиком для горячей воды.'
});
const AXES=Object.freeze({
 initial:{question:'У всех, кроме одной карточки, одинаковая первая буква. Найди лишнюю.',get:x=>Array.from(norm(x.text))[0]},
 'syllable-count':{question:'У всех, кроме одной карточки, одинаковое число слогов. Найди лишнюю.',get:x=>vowelCount(x.text)||null},
 'initial-syllable':{question:'У всех, кроме одной карточки, одинаковый первый слог. Найди лишнюю.',get:x=>vowelCount(x.text)===1?norm(x.text):Array.isArray(x.syllables)&&x.syllables.map(norm).join('')===norm(x.text)?norm(x.syllables[0]):null},
 'glyph-angle':{question:'У всех, кроме одной буквы, есть уголки. Найди букву без уголков.',get:x=>literal(x.text)==='А'?'angular':literal(x.text)==='О'?'round':null},
 theme:{question:'У всех, кроме одной карточки, одна тема. Найди лишнюю.',get:x=>typeof x.record?.theme==='string'?x.record.theme:null}
});
const EXPECTED_THEME=Object.freeze({animals:'животные',food:'еда',home:'дом',plants:'растения',transport:'транспорт',objects:'предметы',people:'люди'});
const hash=s=>Array.from(s).reduce((a,c)=>(Math.imul(a,31)+c.codePointAt(0))>>>0,2166136261);
function mixed(xs,key){const out=xs.slice();let r=hash(key)||1;for(let n=out.length-1;n>0;n--){r=(Math.imul(r,1664525)+1013904223)>>>0;const j=r%(n+1);[out[n],out[j]]=[out[j],out[n]]}return out}
function textName(q){return typeof q==='string'?q:q?.wordId||q?.letter||q?.syllable||q?.text||''}
function safeImage(media,w){
 if(!media||typeof media.id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,80}$/iu.test(media.id)||typeof media.src!=='string'||
    !/^(?:img\/)?[\p{L}\d][\p{L}\d._-]{0,90}\.svg$/iu.test(media.src)&&media.src!==media.id||
    media.src.includes('..'))return null;
 const alt=pictures[media.id]||media.alt;
 if(typeof alt!=='string'||!alt.trim()||alt.length>160)return null;
 const label=folded(w.text);const wordInAlt=(alt.match(/[а-яё\u0301]+/giu)||[]).some(t=>folded(t)===label||(label.length>=3&&folded(t).startsWith(label)));
 if(wordInAlt)return null;
 return {id:media.id,src:media.src,alt:alt.trim()};
}
function result4(id,x,i){return {id:id+'-'+i,text:literal(x.text),syllables:x.syllables,stress:x.stress,wordId:x.record?.id||''}}
function letterScore(a,b){return PHONETIC.some(g=>g.includes(norm(a))&&g.includes(norm(b)))?1:0}
function completion(parts,i,c){return parts.map((p,j)=>j===i?norm(c):norm(p)).join('')}
function build(block,context={}){
 if(!block||typeof block.id!=='string'||block.hidden||block.visible===false)return null;
 const difficulty=context.difficulty==='normal'?'normal':'easy',harder=difficulty==='normal';
 const approved=list(context.material).filter(x=>x&&word(x.text)), sheet=list(context.sheetWords).filter(x=>x&&word(x.text));
 const sameSheet=list(context.sheetMaterial??context.sheetWords).filter(x=>x&&word(x.text));
 if(!approved.length||typeof context.approveUnit!=='function'||typeof context.isWord!=='function')return null;
 const cfg=block.interactive;
 if(cfg&&(!own(COPY,cfg.type)||cfg.difficulty&&cfg.difficulty!=='both'&&cfg.difficulty!==difficulty))return null;
 const type=cfg?.type||block.content?.gameType;
 if(!own(COPY,type))return null;
 const game=list(block.content?.items);
 function find(v,scope){
  if(v?.adult===true)return null;
  const name=textName(v);if(!name)return null;
  return scope.find(x=>x.record?.id===name||x.text===name)||
   (word(name)?scope.find(x=>norm(x.text)===norm(name)):null)||null;
 }
 function choiceLetters(spec,printItem){
  const shown=list(printItem?.choices||printItem?.options), highlighted=list(spec.choices);
  const a=shown.length?shown:approved.filter(x=>letter(x.text));
  // An editorial override may remove printed alternatives, but not add unrelated ones.
  const source=highlighted.length?highlighted.filter(v=>a.some(x=>norm(textName(x))===norm(textName(v)))):a;
  return uniq(source.map(textName).filter(c=>letter(c)&&context.approveUnit(c)),norm);
 }
 function pictureWord(w){return typeof context.media==='function'?safeImage(context.media(w),w):null}
 function makeLetter(spec,printItem,id){
  const wanted=spec.wordId||spec.word||spec.text;
  let target=wanted?find(wanted,sheet):null, index=spec.index;
  if(wanted&&!target)return null;
  if(!target){
   // Legacy sheets carry the expected single letter and a printed capitalised stem.
   // No interpreting unstructured sentences as words. The resulting target must be
   // a real word already printed on this same sheet and have an unambiguous picture.
   const correct=adultText(printItem?.answer), prompt=adultText(printItem?.prompt);
   const stem=/(?:слово|после|превращает)\s+[«"]?([А-ЯЁ]{2,})[»"]?(?=[\s?.,!]|$)/u.exec(prompt)?.[1];
   if(!letter(correct)||!stem)return null;
   target=find(norm(stem)+norm(correct),sheet);
   index=Array.from(literal(stem)).length;
  }
  if(!target||!context.isWord(target))return null;
  const parts=Array.from(literal(target.text)),picture=pictureWord(target);
  if(parts.length<2||!Number.isInteger(index)||index<0||index>=parts.length||!picture)return null;
  const correct=parts[index];if(!context.approveUnit(correct))return null;
  const variants=choiceLetters(spec,printItem);if(variants.length&&!variants.some(c=>norm(c)===norm(correct)))return null;
  const knownPictures=new Map(sheet.map(w=>[folded(w.text),pictureWord(w)?.id||'']));
  const others=variants.filter(c=>{
   if(folded(c)===folded(correct)||list(spec.exclude).some(x=>norm(x)===norm(c)))return false;
   const candidate=completion(parts,index,c);
   // ё/е orthographic variants and alternate labels of the same source picture
   // must never appear as foils, including aliases already visible on the sheet.
   if(folded(candidate)===folded(target.text)||knownPictures.get(folded(candidate))===picture.id)return false;
   if(typeof context.mediaForSpelling==='function'&&context.mediaForSpelling(candidate)?.id===picture.id)return false;
   return true;
  });
  others.sort((a,b)=>harder?letterScore(b,correct)-letterScore(a,correct):letterScore(a,correct)-letterScore(b,correct));
  if(!others.length)return null;
  const cards=[correct,...others.slice(0,harder?3:1)].map((t,j)=>({id:id+'-'+j,text:correct===correct.toLocaleUpperCase('ru')?t.toLocaleUpperCase('ru'):t.toLocaleLowerCase('ru')}));
  return {id,type:TYPES.letter,picture,parts:parts.map((p,j)=>j===index?null:p),choices:mixed(cards,id),answerId:cards[0].id,wordId:target.record?.id||'',blankIndex:index};
 }
 function axisOf(spec,printItem){
  if(spec.axis)return own(AXES,spec.axis)?spec.axis:null;
  // These two observable author wordings are present in the existing print deck.
  // Never infer mathematical or thematic intent from an answer sentence.
  const instruction=adultText(block.content?.instruction)+' '+adultText(printItem?.prompt);
  if(/без уголков/iu.test(instruction))return 'glyph-angle';
  if(/одинаковое начало|с одинаковой буквы|одинаковая первая буква/iu.test(instruction))return 'initial';
  return null;
 }
 function makeOdd(spec,printItem,id){
  const axis=axisOf(spec,printItem);if(!axis)return null;
  const rule=AXES[axis], printChoices=list(printItem?.choices||printItem?.options);
  let seed=[],requested=list(spec.choices);
  if(requested.length){
   // Preserve the multiset of authored appearances: only pick from the item if
   // choices were printed; on explicit blocks without choices use approved tokens.
   const pool=(printChoices.length?printChoices.map(x=>find(x,approved)):approved).slice();
   for(const v of requested){
    const x=find(v,pool.filter(Boolean));if(!x)return null;
    pool.splice(pool.indexOf(x),1);seed.push(x);
   }
  }else seed=printChoices.map(x=>find(x,approved));
  if(seed.length<3||seed.length>8||seed.some(x=>!x))return null;
  const groups=new Map();
  seed.forEach((x,j)=>{const a=rule.get(x);if(!groups.has(a))groups.set(a,[]);groups.get(a).push(j)});
  if(groups.has(null)||groups.has(undefined)||groups.size!==2)return null;
  const entries=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length);
  if(entries[0][1].length<2||entries[1][1].length!==1)return null;
  const expectedTheme=axis==='theme'&&own(EXPECTED_THEME,entries[0][0])?EXPECTED_THEME[entries[0][0]]:null;
  if((axis==='theme'&&!expectedTheme)||(axis==='glyph-angle'&&entries[0][0]!=='angular'))return null;
  const odd=seed[entries[1][1][0]], shownAnswer=adultText(printItem?.answer);
  if((spec.target&&norm(textName(spec.target))!==norm(odd.text)&&textName(spec.target)!==odd.record?.id)||
    (word(shownAnswer)&&norm(shownAnswer)!==norm(odd.text)))return null;
  const others=entries[0][1].map(j=>seed[j]);
  if(harder&&others.length<3){
   // Increase distractors only inside the same approved sheet/gate and class.
   const present=new Set([...others,odd].map(x=>norm(x.text)));
   for(const x of sameSheet)if(rule.get(x)===entries[0][0]&&!present.has(norm(x.text))){
    others.push(x);present.add(norm(x.text));if(others.length>=3)break;
   }
  }
  const cards=[odd,...others.slice(0,harder?3:2)].map((x,j)=>result4(id,x,j));
  const clue=expectedTheme?'Все карточки, кроме одной, про «'+expectedTheme+'». Найди лишнюю.':rule.question;
  return {id,type:TYPES.odd,axis,clue,choices:mixed(cards,id),answerId:cards[0].id,wordId:odd.record?.id||''};
 }
 const specs=cfg?list(cfg.items):game.map((_,itemIndex)=>({itemIndex}));
 if(!specs.length)return null;
 const id=block.id+'/'+type,cap=harder?8:5;
 const items=specs.slice(0,cap).map((sp,j)=>{
  const d=sp&&typeof sp==='object'?sp:{}, printItem=game[Number.isInteger(d.itemIndex)?d.itemIndex:j]||{};
  return type===TYPES.letter?makeLetter(d,printItem,id+'-'+j):makeOdd(d,printItem,id+'-'+j)
 }).filter(Boolean);
 return items.length?{id,blockId:block.id,type,title:COPY[type].title,instruction:COPY[type].instruction,items}:null;
}
function recognizes(item){return !!item&&own(COPY,item.type)}
function check(item,reply){return recognizes(item)&&typeof reply==='string'&&reply===item.answerId}
I.wordChoice=Object.freeze({types:TYPES,copy:COPY,build,recognizes,check});
})(window.RW=window.RW||{});