(function(R){
'use strict';
const I=R.interactive=R.interactive||{};
const N=[
 ['first','Первая попытка','M8 16h48v30H8zm0 0 24 16 24-16'],
 ['star','Яркая звезда','m32 5 8 17 20 3-14 14 3 19-17-9-17 9 3-19L4 25l20-3z'],
 ['leaf','Зелёный лист','M13 44Q11 19 51 9q3 35-30 41Zm0 10 25-27'],
 ['book','Открытая книжка','M32 13Q21 5 7 11v36q13-5 25 3 12-8 25-3V11q-14-6-25 2Zm0 0v37'],
 ['kite','Бумажный змей','m32 6 22 17-22 23L10 23zm0 40q0 12 13 13'],
 ['cup','Чашка чая','M11 20h36v14q0 15-18 15T11 34Zm36 2h7q8 11-7 12M9 55h42'],
 ['moon','Ночной серп','M42 8Q16 10 15 32q0 29 32 21Q26 46 27 27q1-12 15-19z'],
 ['sun','Солнечный день','M32 15a17 17 0 1 1 0 34 17 17 0 1 1 0-34Zm0-10v7m0 40v7M5 32h7m40 0h7M13 13l6 6m26 26 6 6m-38 0 6-6m26-26 6-6'],
 ['ship','Парусник','M10 44h44l-9 10H19Zm21-7V9l18 28Zm-4-1H14l13-17z'],
 ['lantern','Фонарик','m16 53 5-28h22l5 28Zm3-28V15h26v10M24 15l8-7 8 7'],
 ['house','Тёплый дом','M8 27 32 8l24 19H8Zm7 0v26h34V27M27 53V36h10v17'],
 ['bell','Колокольчик','M15 45h34l-7-9V23a10 10 0 0 0-20 0v13Zm13 6q4 9 8 0'],
 ['ribbon','Праздничная лента','M31 28Q5 6 8 26q0 14 23 10m2-8Q59 6 56 26q0 14-23 10m-3 0-8 19m12-19 8 19'],
 ['lanes','Тропинка','M19 54q17-5 10-17T44 12M39 54q16-10 11-21T54 11'],
 ['shell','Ракушка','M9 34q0-24 23-25 23 0 23 25 0 12-23 20Q9 46 9 34Zm23-22v39m-9-36-3 29m21-29 3 29'],
 ['tower','Сторожевая башня','M18 53V25L12 12h10l4 5 7-5 5 5 4-5h10L46 25v28Zm12 0V39h7v14'],
 ['flower','Садовый цветок','M31 31q-15-1-15-12 9-12 17 3 8-16 16-6 2 11-13 15 17 8 9 17-9 4-13-11-8 15-17 7-3-9 16-13zM32 38v19'],
 ['bridge','Дальний мост','M6 48V25h52v23H45Q32 26 19 48ZM7 33h50'],
 ['medal','Медаль читателя','m21 6 7 18m14-18-7 18m-3 0a16 16 0 1 1 0 32 16 16 0 1 1 0-32z'],
 ['heart','Доброе сердце','M32 53 10 31C-1 16 19 5 32 20 45 5 65 16 54 31Z'],
 ['owl','Мудрая птица','M17 13 23 19Q32 15 41 19l7-6v26q-1 14-16 15-15-1-15-15Zm8 18h3m8 0h3m-10 8 3 3 3-3'],
 ['snow','Снежинка','M32 6v52M9 18l46 28M55 18 9 46m23-32-7-4m7 4 7-4m-7 40-7 4m7-4 7 4']
];
const stickerTags=N.map(([id,label,d],i)=>Object.freeze({id,label,d,goal:i*5}));
function earnedStars(kit,stats){
 return Object.values(stats.results[kit]||{}).reduce((n,r)=>n+(r.best??r.stars??0),0);
}
function availableTags(kit,stats){
 const n=earnedStars(kit,stats),has=stats.stickers[kit]===true;
 return stickerTags.filter(x=>has&&x.goal<=n);
}
function picture(tag){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 64 64','aria-hidden':'true'}))svg.setAttribute(k,v);
 for(const [k,v] of Object.entries({d:tag.d,fill:'none',stroke:'currentColor','stroke-width':'3','stroke-linecap':'round','stroke-linejoin':'round'}))path.setAttribute(k,v);
 svg.append(path);return svg
}
function practiceSheet(kit,stats){
 const recorded=stats.results[kit.id]||{}, byText=new Map(), caps={letters:new Set(),types:new Set()};
 for(const src of kit.sheets){
  const res=recorded[src.id];if(!res)continue;
  for(const id of res.mistakes||[]){
   const entry=R.dictionary[id];if(!entry||byText.has(entry.text)||byText.size>=14)continue;
   const safe=R.validator.validateSheet({...src,blocks:[{id:'review-gate',type:'chain',content:{wordIds:[id]}}]},[entry],{edited:false});
   if(!safe.ok||safe.stats.tokens!==1)continue;
   byText.set(entry.text,entry);
   for(const l of [...(src.knownLetters||[]),...(src.newLetters||[])])caps.letters.add(l);
   for(const t of [...(src.knownSyllableTypes||[]),...(src.newSyllableTypes||[])])caps.types.add(t);
  }
 }
 if(!byText.size)return null;
 const rows=[],items=[...byText.values()];
 for(let i=0;i<items.length;i+=3)rows.push(items.slice(i,i+3).map(e=>({wordId:e.id})));
 const repeat={id:'mistakes-'+kit.id,kitId:kit.id,number:1,title:'Повторяем знакомые слова',goal:'Прочитай каждое слово в своём темпе.',kind:'practice',knownLetters:[...caps.letters],knownSyllableTypes:[...caps.types],newLetters:[],newSyllableTypes:[],
  blocks:[{id:'repeat-authoritative',type:'columns',title:'Прочитай вслух',content:{rows},settings:{fontSize:24,lineHeight:1.55,columns:1}},
  {id:'repeat-tip',type:'parentTip',title:'Подсказка взрослому',content:{text:{adult:true,text:'Не торопите: ребёнок может сначала прочитать слово по слогам, а потом целиком.'}}}]};
 const result=R.validator.validateSheet(repeat,items,{edited:false});
 return result.ok&&result.stats.tokens===items.length?repeat:null
}
I.extras={stickerTags,earnedStars,availableTags,picture,practiceSheet};
})(window.RW);
