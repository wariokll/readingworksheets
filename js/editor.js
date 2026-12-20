/* Offline worksheet editor; no network, external libraries or HTML interpolation. */
(function(R){
'use strict';
const E=R.util.el,clone=R.util.clone, T=R.util.titles;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const btn=(t,fn,c='')=>{let b=E('button',c,t);b.type='button';b.onclick=fn;return b};
const titles={text:'Текст',instruction:'Инструкция для взрослого',tokens:'Материал',wordIds:'Слова',words:'Слова',syllables:'Слоги',letters:'Буквы',lines:'Строки',sentences:'Предложения',rows:'Строки',columns:'Столбики',items:'Задания',choices:'Варианты',options:'Варианты',left:'Начало',right:'Продолжения',prompt:'Вопрос',question:'Вопрос',answer:'Ответ для взрослого',title:'Заголовок',description:'Описание рисунка',stem:'Начало',pattern:'Образец',label:'Подпись',image:'Рисунок',picture:'Иллюстрация',wordId:'Слово из словаря'};
const templ=t=>t==='game'?{gameType:'find',instruction:'Найди слово по образцу.',items:[]}:t==='picture'?{src:'',description:'Предмет для обсуждения'}:t==='selfAssessment'?{}:t==='text'?{sentences:['']}:t==='question'?{question:''}:t==='parentTip'?{text:''}:t==='columns'||t==='ladder'||t==='pyramid'?{rows:[['']]}:{tokens:['']};
const gameModes={match:'Соедини слог и слово','picture-word':'Выбери слово к картинке','fill-syllable':'Дополни слог','odd-one':'Найди лишнее','add-letter':'Допиши букву','strike-syllable':'Вычеркни слог',cipher:'Расшифруй слово',find:'Найди образец',syllables:'Собери слово из слогов',odd:'Найди лишнее слово'};
const uid=()=>R.util.id(), vowels=/[аеёиоуыэюя]/giu;
const dict=()=>{let m=new Map();for(let x of [...(R.seedWords||[]),...Object.values(R.dictionary||{})])if(x?.text)m.set(x.text.toLowerCase(),x);return [...m.values()]};
const deaccent=s=>String(s||'').toLowerCase().replace(/\u0301/gu,'');
const label=(t,n)=>{let l=E('label','ed-field');l.append(E('span','',t),n);return l};
function input(v,fn,multi=false){let n=E(multi?'textarea':'input');if(!multi)n.type='text';n.value=v??'';n.oninput=()=>fn(n.value);return n}
function options(pairs,def,fn){let n=E('select');for(const [v,t] of pairs){let o=E('option','',t);o.value=v;n.append(o)}n.value=def;n.onchange=()=>fn(n.value);return n}
let cleanup=()=>{};
function open(k,id){
 cleanup();const app=document.querySelector('#app');let s=R.store.getSheet(k,id);if(!s||!app)return false;
 let sel=s.blocks[0]?.id||null,timer=null,dirty=false,inline=null,active=true;
 const page=E('main','rw-editor'),head=E('header','ed-top'),layout=E('div','ed-layout'),panel=E('aside','ed-panel'),stage=E('div','ed-stage'),card=E('div','ed-paper'),notice=E('p','ed-notice'),feedback=E('output','ed-feedback'),status=E('span','ed-status');
 app.replaceChildren(page);layout.append(stage,panel);stage.append(card);notice.setAttribute('role','status');feedback.setAttribute('role','status');status.setAttribute('aria-live','polite');page.append(head,notice,layout);
 const selected=()=>s.blocks.find(b=>b.id===sel),connected=()=>active&&page.isConnected;
 let undoB,redoB;
 const setstatus=(msg)=>status.textContent=msg;
 function historyButtons(){undoB.disabled=!dirty&&!R.store.canUndo?.();redoB.disabled=dirty||!R.store.canRedo?.()}
 function persist(){clearTimeout(timer);if(!dirty)return;try{R.store.saveSheet(s);dirty=false;setstatus(R.store.warning?.()||'Сохранено в этом браузере')}catch(err){setstatus('Не сохранено: '+err.message)}historyButtons()}
 function change(redraw=false){dirty=true;setstatus('Есть изменения');clearTimeout(timer);timer=setTimeout(persist,450);historyButtons();if(redraw){inline=null;draw()}else if(!inline){renderPaper();warn()}}
 function travel(way){persist();if(!R.store[way]())return;s=R.store.getSheet(k,id);if(!s)return R.ui.openKit(k);if(!selected())sel=s.blocks[0]?.id||null;inline=null;draw();setstatus('Сохранено в этом браузере')}
 const leave=()=>{persist();if(!dirty)R.ui.openSheet(k,id)};
 head.append(btn('← К листу',leave),btn('Проверить выбранный блок в игре',()=>{persist();if(!dirty&&selected())R.ui.openPlay(k,id,selected().id)}),E('h1','','Редактор листа'),status,undoB=btn('Отменить',()=>travel('undo')),redoB=btn('Повторить',()=>travel('redo')),btn('Вернуть исходный лист',()=>{if(!confirm('Сбросить изменения только этого листа? Это действие можно отменить.'))return;persist();R.store.resetSheet(k,id);s=R.store.getSheet(k,id);sel=s.blocks[0]?.id||null;inline=null;draw()}));
 function pick(blockId,scroll=false){inline=null;sel=blockId;draw();if(scroll)panel.scrollIntoView({block:'nearest'})}
 function reorder(a,b){if(a===b||[a,b].some(x=>x<0||x>=s.blocks.length))return;let [part]=s.blocks.splice(a,1);s.blocks.splice(b,0,part);sel=part.id;change(true);focusRow()}
 function focusRow(){[...panel.querySelectorAll('[data-row]')].find(x=>x.dataset.row===sel)?.querySelector('.ed-pick')?.focus()}
 function getMaterial(b){let c=b.content||{};return ['text','question','prompt','sentences','rows','columns','tokens','words','syllables','letters','wordIds','instruction','description'].find(x=>typeof c[x]==='string'||typeof c[x]?.text==='string'||Array.isArray(c[x])&&c[x].every(r=>typeof r==='string'||Array.isArray(r)&&r.every(a=>typeof a==='string')))}
 function startInline(n,b,key,explicit){
  let o=explicit||b?.content||s;if(typeof o[key]?.text==='string'){o=o[key];key='text'}let v=o[key];if(v===undefined)return;inline={node:n};let box=E('section','ed-inline'), f=E('textarea');f.setAttribute('aria-label','Правка на листе: '+(titles[key]||key));
  let matrix=Array.isArray(v)&&v.some(Array.isArray);f.value=Array.isArray(v)?v.map(r=>Array.isArray(r)?r.join(' | '):r).join('\n'):v;
  box.append(E('small','',matrix?'Одна строка на ряд; разделитель ячеек: |':Array.isArray(v)?'Каждый элемент с новой строки':'Правка прямо на листе'),f);
  function accept(){o[key]=matrix?f.value.split('\n').map(l=>l.split('|').map(x=>x.trim())):Array.isArray(v)?f.value.split('\n'):f.value;inline=null;change(true)}
  box.append(btn('Применить',accept),btn('Отмена',()=>{inline=null;draw()}));f.onkeydown=ev=>{if(ev.key==='Escape'){ev.stopPropagation();inline=null;draw()}if(ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();accept()}};
  n.append(box);f.focus();f.select()
 }
 function renderPaper(){if(!connected())return;card.replaceChildren();let paper=R.render.sheet(s,{interactive:false});card.append(paper);
  for(const [cls,key] of [['.sheet-title','title'],['.sheet-goal','goal']]){let n=paper.querySelector(cls);if(n){n.tabIndex=0;n.title='Редактировать на листе';n.ondblclick=()=>{if(!inline)startInline(n,null,key)};n.onkeydown=e=>{if(e.target===n&&e.key==='Enter'&&!inline)startInline(n,null,key)}}}
  for(let n of paper.querySelectorAll('[data-block-id]')){let bid=n.dataset.blockId,b=s.blocks.find(x=>x.id===bid);if(!b)continue;n.tabIndex=0;n.classList.toggle('ed-selected',bid===sel);
   const choose=()=>{sel=bid;for(let x of paper.querySelectorAll('[data-block-id]'))x.classList.toggle('ed-selected',x===n);renderPanel()};
   n.onclick=e=>{if(!e.target.closest('.ed-inline')&&sel!==bid&&!inline)choose()};
   function edit(target){if(inline)return;choose();if(target?.closest('.sheet-block-title')){if(!b.title)b.title=b.settings?.title||T[b.type]||'';startInline(n,b,'title',b);return}const key=getMaterial(b);if(key){startInline(n,b,key);return}
    const leaves=[];function scan(o,path){if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){if(['src','image','id','gameType'].includes(k))continue;let p=path.concat(titles[k]||(/^\d+$/.test(k)?String(Number(k)+1):k));if(typeof v==='string')leaves.push({o,k,p:p.join(' → ')});else if(typeof v==='object')scan(v,p)}}scan(b.content,[]);if(!leaves.length)return;
    const box=E('section','ed-inline'),sel=options(leaves.map((x,i)=>[String(i),x.p]),'0',()=>{f.value=leaves[+sel.value].o[leaves[+sel.value].k]}),f=E('textarea');f.setAttribute('aria-label','Текст выбранного элемента');f.value=leaves[0].o[leaves[0].k];box.append(label('Элемент блока',sel),f,btn('Применить',()=>{let x=leaves[+sel.value];x.o[x.k]=f.value;inline=null;change(true)}),btn('Отмена',()=>{inline=null;draw()}));inline={node:n};n.append(box);f.focus();f.select()}
   n.ondblclick=e=>{if(!e.target.closest('.ed-inline'))edit(e.target)};n.onkeydown=e=>{if(e.target!==n)return;if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let i=s.blocks.indexOf(b);reorder(i,i+(e.key==='ArrowUp'?-1:1))}else if(e.key==='Enter'){e.preventDefault();edit()}}
  }
 }
 function opts(obj,parent,scope){let d=E('details','ed-settings');d.append(E('summary','','Оформление '+scope));let settings=obj.settings||{};const update=(key,v)=>{obj.settings={...obj.settings,[key]:v};if(obj===s)for(const block of s.blocks){if(block.settings&&own(block.settings,key))delete block.settings[key]}change()};
  for(const [key,name,lo,hi,step,def] of [['fontSize','Кегль, пт',20,36,1,22],['lineHeight','Межстрочный интервал',1.05,2.5,0.05,1.32],['columns','Столбики',1,6,1,2]]){
   let n=E('input');n.type='number';Object.assign(n,{min:lo,max:hi,step,value:settings[key]??s.settings?.[key]??def});n.onchange=()=>{let x=Number(n.value);x=n.value!==''&&Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):def;if(step===1)x=Math.round(x);n.value=x;update(key,x)};d.append(label(name,n))}
  for(const [key,name] of [['showVowels','Выделить гласные'],['showSyllableArcs','Отметить слоги'],['showStress','Показывать ударение']]){let n=E('input');n.type='checkbox';n.checked=(settings[key]??s.settings?.[key])!==false;n.onchange=()=>update(key,n.checked);d.append(label(name,n))}
  if(obj!==s)d.append(btn('Как у листа',()=>{delete obj.settings;change(true)}));parent.append(d)
 }
 function library(){let map=new Map();function add(src,desc){if(typeof src==='string'&&/^(?:img\/)?[\p{L}\d_-][\p{L}\d_.-]*\.(?:png|svg|jpe?g|webp)$/iu.test(src)&&!src.includes('..'))map.set(src,desc||src)}
  let imgs=R.images||R.pictures||[];for(const [key,v] of Object.entries(imgs)){if(typeof v==='string'){add(v,key)}else if(v)add(v.src||v.file||key,v.description||v.alt||v.title)}
  for(const q of Object.values(R.kits||{}))for(const sh of q.sheets||[])for(const b of sh.blocks||[]){const c=b.content||{},p=b.type==='picture'?c:c.picture||{};add(p.src||p.image||c.image,p.description||c.description)}
  for(let rec of dict())add(rec.image,rec.text);return [...map]
 }
 function images(parent,c){let d=E('details','ed-images');d.append(E('summary','','Рисунок и подпись'));let src=c.src||c.image||'';
  let matches=library();let optsList=[['','Без рисунка: показать описание'],...matches];if(src&&!matches.some(x=>x[0]===src))optsList.push([src,'Текущий рисунок']);d.append(label('Контурная библиотека',options(optsList,src,v=>{delete c.image;c.src=v;change(true)})));
  d.append(label('Описание (если рисунок недоступен)',input(c.description||c.alt||'',v=>{c.description=v;change()})));
  const upload=E('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';upload.onchange=()=>{const f=upload.files?.[0];if(!f)return;if(f.size>1500000||!['image/png','image/jpeg','image/webp'].includes(f.type)){feedback.textContent='Выберите PNG, JPEG или WebP до 1,5 МБ.';return}
  let source=s,ref=selected(),read=new FileReader();read.onload=()=>{if(!connected()||s!==source||!s.blocks.includes(ref))return;delete c.image;c.src=String(read.result);if(!c.description)c.description='Загруженный рисунок';change(true)};read.onerror=()=>feedback.textContent='Не удалось прочитать файл.';read.readAsDataURL(f)};d.append(label('Загрузить с устройства',upload));parent.append(d)
 }
 function fields(container,ref,depth=0){
  if(depth>9)return;const array=Array.isArray(ref);for(const key of Object.keys(ref)){
   if(['src','image','picture','gameType','adult','id','stress','syllableTypes'].includes(key))continue;
   const val=ref[key],caption=array?'Элемент '+(Number(key)+1):titles[key]||key;
   if(typeof val==='string'||typeof val==='number'){let n=input(val,x=>{if(typeof val==='number'){if(x.trim()!==''&&Number.isFinite(+x))ref[key]=+x}else ref[key]=x;change()},typeof val==='string'&&(val.length>70||['text','instruction'].includes(key)));
    container.append(label(caption,n))}
   else if(val&&typeof val==='object'){
    const sub=E('details','ed-sub');sub.open=depth===0;sub.append(E('summary','',caption+(Array.isArray(val)?' ('+val.length+')':'')));fields(sub,val,depth+1);
    if(Array.isArray(val)){sub.append(btn('+ Элемент',()=>{val.push(val.length?clone(val[val.length-1]):key==='items'?{prompt:'',choices:[''],answer:''}:key==='rows'?['']:'');change(true)}));if(val.length)sub.append(btn('Убрать последний',()=>{val.pop();change(true)}))}container.append(sub)
   }
  }
 }
 function readingEntries(b){const out=[];function visit(x,key,owner,field){if(typeof x==='string'){if(['tokens','wordIds','words','syllables','rows','columns'].includes(key)&&/^[а-яё]+$/iu.test(x))out.push({word:x,owner,field});else if(['tokens','wordIds','words','rows','columns'].includes(key)&&own(R.dictionary,x))out.push({word:R.dictionary[x].text,owner,field})}
  else if(x&&typeof x==='object'){if(Array.isArray(x))x.forEach((v,i)=>visit(v,key,x,i));else if(x.text&&x.adult!==true&&/^[а-яё]+$/iu.test(x.text))out.push({word:x.text,owner,field});else for(const [k,v] of Object.entries(x))visit(v,k,x,k)}}visit(b.content,'',null,null);return out}
 function hint(parent,b){
  let targets=readingEntries(b);if(!targets.length)return;let d=E('details','ed-hints'),box=E('div'),select=options(targets.map((t,i)=>[String(i),t.word]),'0',show);d.append(E('summary','','Слоги и ударение'),label('Слово',select),box);parent.append(d);show();
  function show(){let target=targets[+select.value||0],word=target.word,old=target.owner[target.field],record=dict().find(r=>deaccent(r.text)===deaccent(word)),given=typeof old==='object'?old:{};let basis=given.syllables||record?.syllables;
   let proposed=basis||word.match(/[^аеёиоуыэюя]*[аеёиоуыэюя](?=[^аеёиоуыэюя]*[аеёиоуыэюя])|.+$/giu)||[word];let syl=input(proposed.join('-'),()=>{});let vs=word.match(vowels)||[],idx=given.stress??record?.stress??vs.findIndex(x=>x.toLowerCase()==='ё');
   let stress=options([['','Без отметки'],...vs.map((v,i)=>[String(i),(i+1)+'-я гласная: '+v])],idx>=0?String(idx):'',()=>{});box.replaceChildren(E('p','ed-help',record?'Подсказка из словаря. Можно исправить.':'Слова нет в словаре. Проверьте деление; ударение выберите вручную.'),label('Слоги через дефис',syl),label('Ударение',stress),btn('Применить к слову',()=>{let units=syl.value.split(/[-·]/u).map(x=>x.trim()).filter(Boolean);if(deaccent(units.join(''))!==deaccent(word)){feedback.textContent='Все слоги вместе должны совпадать со словом.';return}target.owner[target.field]={...given,text:word,syllables:units,stress:stress.value===''?null:+stress.value};change(true)}))
  }
 }
 function enabledWords(){let known=new Set((s.knownLetters||[]).flatMap(x=>String(x).toLowerCase().split(''))),knownTypes=new Set(s.knownSyllableTypes||[]),num=x=>Number(String(x||'').match(/\d+/)?.[0]||0),kitNum=num(s.sourceKitId||(/^kit-/.test(s.kitId)?s.kitId:(R.store.getKit(k)?.level||0))),unit=num(s.unit||s.number);return dict().filter(r=> /^[а-яё]+$/iu.test(r.text)&&[...r.text.toLowerCase()].every(c=>known.has(c))&&(r.syllableTypes||[]).every(t=>knownTypes.has(t))&&(!(r.kit||r.firstKit)||!kitNum||num(r.kit||r.firstKit)<kitNum||num(r.kit||r.firstKit)===kitNum&&(!(r.unit||r.firstUnit)||num(r.unit||r.firstUnit)<=unit)))}
 function shuffle(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function games(parent,c){let mode=c.gameType||'find';let keys=Object.entries(gameModes);if(!own(gameModes,mode))keys.unshift([mode,'Авторский вариант: '+mode]);let chooser=options(keys,mode,v=>{c.gameType=v;change()});
  parent.append(label('Вид игры',chooser),btn('Сгенерировать другой вариант',()=>{let words=shuffle(enabledWords()),m=chooser.value;if(!own(gameModes,m)){feedback.textContent='Выберите один из трёх генерируемых видов игры.';return}
   const set=(instruction,item)=>{c.gameType=m;c.instruction={text:instruction,adult:true};c.items=[item];change(true)};
   const abstain=()=>feedback.textContent='В словаре этого шага пока нет подходящего набора. Исходная игра сохранена.';
   if(m==='picture-word'){let r=words.find(x=>x.image),others=r?words.filter(x=>x.text!==r.text):[];if(!others.length)return abstain();return set('Выбери слово к рисунку.',{picture:{src:r.image,description:r.text},choices:shuffle([r.text,...others.slice(0,2).map(x=>x.text)]),answer:{text:r.text,adult:true}})}
   if(m==='match'||m==='fill-syllable'){let r=words.find(x=>x.syllables?.length>1);if(!r)return abstain();let first=r.syllables[0],last=r.syllables.at(-1),others=words.filter(x=>x.syllables?.[0]!==first);if(m==='match'){if(!others.length)return abstain();return set('Подбери к первому слогу слово, которое так начинается.',{prompt:first,choices:shuffle([r.text,...others.slice(0,2).map(x=>x.text)]),answer:{text:r.text,adult:true}})}let variants=[...new Set(words.flatMap(x=>x.syllables||[]))].filter(x=>x!==last);if(!variants.length)return abstain();return set('Взрослый называет слово «'+r.text+'». Верни пропущенный слог.',{prompt:r.syllables.slice(0,-1).join('·')+'·□',choices:shuffle([last,...variants.slice(0,2)]),answer:{text:last,adult:true}})}
   if(m==='add-letter'){let r=words.find(x=>[...x.text].length>1);if(!r)return abstain();let c=[...r.text],answer=c.pop(),variants=[...new Set(words.flatMap(x=>[...x.text.toLowerCase()]))].filter(x=>x!==answer.toLowerCase());if(!variants.length)return abstain();return set('Взрослый называет «'+r.text+'». Какой буквы не хватает?',{prompt:c.join('')+'□',choices:shuffle([answer,...variants.slice(0,2)]),answer:{text:answer,adult:true}})}
   if(m==='strike-syllable'){let sy=[...new Set(words.flatMap(x=>x.syllables||[]))];if(sy.length<2)return abstain();let [a,b]=shuffle(sy);return set('Вычеркни слог по образцу.',{prompt:a,choices:shuffle([a,b,a,b]),answer:{text:a,adult:true}})}
   if(m==='cipher'){let r=words.find(x=>x.syllables?.length>1&&new Set(x.syllables).size>1);if(!r)return abstain();let table=shuffle([...new Set(r.syllables)]),code=r.syllables.map(x=>1+table.indexOf(x)).join(' • ');return set('Расшифруй: '+table.map((v,i)=>(i+1)+' = '+v).join('; ')+'.',{prompt:code,answer:{text:r.text,adult:true}})}
   if(m==='syllables'){let r=words.find(x=>x.syllables?.length>1);if(!r){feedback.textContent='В словаре этого шага пока нет подходящего многосложного слова.';return}c.instruction='Собери слово из слогов.';c.items=[{choices:shuffle(r.syllables),answer:r.text}]}
   else{if(words.length<2){feedback.textContent='Для этой игры нужны два изученных слова. Исходная игра сохранена.';return}let w=words[0].text,other=words[1].text;c.instruction=m==='find'?'Найди слово по образцу.':'Найди слово, которое отличается.';c.items=m==='find'?[{prompt:w,choices:shuffle(words.slice(0,3).map(x=>x.text)),answer:w}]:[{choices:shuffle([w,w,other]),answer:other}]}
   c.gameType=m;change(true)}))
 }
 function warn(){let letters=new Set((s.knownLetters||[]).flatMap(x=>[...String(x).toLowerCase()]));let unknown=new Set(),later=new Set(),dmap=new Map(dict().map(r=>[deaccent(r.text),r]));function walk(x,key){if(typeof x==='string'){if(own(R.dictionary,x))x=R.dictionary[x].text;if(!['text','question','prompt','tokens','letters','choices','syllables','words','sentences','rows','columns','items','wordIds','left','right','answer'].includes(key))return;
   for(let word of deaccent(x).match(/[а-яё]+/gu)||[]){for(let ch of word)if(!letters.has(ch))unknown.add(ch);let rec=dmap.get(word);if(rec?.syllableTypes?.some(t=>!(s.knownSyllableTypes||[]).includes(t)))later.add(word)}}
   else if(Array.isArray(x))x.forEach(y=>walk(y,key));else if(x&&typeof x==='object'&&!x.adult)for(let [f,v] of Object.entries(x))walk(v,f)}
  for(let b of s.blocks)if(!b.hidden&&b.visible!==false&&!['parentTip','selfAssessment','picture','question'].includes(b.type))walk(b.content,'');
  let messages=[];if(unknown.size)messages.push('ещё не введены буквы '+[...unknown].join(', ').toUpperCase());if(later.size)messages.push('проверьте тип слога: '+[...later].slice(0,6).join(', '));notice.hidden=!messages.length;notice.textContent=messages.length?'Проверьте материал: '+messages.join('; ')+'. Сохранение разрешено.':''
 }
 function drag(handle,rowIndex){
  let start=null;handle.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();start=e.pointerId;handle.setPointerCapture?.(start);handle.classList.add('ed-dragging')};
  handle.onpointerup=e=>{if(start!==e.pointerId)return;start=null;handle.classList.remove('ed-dragging');let hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-row]');if(hit&&panel.contains(hit))reorder(rowIndex,s.blocks.findIndex(b=>b.id===hit.dataset.row))};
  handle.onpointercancel=()=>{start=null;handle.classList.remove('ed-dragging')}
 }
 function renderPanel(){panel.replaceChildren();let meta=E('details','ed-meta');meta.append(E('summary','','Название и цель листа'),label('Заголовок листа',input(s.title,v=>{s.title=v;change()})),label('Цель',input(s.goal,v=>{s.goal=v;change()})));opts(s,meta,'листа');panel.append(meta,E('h2','','Блоки листа'),E('p','ed-help','Перетащите блок за ⠿ или используйте Alt + ↑ / ↓. Двойной щелчок по тексту на листе открывает правку.'));
  const list=E('div','ed-list');for(let [i,b] of s.blocks.entries()){let row=E('div','ed-row');row.dataset.row=b.id;if(b.id===sel)row.classList.add('is-current');let handle=btn('⠿',()=>{},'ed-grip');handle.setAttribute('aria-label','Перетащить '+(b.title||b.settings?.title||T[b.type]));drag(handle,i,row);let choice=btn((i+1)+'. '+(b.title||b.settings?.title||T[b.type]||b.type)+(b.hidden||b.visible===false?' (скрыт)':''),()=>pick(b.id),'ed-pick');choice.setAttribute('aria-pressed',String(b.id===sel));choice.onkeydown=e=>{if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();reorder(i,i+(e.key==='ArrowUp'?-1:1))}};row.append(handle,choice);list.append(row)}panel.append(list);
  let chooseType=options(Object.entries(T),'warmup',()=>{}),adder=E('div','ed-actions');adder.append(label('Новый блок',chooseType),btn('Добавить',()=>{if(s.blocks.length>=128)return;let t=chooseType.value,b={id:uid(),type:t,title:T[t],content:templ(t)};s.blocks.splice(sel?s.blocks.findIndex(x=>x.id===sel)+1:s.blocks.length,0,b);sel=b.id;change(true)}));panel.append(adder);
  let b=selected();if(!b){panel.append(feedback);return}let p=E('section','ed-inspect');p.append(E('h2','','Выбранный блок'));let idx=s.blocks.indexOf(b),bar=E('div','ed-actions');let up=btn('↑ Выше',()=>reorder(idx,idx-1)),down=btn('↓ Ниже',()=>reorder(idx,idx+1));up.disabled=idx===0;down.disabled=idx===s.blocks.length-1;bar.append(up,down,btn('Дублировать',()=>{if(s.blocks.length>=128)return;let x=clone(b);x.id=uid();s.blocks.splice(idx+1,0,x);sel=x.id;change(true)}),btn(b.hidden||b.visible===false?'Показать':'Скрыть',()=>{let hidden=!(b.hidden||b.visible===false);b.hidden=hidden;b.visible=!hidden;change(true)}),btn('Удалить',()=>{if(!confirm('Удалить выбранный блок? Это действие можно отменить.'))return;s.blocks.splice(idx,1);sel=(s.blocks[idx]||s.blocks[idx-1])?.id||null;change(true)},'ed-danger'));p.append(bar);
  let typeOps=Object.entries(T);if(!own(T,b.type))typeOps.unshift([b.type,b.type]);p.append(label('Тип блока',options(typeOps,b.type,t=>{if(t===b.type)return;if(!confirm('Изменить вид блока и заменить его содержимое пустым шаблоном?')){renderPanel();return}b.title=T[t];b.type=t;b.content=templ(t);change(true)})),label('Заголовок блока',input(b.title??b.settings?.title??T[b.type],v=>{b.title=v;change()})));
  let c=b.content||(b.content={}),body=E('div','ed-content');if(b.type==='game')games(body,c);fields(body,c);
  if(b.type==='picture')images(body,c);else if(c.picture&&typeof c.picture==='object')images(body,c.picture);else if(c.image)images(body,c);else body.append(btn('Добавить иллюстрацию',()=>{c.picture={src:'',description:'Иллюстрация к заданию'};change(true)}));hint(body,b);p.append(body);opts(b,p,'блока');panel.append(p,feedback)
 }
 function draw(){renderPaper();renderPanel();warn();historyButtons()}
 function keys(e){if(!connected())return;if((e.ctrlKey||e.metaKey)&&!e.altKey&&['z','y','я','н'].includes(e.key.toLowerCase())){if(inline||e.isComposing)return;e.preventDefault();travel(e.shiftKey||['y','н'].includes(e.key.toLowerCase())?'redo':'undo')}}
 const onExit=()=>{if(!page.isConnected)cleanup()};let observer=new MutationObserver(onExit);observer.observe(app,{childList:true});
 document.addEventListener('keydown',keys);window.addEventListener('pagehide',persist);
 cleanup=()=>{if(!active)return;persist();active=false;observer.disconnect();document.removeEventListener('keydown',keys);window.removeEventListener('pagehide',persist);clearTimeout(timer)};draw();setstatus(R.store.warning?.()||'Правки сохраняются автоматически');return true
}
R.editor={open};
})(window.RW);
