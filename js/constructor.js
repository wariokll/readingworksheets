/* Offline worksheet builder. Store values are copied before editing. */
(function(R){
'use strict';
const U=R.util,id=()=>U.id(),copy=v=>JSON.parse(JSON.stringify(v));
const letters=[...'аоуыиэмнлрсзвфпбтдкгхеёюяьжшчщцйъ'];
const vowels='аеёиоуыэюя', C='бвгджзйклмнпрстфхцчшщ';
const types={vowel:'Гласная',cv:'СГ: ма',vc:'ГС: ам',cvc:'СГС: мак','initial-cluster':'Согласные рядом в начале','medial-cluster':'Согласные рядом внутри','final-cluster':'Согласные рядом в конце',soft:'Мягкость',iotated:'Е, Ё, Ю, Я',orthography:'ЖИ/ШИ, ЧА/ЩА, ЧУ/ЩУ'};
const activities={warmup:'Разминка',columns:'Карточки',ladder:'Лесенка',game:'Игра на совпадение',text:'Чтение с пониманием',question:'Вопрос',parentTip:'Совет взрослому',selfAssessment:'Самооценка'};
const initial=()=>({letters:[...'аомн'],types:['vowel','cv'],pace:'standard',check:5,tasks:['warmup','columns','game','text','question','parentTip','selfAssessment'],initialLetters:[],initialTypes:[]});
const seq=a=>Array.from(new Set(a)), chars=s=>[...String(s||'').toLowerCase().replace(/[^а-яё]/gu,'')],norm=s=>String(s||'').toLowerCase();
function queue(p){
 const units=[],ls=new Set(p.initialLetters||[]),ts=new Set(p.initialTypes||[]),add=(l,t)=>{if(l)ls.add(l);if(t)ts.add(t);units.push({l,t})};
 for(const l of p.letters){
  if(ls.has(l))continue;
  const t=vowels.includes(l)&&p.types.includes('vowel')&&!ts.has('vowel')?'vowel':null;
  add(l,t);
  if(p.types.includes('cv')&&!ts.has('cv')&&[...ls].some(c=>C.includes(c))&&[...ls].some(c=>vowels.includes(c)))add(null,'cv');
 }
 for(const t of p.types)if(!ts.has(t))add(null,t);
 return units;
}
function required(w){
 const ts=new Set(),x=norm(w.text),sy=w.syllables;
 if(!/^[а-яё]+$/u.test(x)||!Array.isArray(sy)||!sy.length||sy.some(y=>typeof y!=='string')||norm(sy.join(''))!==x)return null;
 const shape=s=>[...s].filter(y=>y!=='ь'&&y!=='ъ').map(y=>vowels.includes(y)?'v':'c').join('');
 const adds=z=>{if(z)ts.add(z)};
 for(const syll of sy){const z=shape(norm(syll));if(!z.includes('v'))return null;
  if(z==='v')adds('vowel');if(z.startsWith('c'))adds('cv');if(z.startsWith('v')&&z.endsWith('c'))adds('vc');if(z.startsWith('c')&&z.endsWith('c'))adds('cvc');
 }
 const shapeWord=shape(x);if(/^cc/.test(shapeWord))adds('initial-cluster');if(/v[c]{2,}v/.test(shapeWord))adds('medial-cluster');if(/cc$/.test(shapeWord))adds('final-cluster');
 if(/[ьёеюя]/u.test(x))adds('soft');if(/(?:^|[аеёиоуыэюяьъ])[еёюя]/u.test(x))adds('iotated');if(/(?:жи|ши|ча|ща|чу|щу)/u.test(x))adds('orthography');
 const aliases={v:'vowel','г':'vowel','сг':'cv','гс':'vc','сгс':'cvc'};
 for(const t of (w.syllableTypes||w.types||[])){const s=norm(t);if(types[aliases[s]||s])adds(aliases[s]||s)}
 return ts;
}
function pool(s){
 const ls=new Set(s.knownLetters),ts=new Set(s.knownSyllableTypes),out=new Map();
 const data=R.dictionary?.words||R.dictionary||{};
 for(const w of [...Object.values(data),...(R.seedWords||[])]){
  if(!w||typeof w.text!=='string'||(w.category&&w.category!=='word'))continue;
  const word=norm(w.text);if(!chars(word).every(c=>ls.has(c)))continue;
  const req=required(w);if(req&&[...req].every(t=>ts.has(t)))out.set(word,w.text);
 }
 return [...out.values()].sort((a,b)=>a.localeCompare(b,'ru'));
}
function rotate(a,n,k){if(!a.length)return [];const start=((n%a.length)+a.length)%a.length;return [...a.slice(start),...a.slice(0,start)].slice(0,k)}
const stories=[
 ['У мамы сын.','Кто есть у мамы?','Сын.'],
 ['Мама мыла раму.','Что мыла мама?','Раму.'],
 ['У дома кот.','Кто у дома?','Кот.'],
 ['У лисы нора.','Что есть у лисы?','Нора.'],
 ['На столе ваза.','Где стоит ваза?','На столе.'],
 ['У Миши мяч.','Что есть у Миши?','Мяч.']
];
function story(words,seed){const set=new Set(words.map(norm));const ok=stories.filter(row=>(row[0].toLowerCase().match(/[а-яё]+/g)||[]).every(x=>set.has(x)));return ok.length?ok[seed%ok.length]:null}
function makeBlock(type,s,no,seed,words){
 const ls=s.knownLetters,cs=ls.filter(x=>C.includes(x)),vs=ls.filter(x=>vowels.includes(x)),ts=s.knownSyllableTypes;
 const syl=[];if(ts.includes('cv'))for(const v of vs)for(const c of cs)if(!/[еёюя]/u.test(v)&&!/[жшчщ]/u.test(c))syl.push(c+v);
 if(ts.includes('vc'))for(const v of vs)for(const c of cs)if(!/[еёюя]/u.test(v))syl.push(v+c);
 const mode=words.length?'words':syl.length?'syllables':'letters',choices=words.length?words:syl.length?syl:ls;
 const pick=rotate(choices,seed+no,6),last=rotate(choices,seed+no+1,3);
 let c={},title=activities[type]||U.titles[type]||'Упражнение';
 if(type==='warmup'){
  const prior=s.priorLetters||[];c=prior.length?{letters:rotate(prior,seed,4)}:{instruction:'Хлопните один раз и попросите ребёнка повторить.'};
 }else if(type==='new'){c=s.newLetters.length?{letters:s.newLetters.slice()}:{[mode]:pick.slice(0,3)};title='Открытие';
 }else if(type==='columns'){c={[mode]:pick};title=mode==='words'?'Читаем слова':mode==='syllables'?'Читаем слоги':'Сравниваем буквы';
 }else if(type==='ladder'){c={rows:[last.slice(0,1),last.slice(0,2),last].filter(x=>x.length)};
 }else if(type==='game'){
  const target=pick[0];c={instruction:'Покажите образец. Ребёнок находит такую же карточку.',gameType:'find',items:target?[{prompt:target,choices:rotate(pick,1,6),answer:target}]:[]};
 }else if(type==='text'||type==='question'){
  const st=story(words,Math.abs(s.builderStory||0)),target=choices[0];
  const adult=text=>({text,adult:true});
  if(type==='text')c=st?{sentences:[st[0]]}:target?{instruction:'Взрослый называет карточку, ребёнок находит и читает её.',[mode]:[target]}:{instruction:'Попросите ребёнка повторить за вами хлопок.'};
  else c={question:adult(st?st[1]:target?'Какую карточку ты прочитал?':'Что ты повторил?'),answer:adult(st?st[2]:target||'Хлопок.')};
 }else if(type==='parentTip'){c={text:s.kind==='control'?'Не подсказывайте сразу. Отметьте, где ребёнок справился сам и к чему стоит вернуться.':'Сначала прочитайте образец вместе. Дайте ребёнку время на самостоятельную попытку.'};
 }else if(type==='selfAssessment'){c={};}
 else return null;
 return {id:id(),type,title,settings:{},content:c};
}
function generate(s,p,seed){
 s.builderStory=seed;const words=pool(s),tasks=p.tasks.slice();if(s.kind==='new'&&!tasks.includes('new'))tasks.splice(tasks.includes('warmup')?1:0,0,'new');
 s.blocks=tasks.map((t,i)=>makeBlock(t,s,i,seed,words)).filter(Boolean);
 s.builderGenerated=true;s.wordPoolSize=words.length;return s;
}
function plan(p,n,kid){
 const Q=queue(p),ls=[...(p.initialLetters||[])],ts=[...(p.initialTypes||[])],out=[];
 let idx=0,newInBatch=0,practiceDue=0,unit=0;
 const batch=p.pace==='fast'?3:p.pace==='slow'?1:p.letters.length<=10?1:2;
 for(let i=1;i<=n;i++){
  const control=i===n||i%p.check===0,isNew=!control&&!practiceDue&&idx<Q.length;
  const kind=control?'control':isNew?'new':'practice',u=isNew?Q[idx++]:{},priorLetters=ls.slice(),priorSyllableTypes=ts.slice();
  if(u.l)ls.push(u.l);if(u.t)ts.push(u.t);
  if(isNew){unit++;if(++newInBatch>=batch){practiceDue=p.pace==='slow'?2:1;newInBatch=0}}
  else if(!control&&practiceDue)practiceDue--;
  const focus=u.l?u.l.toUpperCase():u.t?types[u.t]:'';
  const s={id:id(),kitId:kid,number:i,unit,kind,title:focus?'Знакомимся: '+focus:control?'Проверяем себя':'Читаем увереннее',goal:focus?'Узнать и прочитать: '+focus:control?'Прочитать знакомые карточки самостоятельно':'Уверенно прочитать знакомый материал',newLetters:u.l?[u.l]:[],newSyllableTypes:u.t?[u.t]:[],priorLetters,priorSyllableTypes,knownLetters:ls.slice(),knownSyllableTypes:ts.slice(),blocks:[]};
  out.push(generate(s,p,i));
 }
 return out;
}
function paramsFrom(k){
 const p=Object.assign(initial(),k?.params?.builder||{});
 if(k&&!k.params?.builder&&k.sheets?.length){
  p.initialLetters=k.initialLetters||k.sheets[0].priorLetters||[];
  p.initialTypes=k.initialTypes||k.sheets[0].priorSyllableTypes||[];
  p.letters=seq(k.sheets.flatMap(s=>s.newLetters||[]));p.types=seq(k.sheets.flatMap(s=>s.newSyllableTypes||[]));
 }
 return p;
}
function fresh(source,duplicate){
 const k=source?copy(source):{id:id(),title:'Мой комплект',description:'Рабочие листы по чтению',level:1,params:{},sheets:[]};
 const p=paramsFrom(source);
 if(source)for(const sh of k.sheets)if(R.store.isEdited?.(source.id,sh.id))sh.builderModified=true;
 if(duplicate){k.id=id();k.title=source.title+' · моя копия';k.sheets.forEach(s=>{s.kitId=k.id;s.id=id();for(const b of s.blocks)b.id=id()})}
 if(!source)k.sheets=plan(p,12,k.id);k.initialLetters=[...p.initialLetters];k.initialTypes=[...p.initialTypes];k.params={...k.params,builder:p,controlEvery:p.check};return k;
}
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;return a};
const button=(txt,fn,tip)=>{const b=el('button',txt);b.type='button';b.onclick=fn;if(tip){b.title=tip;b.setAttribute('aria-label',tip)}return b};
const label=(txt,ctl)=>{const l=el('label');l.append(el('span',txt+' '),ctl);return l};
function optBox(choices,value,fn,caption){
 const e=el('select');e.setAttribute('aria-label',caption);
 Object.entries(choices).forEach(([v,t])=>{const o=el('option',t);o.value=v;e.append(o)});e.value=value;e.onchange=()=>fn(e.value);return e;
}
function checkField(parent,title,entries,selected,change){
 const f=el('fieldset',null,'panel');f.append(el('legend',title));const wrap=el('div',null,'toolbar');
 for(const [key,name] of entries){const input=el('input');input.type='checkbox';input.checked=selected.includes(key);
 const l=el('label');l.append(input,' '+name);wrap.append(l);input.onchange=()=>change(key,input.checked)}
 f.append(wrap);parent.append(f);
}
function download(k){const url=URL.createObjectURL(new Blob([R.store.exportJSON()],{type:'application/json;charset=utf-8'})),a=el('a');a.href=url;a.download='читаем-с-нуля.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
let current=null;
function open(kitId){
 if(current){current.focus();return}
 const original=kitId?R.store.getKit(kitId):null,published=original&&!R.store.isCustom(kitId);
 let k=fresh(original,published),before=JSON.stringify(k),p=k.params.builder,count=k.sheets.length,notice='',selected=-1,revision=0;
 const surface=el('dialog',null,'rw-builder'),form=el('div',null,'panel');surface.append(form);surface.setAttribute('aria-label','Конструктор комплекта');
 Object.assign(surface.style,{width:'min(62rem, 96vw)',maxWidth:'96vw',maxHeight:'90vh',overflow:'auto',border:'1px solid #aac4b2',borderRadius:'1rem',padding:'0'});
 const previous=document.activeElement;document.body.append(surface);current=surface;
 const dirty=()=>before!==JSON.stringify(k);
 function leave(force){if(!force&&dirty()&&!window.confirm('Закрыть конструктор без сохранения изменений?'))return false;surface.close();surface.remove();current=null;if(previous?.isConnected)previous.focus();return true}
 surface.addEventListener('cancel',e=>{e.preventDefault();leave(false)});
 function renew(){k.sheets.forEach((s,i)=>s.number=i+1);count=k.sheets.length;k.params.builder=p;k.params.controlEvery=p.check}
 function resetFrom(source,isCopy){if(dirty()&&!window.confirm('Открыть другой комплект и отказаться от несохранённых изменений?')){draw();return}k=fresh(source,isCopy);p=k.params.builder;count=k.sheets.length;before=JSON.stringify(k);selected=-1;notice='';draw()}
 function replacePlan(newN,newP){
  if(!Number.isInteger(newN)||newN<1||newN>120){notice='Укажите целое число от 1 до 120.';draw();return}
  if(!newP.tasks.some(t=>['columns','ladder','game'].includes(t))){notice='Оставьте хотя бы одно задание для чтения.';draw();return}
  const generated=plan(newP,newN,k.id),old=k.sheets;
  const same=(a,b)=>a.kind===b.kind&&['priorLetters','newLetters','knownLetters','knownSyllableTypes','newSyllableTypes'].every(key=>JSON.stringify(a[key]||[])===JSON.stringify(b[key]||[]));
  const tasksChanged=String(newP.tasks)!==String(p.tasks);
  let removed=0;const next=generated.map((s,i)=>{
   const prev=old[i];if(!prev)return s;if(!tasksChanged&&same(prev,s))return prev;
   if(!prev.builderGenerated||prev.builderModified||R.store.isEdited?.(k.id,prev.id))removed++;
   s.id=prev.id;return s;
  });
  removed+=old.slice(newN).filter(s=>!s.builderGenerated||s.builderModified||R.store.isEdited?.(k.id,s.id)).length;
  if(removed&&!window.confirm('Продолжить пересчёт? Будут заменены или удалены авторские листы либо листы с правками: '+removed+'.')){draw();return}
  k.sheets=next;p=newP;k.initialLetters=[...p.initialLetters];k.initialTypes=[...p.initialTypes];selected=-1;renew();notice='Расписание пересчитано.';draw();
 }
 function configure(key,val){const next=copy(p);next[key]=val;replacePlan(count,next)}
 function toggle(key,v,checked){const a=p[key].filter(x=>x!==v);if(checked)a.push(v);configure(key,key==='letters'?letters.filter(c=>a.includes(c)):a)}
 function move(a,b){if(a===b||b<0||b>=count)return;const [s]=k.sheets.splice(a,1);k.sheets.splice(b,0,s);selected=b;renew();notice='Порядок изменён. Проверка учитывает новое место каждого листа.';draw()}
 function approved(s,txt){return (s.builderGenerated&&!s.builderModified&&!R.store.isEdited?.(k.id,s.id))||window.confirm(txt)}
 function save(exit,dl){
  if(!k.title.trim()){notice='Введите название комплекта.';draw();form.querySelector('[data-name]').focus();return}
  try{renew();R.store.saveKit(k);before=JSON.stringify(k);if(dl)download(k);
   if(exit){leave(true);R.ui?.openKit?.(k.id)}else{notice=R.store.warning?.()||'Комплект сохранён. Экспорт включает все ваши комплекты и правки.';draw()}
  }catch(e){notice='Не удалось сохранить: '+e.message;draw()}
 }
 function regeneration(s,i,bi){
  if(!approved(s,'Заменить содержимое '+(bi<0?'этого листа':'этого блока')+'? Правки в нём будут потеряны.'))return;
  const seed=++revision+(s.builderRevision||0)+i;
  if(bi<0){generate(s,p,seed);s.builderModified=false}
  else {const b=s.blocks[bi];let next=makeBlock(b.type,s,bi,seed,pool(s));
   if(!next){const options=Object.values(R.kits||{}).flatMap(kk=>(kk.sheets||[]).filter(x=>(x.knownLetters||[]).every(l=>s.knownLetters.includes(l))&&(x.knownSyllableTypes||[]).every(t=>s.knownSyllableTypes.includes(t))).flatMap(x=>(x.blocks||[]).filter(z=>z.type===b.type)));
    if(options.length)next=copy(options[seed%options.length]);
   }
   if(!next){notice='В доступном материале пока нет другого образца этого блока. Блок оставлен без изменений.';draw();return}
   next.id=b.id;s.blocks[bi]=next;s.builderModified=true;
  }
  s.builderRevision=seed;notice='Материал обновлён.';draw();
 }
 function report(){
  const raw=R.validator?.validate?.([k],R.dictionary,{edited:true,initialLetters:p.initialLetters,initialTypes:p.initialTypes});
  const issues=(raw?.issues||[]).map(x=>'Лист '+(k.sheets.find(s=>s.id===x.sheetId)?.number||'?')+': '+x.message+(x.word?' («'+x.word+'»)':''));
  if(!raw)issues.push('Проверка прогрессии недоступна: модуль проверки не загрузился.');
  const introduced=new Set([...p.initialLetters,...k.sheets.flatMap(s=>s.newLetters||[])]),notCovered=p.letters.filter(l=>!introduced.has(l));
  const studied=new Set([...p.initialTypes,...k.sheets.flatMap(s=>s.newSyllableTypes||[])]),pending=p.types.filter(t=>!studied.has(t));
  if(notCovered.length||pending.length)issues.push('Для всего плана не хватает листов. Ещё не введены: '+[...notCovered.map(l=>l.toUpperCase()),...pending.map(t=>types[t])].join(', ')+'. Увеличьте количество листов.');
  const empty=k.sheets.filter(s=>s.builderGenerated&&s.wordPoolSize===0);
  if(empty.length)issues.push('Для '+empty.length+' листов в словаре пока нет подходящих слов. Использованы знакомые буквы или слоги.');
  if(!p.letters.length&&!p.initialLetters.length)issues.push('Выберите буквы: ребёнку пока нечего читать.');
  return seq(issues);
 }
 function draw(){
  const y=surface.scrollTop,focusKey=document.activeElement?.dataset?.focus;form.replaceChildren();
  form.append(el('p','МАСТЕРСКАЯ ЧТЕНИЯ','eyebrow'),el('h2','Конструктор комплекта'),el('p','Выберите материал. Порядок листов и все изменения можно проверить до сохранения.','muted'));
  const actions=el('div',null,'toolbar'),catalog=R.store.listKits(),source=optBox(Object.fromEntries([['','Копировать готовый комплект…'],...catalog.map(x=>[x.id,x.title])]),'',v=>{if(v)resetFrom(R.store.getKit(v),true)},'Основа для копии');
  actions.append(button('С нуля',()=>resetFrom(null,false)),source,button('Закрыть',()=>leave(false)));form.append(actions);
  const title=el('input');title.value=k.title;title.maxLength=160;title.dataset.name='';title.oninput=()=>{k.title=title.value};form.append(label('Название',title));
  const controls=el('div',null,'toolbar'),n=el('input');n.type='number';n.min=1;n.max=120;n.step=1;n.value=count;n.style.width='5.5em';n.dataset.focus='count';n.onchange=()=>replacePlan(n.valueAsNumber,copy(p));
  const minus=button('−',()=>replacePlan(count-1,copy(p)),'Уменьшить число листов');minus.disabled=count<=1;
  const plus=button('+',()=>replacePlan(count+1,copy(p)),'Добавить и сгенерировать лист');plus.disabled=count>=120;
  const speed=optBox({slow:'Медленнее',standard:'Стандарт',fast:'Быстрее'},p.pace,v=>configure('pace',v),'Темп');
  const freq=optBox(Object.fromEntries([3,4,5,6,8,10].map(v=>[v,'Каждый '+v+'-й'])),p.check,v=>configure('check',Number(v)),'Частота контроля');
  controls.append(label('Количество листов',n),minus,plus,label('Темп',speed),label('Контроль',freq));form.append(controls);
  const options=el('details');options.open=!!k.params.builderOptions;options.ontoggle=()=>{if(options.isConnected)options.dataset.open=String(options.open)};
  const summary=el('summary','Буквы, типы слогов и задания');options.append(summary);
  if(p.initialLetters.length||p.initialTypes.length)options.append(el('p','До начала комплекта знакомы: '+[...p.initialLetters.map(l=>l.toUpperCase()),...p.initialTypes.map(t=>types[t]||t)].join(', ')+'.','muted'));
  checkField(options,'Буквы для изучения',letters.map(l=>[l,l.toUpperCase()]),p.letters,(v,on)=>{k.params.builderOptions=true;toggle('letters',v,on)});
  checkField(options,'Структуры для изучения',Object.entries(types),p.types,(v,on)=>{k.params.builderOptions=true;toggle('types',v,on)});
  checkField(options,'Виды заданий',Object.entries(activities),p.tasks,(v,on)=>{k.params.builderOptions=true;toggle('tasks',v,on)});
  form.append(options);
  const tally=Object.keys(U.kinds).map(key=>U.kinds[key]+': '+k.sheets.filter(s=>s.kind===key).length);form.append(el('p',tally.join(' · ')));
  const result=el('div',notice);result.setAttribute('role','status');form.append(result);
  const issues=report(),rr=el('details');rr.append(el('summary',issues.length?'Проверка: замечаний '+issues.length:'Прогрессия проверена: замечаний нет'));
  if(issues.length){const ul=el('ul');for(const issue of issues)ul.append(el('li',issue));rr.append(ul)}form.append(rr);
  const list=el('ol');list.style.paddingInlineStart='1.8rem';
  k.sheets.forEach((s,i)=>{
   const li=el('li',null,'panel');li.style.marginBlock='.55rem';li.dataset.index=i;
   li.append(el('strong',s.title),el('p',U.kinds[s.kind]+' · '+(s.goal||''),'muted'));
   const bar=el('div',null,'toolbar'),handle=button('⠿',()=>{},'Перетащить лист '+(i+1));handle.style.touchAction='none';handle.style.cursor='grab';
   handle.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();handle.setPointerCapture?.(e.pointerId);li.style.outline='2px solid #498270'};
   handle.onpointerup=e=>{li.style.outline='';const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('li[data-index]');if(hit&&list.contains(hit))move(i,Number(hit.dataset.index))};
   handle.onpointercancel=()=>{li.style.outline=''};
   const up=button('↑',()=>move(i,i-1),'Переместить лист '+(i+1)+' выше'),down=button('↓',()=>move(i,i+1),'Переместить лист '+(i+1)+' ниже');up.disabled=i===0;down.disabled=i===count-1;
   const details=button(selected===i?'Скрыть блоки':'Блоки',()=>{selected=selected===i?-1:i;draw()});details.setAttribute('aria-expanded',String(selected===i));
   const dup=button('Дублировать',()=>{const v=copy(s);v.id=id();v.title+=' · копия';v.blocks.forEach(b=>b.id=id());v.builderModified=true;k.sheets.splice(i+1,0,v);selected=i+1;renew();draw()});dup.disabled=count>=120;
   const del=button('Удалить',()=>{if(!window.confirm('Удалить лист «'+s.title+'» из этого комплекта? Несохранённые правки листа будут потеряны.'))return;k.sheets.splice(i,1);selected=-1;renew();draw()});del.disabled=count===1;
   bar.append(handle,up,down,details,dup,del,button('Сгенерировать заново',()=>regeneration(s,i,-1)));li.append(bar);
   if(selected===i){const section=el('div');for(const [bi,b] of s.blocks.entries()){const item=el('div',null,'toolbar');item.append(el('span',b.title||b.settings?.title||U.titles[b.type]||b.type),button('Обновить блок',()=>regeneration(s,i,bi),'Обновить блок '+(bi+1)));section.append(item)}li.append(section)}
   list.append(li);
  });form.append(list);
  const foot=el('div',null,'toolbar');foot.append(button('Сохранить комплект',()=>save(true,false)),button('Сохранить и скачать JSON',()=>save(false,true)),button('Закрыть без сохранения',()=>leave(false)));form.append(foot);
  surface.scrollTop=y;if(focusKey==='count')n.focus({preventScroll:true});
 }
 draw();surface.showModal();return surface;
}
R.builder={open,plan:(params,count,kid)=>plan({...initial(),...params},count,kid||id()),availableWords:pool};
})(window.RW);
