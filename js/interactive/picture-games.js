/* E3, Г/О. Classical script; all records must come from the E2 lesson gate. */
(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const TYPES=Object.freeze({picture:'word-to-picture',memory:'memory'});
const COPY=Object.freeze({
 [TYPES.picture]:Object.freeze({title:'Найди картинку к слову',instruction:'Прочитай слово. Выбери подходящую картинку.',textInstruction:'Прочитай слово. Выбери подходящее описание.'}),
 [TYPES.memory]:Object.freeze({title:'Найди пару',instruction:'Открывай по две карточки и ищи пары.'})
});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const list=v=>Array.isArray(v)?v:v==null?[]:[v];
const literal=x=>String(x??'').normalize('NFC').replace(/[\u0301·•‧\u00ad]/gu,'');
const norm=x=>literal(x).toLocaleLowerCase('ru');
const folded=x=>norm(x).replaceAll('ё','е');
const isWordText=t=>typeof t==='string'&&/^[а-яё]+$/iu.test(literal(t));
const vowelCount=x=>String(x??'').match(/[аеёиоуыэюя]/giu)?.length||0;
const uniq=(xs,key)=>[...new Map(xs.map(x=>[key(x),x])).values()];
const hash=s=>Array.from(s).reduce((a,c)=>(Math.imul(a,31)+c.codePointAt(0))>>>0,2166136261);
function mixed(xs,key){const out=xs.slice();let r=hash(key)||1;for(let n=out.length-1;n>0;n--){r=(Math.imul(r,1664525)+1013904223)>>>0;const j=r%(n+1);[out[n],out[j]]=[out[j],out[n]]}return out}
const GUIDE=Object.freeze({
 moon:['небо','Светлый серп виден среди звёзд в ночном небе.'],
 fox:['животные','Морда лесного зверя: высокие острые уши, узкие глаза и заострённый нос.'],
 cat:['животные','Круглая мордочка домашнего животного с длинными усами и треугольными ушами.'],
 house:['дом','Здание с крышей, дверью и окнами, где живут люди.'],
 onion:['еда','Круглый слоистый овощ в сухой шелухе.'],
 ball:['вещи','Круглая игрушка, которую бросают и ловят.'],
 vase:['дом','Сосуд с узким горлышком, куда ставят цветы.'],
 table:['дом','Предмет мебели с плоской поверхностью и ножками.'],
 bridge:['дом','Настил над рекой, который соединяет два берега.'],
 cup:['посуда','Небольшой сосуд с ручкой, из которого пьют.'],
 kettle:['посуда','Сосуд с ручкой и носиком для горячей воды.'],
 elephant:['животные','Большое животное с длинным хоботом и широкими ушами.'],
 llama:['животные','Животное с длинной шеей, вытянутыми ушами и коротким хвостом.'],
 sled:['транспорт','Сиденье со спинкой на двух длинных полозьях для катания по снегу.'],
 roses:['растения','Два пышных цветка, каждый на своём стебле с листьями.'],
 owl:['животные','Птица с большими круглыми глазами, коротким клювом и лапами.'],
 lips:['тело','Верхняя и нижняя части рта сомкнуты.'],
 ear:['тело','Часть тела для слуха: округлая раковина с мочкой.'],
 fly:['животные','Небольшое насекомое: два крыла, шесть ножек и большие глаза.'],
 necklace:['одежда','Ряд круглых деталей на нити, образующей украшение для шеи.'],
 notes:['музыка','Два овальных значка со штрихами над ними. Так записывают мелодию.'],
 whale:['животные','Крупное морское животное: широкий хвост и фонтан воды над головой.'],
 catfish:['животные','Рыба с длинным телом и усиками у рта.'],
 poppy:['растения','Один раскрытый цветок с широкими лепестками и тёмной серединкой.'],
 cheese:['еда','Кусок еды в форме клина с круглыми дырочками.'],
 lemon:['еда','Овальный кислый плод с небольшими выступами на концах.'],
 banana:['еда','Длинный изогнутый плод с толстой кожурой.'],
 sofa:['дом','Мягкое сиденье со спинкой и двумя подлокотниками.'],
 railcar:['транспорт','Часть поезда с окнами и колёсами, которая едет по рельсам.'],
 bud:['растения','Цветок на стебле ещё не раскрыл лепестки.'],
 plum:['еда','Небольшой округлый плод с изогнутой бороздкой и листочком на плодоножке.'],
 bag:['вещи','Предмет с широкой ручкой и кармашком, в котором носят вещи.'],
 lamp:['дом','На подставке стоит источник света под абажуром.'],
 jar:['посуда','Сосуд с широким горлышком и завинчивающейся крышкой.'],
 bow:['одежда','Лента завязана двумя петлями, от них свисают два конца.'],
 cake:['еда','Круглый десерт с кремом и одной свечой на блюде.'],
 leaf:['растения','Часть растения с черешком и разветвлёнными жилками.']
});
const FAMILY=[['дом','посуда','вещи','одежда','транспорт'],['еда','растения'],['животные','тело'],['небо','животные']];
const similarity=(a,b)=>a&&b?(a===b?3:FAMILY.some(x=>x.includes(a)&&x.includes(b))?1:0):0;
function hasName(desc,labels){
 const words=desc.match(/[а-яё\u0301]+/giu)||[];
 return labels.filter(Boolean).some(value=>{
  const label=folded(value);if(!isWordText(label))return false;
  return words.some(t=>{const x=folded(t);return x===label||label.length>=3&&x.startsWith(label)})
 })
}
function decorate(x,context){
 const a=context.media(x);
 if(!a||typeof a.id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,80}$/iu.test(a.id)||typeof a.src!=='string'||a.src.includes('..')||
    a.src!==a.id&&!/^(?:img\/)?[\p{L}\d][\p{L}\d._-]{0,90}\.svg$/iu.test(a.src))return null;
 const meta=context.artMeta?.(a.src)||{},guide=GUIDE[a.id];
 const alt=typeof meta.gameAlt==='string'?meta.gameAlt:guide?.[1]||a.alt;
 if(typeof alt!=='string'||alt.trim().length<12||alt.length>160||hasName(alt,[x.text,meta.word]))return null;
 const theme=meta.theme||guide?.[0]||x.record?.theme||'';
 return {x,key:folded(x.text),theme,picture:{id:a.id,src:a.src,alt:alt.trim()},description:alt.trim()};
}
function distinctPictures(xs){
 const accepted=[],ids=new Set(),words=new Set(),clues=new Set();
 for(const x of xs){if(!x)continue;const clue=folded(x.description);if(ids.has(x.picture.id)||words.has(x.key)||clues.has(clue))continue;
  ids.add(x.picture.id);words.add(x.key);clues.add(clue);accepted.push(x)}
 return accepted;
}
function asWord(x){return {text:x.text,wordId:x.record?.id||'',stress:x.stress,syllables:Array.isArray(x.syllables)?x.syllables.slice():undefined}}
function build(block,context={}){
 if(!block||typeof block.id!=='string'||block.hidden||block.visible===false||typeof context.isWord!=='function'||typeof context.media!=='function'||typeof context.approveUnit!=='function')return null;
 const mode=context.difficulty==='normal'?'normal':'easy',harder=mode==='normal',stage=Number(context.stage)||0;
 const settings=block.interactive;
 if(settings&&(!own(COPY,settings.type)||settings.difficulty&&settings.difficulty!=='both'&&settings.difficulty!==mode))return null;
 let type=settings?.type;
 if(!type){
  const legacy=block.content?.gameType;
  if(['word-picture',TYPES.picture].includes(legacy))type=TYPES.picture;
  else if(['memory','find-pair'].includes(legacy))type=TYPES.memory;
  else if(stage>=3&&['new','text'].includes(block.type))type=TYPES.picture;
  else if(stage>=4&&stage<=8&&block.type==='game'&&['match','choice'].includes(legacy))type=TYPES.memory;
  else return null;
 }
 const source=list(context.material).filter(x=>x&&isWordText(x.text));
 if(!source.length)return null;
 const worksheet=list(context.sheetMaterial??context.sheetWords).filter(x=>x&&isWordText(x.text));
 const localWords=[...source,...list(context.sheetWords)].filter(x=>x&&isWordText(x.text)&&context.isWord(x));
 const ownWords=source.filter(x=>context.isWord(x));
 const id=block.id+'/'+type,seed=id+':'+mode+':'+String(context.seed??'').slice(0,40);
 const asPictures=xs=>distinctPictures(xs.map(x=>decorate(x,context)));
 const localPictures=asPictures(localWords);
 const itemSettings=list(settings?.items);
 function containsWord(rec,requested){return rec.x.record?.id===requested||rec.key===folded(requested)}
 if(type===TYPES.picture){
  const pictureSources=asPictures(ownWords);
  const extra=typeof context.eligibleImageWords==='function'?context.eligibleImageWords():context.eligibleImageWords;
  const scope=distinctPictures([...localPictures,...asPictures(list(extra).filter(x=>x&&isWordText(x.text)&&context.isWord(x)))]);
  const assigned=itemSettings.length?itemSettings.map(p=>pictureSources.find(x=>containsWord(x,p?.wordId||p?.text))):pictureSources;
  const items=[];
  for(const [j,target] of assigned.slice(0,harder?8:5).entries()){
   if(!target)continue;
   const nominated=scope.filter(x=>x.picture.id!==target.picture.id&&x.key!==target.key&&x.description!==target.description&&!hasName(x.description,[target.x.text])&&!hasName(target.description,[x.x.text]));
   // Near concepts first. Equally relevant options retain authored order in easy mode.
   const scored=nominated.map((o,i)=>({o,i,semantic:similarity(target.theme,o.theme),local:localPictures.some(x=>x.picture.id===o.picture.id)}));
   scored.sort((a,b)=>harder?b.semantic-a.semantic||Number(b.local)-Number(a.local)||a.i-b.i:Number(b.local)-Number(a.local)||b.semantic-a.semantic||a.i-b.i);
   const other=scored.filter(x=>x.semantic>0||x.local).slice(0,harder?3:2).map(x=>x.o);
   if(!other.length)continue;
   const queue=[target,...other].map((x,i)=>({id:id+'-'+j+'-'+i,picture:x.picture,description:x.description}));
   items.push({id:id+'-'+j,type,word:asWord(target.x),wordId:target.x.record?.id||'',choices:mixed(queue,seed+j),answerId:queue[0].id,availableDisplays:['images','descriptions']});
  }
  return items.length?{id,blockId:block.id,type,...COPY[type],items}:null;
 }
 if(type===TYPES.memory){
  const pairCap=harder?6:3;
  const syllables=()=>{
   const ts=[];
   for(const x of [...source,...worksheet]){
    const ss=vowelCount(x.text)===1&&(x.role==='unit'||x.record?.category==='syllable'||!context.isWord(x))?[x.text]:
     Array.isArray(x.syllables)&&x.syllables.map(norm).join('')===norm(x.text)?x.syllables:[];
    for(const t of ss)if(isWordText(t)&&vowelCount(t)===1&&context.approveUnit(t))ts.push(t);
   }
   return uniq(ts,norm);
  };
  const declared=itemSettings[0]?.variant;
  let a=localPictures;
  if(itemSettings[0]?.wordIds){
   const requested=list(itemSettings[0].wordIds);
   a=distinctPictures(requested.map(v=>localPictures.find(x=>containsWord(x,v))));
   if(a.length!==requested.length)return null;
  }else if(a.some(x=>ownWords.some(w=>folded(w.text)===x.key))){
   a=a.slice().sort((x,y)=>Number(ownWords.some(w=>folded(w.text)===y.key))-Number(ownWords.some(w=>folded(w.text)===x.key)));
  }
  // An image memory board needs distinct, non-revealing descriptions for *all*
  // images. Do not mix two different rules in one board.
  a=a.filter(x=>!a.some(y=>y!==x&&hasName(x.description,[y.x.text])));
  let photo=declared==='word-picture'?a.length>=2:declared!=='syllable-pair'&&a.length>=2;
  if(declared==='word-picture'&&!photo)return null;
  const units=syllables();
  if(!declared&&harder&&a.length<4&&units.length>=4)photo=false;
  const selected=(photo?a:units).slice(0,pairCap);if(selected.length<2)return null;
  const variant=photo?'word-picture':'syllable-pair',cards=[],pairs=[];
  selected.forEach((value,i)=>{
   const a=id+'-'+i+'a',b=id+'-'+i+'b';
   cards.push(photo?{id:a,kind:'word',...asWord(value.x)}:{id:a,kind:'syllable',text:value},
    photo?{id:b,kind:'picture',picture:value.picture,description:value.description}:{id:b,kind:'syllable',text:value});
   pairs.push([a,b]);
  });
  const shifted=mixed(cards,seed);
  if(pairs.some(pair=>pair.every((v,i)=>shifted[i]?.id===v))&&shifted.length>3)[shifted[1],shifted[2]]=[shifted[2],shifted[1]];
  const instruction=photo?'Найди слово и подходящую ему картинку.':'Найди две карточки с одинаковым слогом.';
  return {id,blockId:block.id,type,title:COPY[type].title,instruction,
   items:[{id:id+'-0',type,variant,cards:shifted,pairs,pairCount:pairs.length,availableDisplays:photo?['images','descriptions']:['syllables'],
    textInstruction:photo?'Найди слово и подходящее ему описание.':instruction}]};
 }
 return null
}
function recognizes(item){return !!item&&own(COPY,item.type)}
function check(item,reply){
 if(!recognizes(item))return false;
 if(item.type===TYPES.picture)return typeof reply==='string'&&reply===item.answerId;
 return Array.isArray(reply)&&reply.length===2&&reply[0]!==reply[1]&&item.pairs.some(p=>p.includes(reply[0])&&p.includes(reply[1]));
}
function createMemory(item){
 if(item?.type!==TYPES.memory||!Array.isArray(item.cards)||!Array.isArray(item.pairs))return null;
 return {open:[],matched:[],tries:0,mistakes:0,waiting:false,complete:false};
}
function flipMemory(item,state,id){
 if(!state||item?.type!==TYPES.memory||state.waiting||state.complete||state.matched.includes(id)||state.open.includes(id)||!item.cards.some(c=>c.id===id))return {state,outcome:'ignored'};
 const open=state.open.concat(id);
 if(open.length===1)return {state:{...state,open},outcome:'opened'};
 const tries=state.tries+1;
 if(check(item,open)){
  const matched=state.matched.concat(open),complete=matched.length===item.cards.length;
  return {state:{...state,open:[],matched,tries,complete},outcome:complete?'complete':'match'}
 }
 return {state:{...state,open,tries,mistakes:state.mistakes+1,waiting:true},outcome:'mismatch'};
}
function closeMemory(state){return state?.waiting?{...state,open:[],waiting:false}:state}
function cardView(item,state,id,display='images'){
 const pos=item?.cards?.findIndex(c=>c.id===id)??-1;if(pos<0||!state)return null;
 const n=pos+1,index='Карточка '+n,matched=state.matched.includes(id),open=matched||state.open.includes(id);
 if(!open)return {id,index:n,status:'closed',label:index+', закрыта',visibleText:''};
 const c=item.cards[pos],status=matched?'matched':'open',content=c.kind==='picture'?c.description:c.text;
 return {id,index:n,status,kind:c.kind,label:index+', '+(matched?'пара найдена':'открыта')+': '+content,
  visibleText:c.kind==='picture'&&display!=='descriptions'?'':content,
  picture:c.kind==='picture'&&display!=='descriptions'?c.picture:null};
}
I.pictureGames=Object.freeze({types:TYPES,copy:COPY,build,recognizes,check,createMemory,flipMemory,closeMemory,cardView});
})(window.RW=window.RW||{});