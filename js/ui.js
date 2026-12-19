(function(R){
'use strict';
const U=R.util,S=R.store,E=U.el,app=document.querySelector('#app'),status=document.querySelector('#status'),ink=document.querySelector('#ink-toggle');
let observed=null,lastRoute='',selection=new Set(),selectionKit='',active=[],playMount=null,playSetup=null;
const B=(txt,fn,cls='button')=>U.button(txt,fn,cls);
function say(message){status.textContent=message}
function go(...parts){const dest='#'+parts.map(encodeURIComponent).join('/');if(location.hash===dest)refresh();else location.hash=dest}
function href(txt,...parts){const a=E('a','link',txt);a.href='#'+parts.map(encodeURIComponent).join('/');return a}
function cb(txt,v,fn){const l=E('label','check-label'),input=E('input');input.type='checkbox';input.checked=v;input.addEventListener('change',()=>fn(input.checked));l.append(input,' ',txt);return l}
function bar(...nodes){const b=E('div','toolbar');b.append(...nodes);return b}
function head(kicker,title,desc){const h=E('header','page-head');h.append(E('p','eyebrow',kicker),E('h1','page-title',title));if(desc)h.append(E('p','page-description',desc));return h}
function tellError(error){say(error.message||'Не удалось выполнить действие.')}
function act(fn){return async()=>{try{await fn()}catch(err){tellError(err)}}}
function count(k){const n=k.sheets.length,d=k.sheets.filter(s=>S.done(k.id,s.id)).length;return {n,d,label:'Пройдено: '+d+' из '+n}}
function syncInk(){const v=S.ink();document.body.classList.toggle('ink',v);ink.setAttribute('aria-pressed',String(v));ink.textContent=v?'Чёрно-белый режим':'Цветной режим';ink.title=v?'Переключить на цветной режим':'Включить экономную чёрно-белую печать'}
ink.addEventListener('click',()=>{S.setInk(!S.ink());syncInk()});
function startBuilder(id){if(R.builder?.open)R.builder.open(id);else say('Конструктор не загружен. Проверьте полноту папки приложения.')}
function exportBackup(){
 const a=E('a'),url=URL.createObjectURL(new Blob([S.exportJSON()],{type:'application/json'}));a.href=url;a.download='читаем-с-нуля-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function backup(){
 const details=E('details','backup-panel');details.append(E('summary','','Сохранения и перенос'));
 const file=E('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 file.onchange=async()=>{const f=file.files[0];if(!f)return;try{if(f.size>16000000)throw new Error('Файл слишком большой.');
  if(!confirm('Заменить текущие правки и прогресс данными из файла?'))return;
  S.importJSON(await f.text());refresh();say('Сохранение импортировано.')}catch(err){tellError(err)}finally{file.value=''}};
 details.append(E('p','','Правки, избранные оценки и отметки остаются в этом браузере. Для переноса на другое устройство скачайте JSON.'),
 bar(B('Скачать JSON',exportBackup),B('Импортировать JSON',()=>file.click()),B('Сбросить все правки',()=>{if(confirm('Удалить все ваши комплекты, правки и отметки? Исходные комплекты останутся.')){S.resetAll();refresh();say('Правки и прогресс сброшены.')}})),file);return details
}
function plan(){
 const d=E('details','plan'),summary=E('summary','','План обучения и расчёт листов'),table=E('table'),caption=E('caption','','План комплектов');
 const hr=E('tr');for(const col of ['Комплект','Что изучаем','Новых','Закрепление','Контроль','Всего']){const t=E('th','',col);t.scope='col';hr.append(t)}
 const h=E('thead');h.append(hr);const body=E('tbody');
 for(const p of R.plan||[]){const tr=E('tr');for(const x of [p.title,(p.units||[]).join('; '),p.newCount,p.practiceCount,p.controlCount,p.total])tr.append(E('td','',x));body.append(tr)}
 table.append(caption,h,body);const wrap=E('div','table-scroll');wrap.append(table);d.append(summary,wrap);return d
}
function home(){
 const kits=S.listKits(),hero=head('Библиотека рабочих листов','Читаем с нуля','От первой буквы до небольшого рассказа. Выберите лист, чтобы поиграть или распечатать его.');hero.classList.add('home-hero');
 const wrap=E('section','catalog'),grid=E('div','kit-grid'),search=E('input','search'),select=E('select'),letter=E('select'),tally=E('p','filter-result');search.type='search';search.placeholder='Название или буква';search.setAttribute('aria-label','Поиск комплектов');
 function option(sel,value,text){const o=E('option','',text);o.value=value;sel.append(o)}
 select.setAttribute('aria-label','Тип комплекта');option(select,'','Все комплекты');option(select,'base','Готовые');option(select,'mine','Мои');
 letter.setAttribute('aria-label','Изучаемая буква');option(letter,'','Любая буква');for(const ch of 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ')option(letter,ch.toLowerCase(),ch);
 function fill(){grid.replaceChildren();let visible=0;const q=search.value.toLowerCase().trim();
  kits.forEach((k,i)=>{const pp=R.plan.find(x=>x.id===k.id),ls=[...new Set(k.sheets.flatMap(s=>s.newLetters||[]).map(x=>x.toLowerCase()))];
   if(select.value==='mine'&&!S.isCustom(k.id)||select.value==='base'&&S.isCustom(k.id)||letter.value&&!ls.includes(letter.value))return;
   const hay=[k.title,k.description,pp?.units?.join(' '),ls.join(' ')].join(' ').toLowerCase();if(q&&!hay.includes(q))return;
   const c=count(k),card=E('article','kit-card');card.append(E('span','eyebrow',S.isCustom(k.id)?'Мой комплект':'Комплект '+String(i+1).padStart(2,'0')));
   const title=E('h3');title.append(href(k.title,'kit',k.id));const prog=E('progress');prog.value=c.d;prog.max=Math.max(1,c.n);prog.setAttribute('aria-label',c.label);
   card.append(title,E('p','kit-description',k.description||pp?.units?.join(' · ')||''),E('p','kit-count','Листов: '+c.n),prog,E('span','progress-label',c.label));grid.append(card);visible++});
  tally.textContent='Найдено комплектов: '+visible;if(!visible)grid.append(E('p','empty','Ничего не найдено. Попробуйте другую букву или снимите фильтр.'))
 }search.oninput=fill;select.onchange=fill;letter.onchange=fill;
 wrap.append(E('h2','','Комплекты'),bar(search,select,letter),tally,grid);app.append(hero,bar(B('Создать свой комплект',()=>startBuilder(),'button primary'),href('Как заниматься','guide'),href('Игровая тренировка','training'),href('Альбом наклеек','album')),wrap,plan(),backup());fill();
 R.print.prepare([]);active=[]
}
function syncPrint(k){active=k.sheets.filter(s=>selection.has(s.id));R.print.prepare(active.length?active:k.sheets)}
function printBar(action){return B('Печать / PDF',act(action),'button primary')}
function printNote(){return E('p','print-note','Для PDF выберите «Сохранить как PDF». Бумага A4, масштаб 100%, колонтитулы браузера выключены.')}
function kitView(k){
 if(selectionKit!==k.id){selection.clear();selectionKit=k.id}
 const c=count(k),list=E('ol','sheet-list'),printChecked=B('Печать выбранных',act(()=>R.print.run(k.sheets.filter(s=>selection.has(s.id)))));
 function update(){printChecked.disabled=!selection.size;printChecked.textContent=selection.size?'Печать выбранных ('+selection.size+')':'Печать выбранных';syncPrint(k)}
 app.append(href('← Все комплекты','home'),head('Комплект · '+c.label,k.title,k.description),
 bar(B('Печать всего комплекта',act(()=>R.print.run(k.sheets)),'button primary'),printChecked,...(k.sheets.length?[href('▶ Играть','play',k.id,k.sheets.find(s=>!S.done(k.id,s.id))?.id||k.sheets[0].id)]:[]),href('Игровая тренировка','training',k.id),href('Результаты','results',k.id),href('Альбом наклеек','album',k.id),href('Ответы и подсказки родителю','answers',k.id),B('Создать на основе',()=>startBuilder(k.id))),printNote(),list);
 for(const s of k.sheets){const item=E('li','sheet-card'),mini=E('div','sheet-mini'),lines=E('span','mini-lines');mini.setAttribute('aria-hidden','true');
  mini.append(E('span','mini-number','№ '+s.number),E('span','mini-heading',s.title),lines);for(const b of s.blocks.filter(x=>!x.hidden&&x.visible!==false).slice(0,4))lines.append(E('span','mini-line',b.title||b.settings?.title||U.titles[b.type]||'Задание'));
  const box=E('div','sheet-card-body'),h=E('h3');h.append(href(s.title,'sheet',k.id,s.id));box.append(E('span','kind '+s.kind,'Лист '+s.number+' · '+U.kinds[s.kind]),h,E('p','',s.goal||''));
  const controls=bar(cb('Для печати',selection.has(s.id),on=>{if(on)selection.add(s.id);else selection.delete(s.id);update()}),cb('Пройден',S.done(k.id,s.id),on=>{S.setDone(k.id,s.id,on);refresh()}));item.append(mini,box,controls);list.append(item)
 }update()
}
function fitPreview(sc,space){
 const update=()=>{const scale=Math.min(1,Math.max(.15,(sc.clientWidth-4)/(210*96/25.4)));space.style.setProperty('--preview-scale',String(scale));
 // Inline dimensions make the transformed page occupy precisely the downscaled flow space.
 space.style.width=(210*96/25.4*scale)+'px';space.style.height=(297*96/25.4*scale)+'px';
 const sheet=space.firstElementChild;if(sheet){sheet.style.transform='scale('+scale+')';sheet.style.transformOrigin='top left'}
 };update();if(window.ResizeObserver){observed=new ResizeObserver(update);observed.observe(sc)}
}
function sheetView(k,s){
 const n=k.sheets.findIndex(x=>x.id===s.id),sc=E('div','preview-scroll'),space=E('div','preview-space');
 const edit=B('Редактировать',()=>go('editor',k.id,s.id)),dup=B('Дублировать',act(()=>{const nu=S.duplicate(k.id,s.id);go('sheet',nu.kitId,nu.sheetId)}));
 const nav=bar();if(n>0)nav.append(href('← Предыдущий','sheet',k.id,k.sheets[n-1].id));nav.append(E('span','','Лист '+(n+1)+' из '+k.sheets.length));if(n+1<k.sheets.length)nav.append(href('Следующий →','sheet',k.id,k.sheets[n+1].id));
 app.append(href('← '+k.title,'kit',k.id),head(U.kinds[s.kind],s.title),nav,bar(href('▶ Играть','play',k.id,s.id),printBar(()=>R.print.run([s])),edit,dup,cb('Пройден',S.done(k.id,s.id),v=>S.setDone(k.id,s.id,v))),printNote(),sc);
 sc.append(space);space.append(R.render.sheet(s,{interactive:true}));fitPreview(sc,space);R.print.prepare([s]);active=[s]
}
function playView(k,s,onlyBlockId){
 const back=onlyBlockId?href('← К редактору','editor',k.id,s.id):href('← К листу','sheet',k.id,s.id);
 const options=E('section','rw-play-options'), content=E('div','rw-play-container');
 function select(label,values){const l=E('label','rw-play-option'),n=E('select');l.append(E('span','',label),n);for(const [v,t] of values){const o=E('option','',t);o.value=v;n.append(o)}return [l,n]}
 const [difficultyLabel,difficulty]=select('Сложность',[['easy','Попроще'],['normal','Посложнее']]);
 const [modeLabel,mode]=select('Как играть',[['solo','Самостоятельно'],['parent','Со взрослым']]);
 const open=B('Начать занятие',start,'button primary');
 const audio=R.interactive.audio?.create();
 const listenToggle=B('Включить задания на слух',()=>{
  const state=audio?.getState();if(state?.speechAvailable)audio.setEnabled(!state.enabled)
 });
 const unsubscribe=audio?.subscribe(state=>{
  listenToggle.hidden=!state.speechAvailable;
  listenToggle.setAttribute('aria-pressed',String(state.enabled&&state.speechAvailable));
  listenToggle.textContent=state.enabled?'Задания на слух включены':'Включить задания на слух';
 });
 playSetup=()=>{unsubscribe?.();audio?.destroy()};
 const results=E('p','rw-play-summary');results.setAttribute('role','status');
 const prior=S.playStats();
 results.textContent=prior.stickers[k.id]?'★ Наклейка комплекта уже получена.':'';
 function start(){
  playMount?.destroy();const plan=R.interactive.plan(k.id,s.id,{difficulty:difficulty.value,mode:mode.value,onlyBlockId,audioState:audio?.getState()});
  if(onlyBlockId)open.textContent='Начать просмотр заново';
  else open.textContent='Начать заново';
  const missed=new Set();let saved=false,attempts=0;
  playMount=R.interactive.mount(content,plan,{audio,
    onAttempt(a){attempts++;if(!a.correct)for(const id of a.wordIds||[])missed.add(id)},
    onComplete(summary){
      if(onlyBlockId||saved)return;
      saved=true;
      try{S.finishPlay(k.id,s.id,summary,{mode:plan.mode,difficulty:plan.difficulty,attempts,mistakes:[...missed]});const stars=S.stars(k.id,s.id);results.textContent=stars?'Лучший результат: '+stars+' из 3 звёзд. ★ Наклейка комплекта.':''}
      catch(e){tellError(e)}
    }
  });
 }
 options.append(difficultyLabel,modeLabel,open,listenToggle);
 app.append(back,head('Интерактивное занятие',s.title,'Тот же материал, что и на печатном листе. '+(onlyBlockId?'В предпросмотре результат не записывается.':'Звёзды и наклейка сохраняются в этом браузере.')),options,results,content);
 R.print.prepare([s]);active=[s];
}
function resultsView(k){
 const play=S.playStats(), details=play.results[k.id]||{}, stats=count(k);
 const earned=R.interactive.extras.earnedStars(k.id,play), problem=new Map();
 for(const data of Object.values(details))for(const id of data.mistakes)
  if(U.own(R.dictionary,id))problem.set(id,{text:R.dictionary[id].text,count:(problem.get(id)?.count||0)+1});
 const panel=E('section','rw-results'), related=k.sheets.filter(s=>details[s.id]?.mistakes.length);
 panel.append(E('h2','','Прогресс'),E('p','',stats.label+' · ★ '+earned+' звёзд'),E('p','',play.stickers[k.id]?'Наклейка первого занятия получена.':'Наклейка появится после первого занятия.'));
 const words=E('section','rw-results');words.append(E('h2','','Слова для повторения'));
 if(!problem.size)words.append(E('p','','Пока нет слов из ошибок. Если упражнение было только на буквы, оно не добавляет слово в список.'));
 else {const ol=E('ul');for(const p of [...problem.values()].sort((a,b)=>b.count-a.count).slice(0,30))ol.append(E('li','',p.text));words.append(ol)}
 if(related.length)words.append(href('Повторить лист №'+related[0].number,'play',k.id,related[0].id));
 const repeat=R.interactive.extras.practiceSheet(k,play);
 if(repeat)words.append(B('Распечатать повторение',act(()=>R.print.run([repeat])),'button primary'));
 app.append(href('← К комплекту','kit',k.id),head('Для взрослого','Результаты',k.title),panel,words);
 R.print.prepare([]);active=[];
}
function trainingView(k){
 const training=R.interactive.training, selection=E('fieldset','rw-training-options');
 const kits=S.listKits(), picked=new Set([k?.id||kits[0]?.id].filter(Boolean));
 selection.append(E('legend','','Из каких комплектов брать задания?'));
 for(const kit of kits)selection.append(cb(kit.title,picked.has(kit.id),v=>{if(v)picked.add(kit.id);else picked.delete(kit.id)}));
 const choose=(title,opts)=>{
  const label=E('label','rw-play-option'),node=E('select');
  for(const [value,name] of opts){const o=E('option','',name);o.value=value;node.append(o)}
  label.append(E('span','',title),node);return {label,node};
 };
 const genre=choose('Тип задания',[['any','Все подходящие'],...Object.entries(training.types)]);
 const level=choose('Сложность',[['easy','Попроще'],['normal','Посложнее']]);
 const mode=choose('Как играть',[['solo','Самостоятельно'],['parent','Со взрослым']]);
 let only=false;
 const mistakes=cb('Только ошибки прошлого раза',false,v=>{only=v});
 const body=E('div','rw-play-container'),note=E('p','rw-play-summary');
 note.setAttribute('role','status');
 function run(purpose){
  playMount?.destroy();playMount=null;
  const saved=S.playStats();
  const now=new Date(),day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  const plan=training.build({now:day,kitIds:[...picked],type:genre.node.value,difficulty:level.node.value,mode:mode.node.value,purpose,onlyMistakes:only,reviewState:saved.review,limit:10});
  if(!plan.count){body.replaceChildren();note.textContent=plan.notes.join(' ');return}
  note.textContent=plan.count+' заданий · '+plan.durationLabel.toLowerCase()+'. В своём темпе.';
  const marked=new Map(), answers=[];
  playMount=R.interactive.mount(body,plan,{
    onAttempt(a){if(!a.correct)marked.set(a.itemId,new Set(a.wordIds||[]));},
    onProgress(a){
      if(a.status==='skipped')return;
      const src=plan.sourceIndex[a.itemId];if(!src)return;
      const ids=(src.wordIds?.length?src.wordIds:[src.wordId]).filter(Boolean);
      const missed=marked.get(a.itemId);
      for(const id of ids)answers.push({kitId:src.kitId,sheetId:src.sheetId,wordId:id,
        correct:(a.status==='correct'||a.status==='read')&&!missed?.has(id)&&!(missed&&!missed.size)});
    },
    onComplete(){S.finishTraining(answers);note.textContent='Тренировка завершена. Отметки исходных листов не изменились.'}
  });
 }
 app.append(k?href('← К комплекту','kit',k.id):href('← К комплектам','home'),
  head('Интерактив','Игровая тренировка','До 10 заданий из уже знакомых листов. Секундомера нет.'),selection,
  bar(genre.label,level.label,mode.label),mistakes,
  bar(B('Начать тренировку',()=>run('practice'),'button primary'),B('Повторить изученное',()=>run('repeat'))),note,body);
 R.print.prepare([]);active=[];
}
function albumView(k){
 const play=S.playStats(), ext=R.interactive.extras, kits=k?[k]:S.listKits();
 const tabs=kits.map(kit=>href(kit.title,'album',kit.id));
 app.append(k?href('← К комплекту','kit',k.id):href('← К комплектам','home'),head('Награды','Альбом наклеек','Новые изображения открываются за занятия. Наклейки не исчезают от ошибок или пропусков.'));
 if(!k)app.append(bar(...tabs));
 for(const kit of kits){
  const total=ext.earnedStars(kit.id,play),earned=new Set(ext.availableTags(kit.id,play).map(t=>t.id));
  const panel=E('section','rw-results');panel.append(E('h2','',kit.title),E('p','','★ '+total+' звёзд за лучшие занятия'));
  const grid=E('ul','rw-album-grid');
  for(const tag of (k?ext.stickerTags:ext.stickerTags.filter(t=>earned.has(t.id)))){
   const tile=E('li','rw-album-tile'),have=earned.has(tag.id);
   if(have){tile.append(ext.picture(tag),E('span','',tag.label));tile.classList.add('is-unlocked')}
   else tile.append(E('span','','Закрыто'),E('span','',tag.goal?'Открывается за '+tag.goal+' звёзд':'Открывается после первого занятия'));
   grid.append(tile)
  }
  if(!grid.children.length)panel.append(E('p','','Пока нет наклеек.'));else panel.append(grid);
  app.append(panel)
 }
 R.print.prepare([]);active=[];
}
function answersView(k){app.append(href('← '+k.title,'kit',k.id),head('Для взрослого','Ответы и подсказки',k.title),bar(printBar(()=>R.print.run([],k))),printNote());
 const list=E('ol','answer-list');for(const s of k.sheets){const item=E('li'),h=E('h3');h.append(href('Лист '+s.number+'. '+s.title,'sheet',k.id,s.id));item.append(h);for(const x of R.print.response(s))item.append(E('p','',x));list.append(item)}app.append(list);R.print.prepare([],k)
}
function guide(){app.append(href('← К комплектам','home'),head('Для взрослого','Как заниматься','Короткие занятия по 10–15 минут каждый день полезнее редких длинных уроков.'));
 const dl=E('div','guide');for(const [t,p] of [
 ['Выберите лист','Начните с первого комплекта или знакомых букв. Напечатайте один лист на A4. Если ребёнок ещё не читает, прочитайте ему инструкции.'],
 ['Читайте вместе','Покажите букву, произнесите звук. Прочитайте слог вслух вместе, затем предложите ребёнку повторить и попробовать самому. Не торопите и не сравнивайте скорость.'],
 ['Если трудно','Вернитесь на предыдущий лист, прочитайте хором или оставьте только одну строку. Если ребёнок устал, сделайте паузу.'],
 ['Отметьте успех','Похвалите за конкретное усилие: «Ты соединил два звука сам». Предложите закрасить звёзды и отметить лист пройденным.'],
 ['Подстройте под ребёнка','На странице листа нажмите «Редактировать». Печатайте один лист, отмеченные листы или весь комплект. Пользовательские материалы остаются в браузере: сохраните JSON для переноса.']
 ]){const s=E('section');s.append(E('h2','',t),E('p','',p));dl.append(s)}app.append(dl);R.print.prepare([])}
function refresh(){
 if(playMount){playMount.destroy();playMount=null}if(playSetup){playSetup();playSetup=null}if(observed){observed.disconnect();observed=null}syncInk();app.replaceChildren();status.textContent=S.warning();let parts=[];
 try{parts=location.hash.slice(1).split('/').map(decodeURIComponent)}catch{}
 const [view,id,sid]=parts,k=id?S.getKit(id):null,s=k?.sheets.find(x=>x.id===sid);
 if(view==='guide')guide();else if(view==='kit'&&k)kitView(k);else if(view==='sheet'&&s)sheetView(k,s);else if(view==='answers'&&k)answersView(k);else if(view==='results'&&k)resultsView(k);else if(view==='album')albumView(k);else if(view==='training')trainingView(k);
 else if(view==='play'&&s&&R.interactive?.mount)playView(k,s,parts[3]);
 else if(view==='editor'&&s&&R.editor?.open){R.print.prepare([s]);R.editor.open(id,sid)}
 else if(view==='home'||!view||view==='app')home();else{app.append(head('Навигация','Страница недоступна','Возможно, этот локальный комплект был удалён или не импортирован.'),href('Вернуться к комплектам','home'));R.print.prepare([])}
 document.title=(app.querySelector('h1')?.textContent||'Рабочие листы')+' · Читаем с нуля';
 if(lastRoute!==location.hash){lastRoute=location.hash;window.scrollTo(0,0);app.focus({preventScroll:true})}
}
R.ui={openKit:k=>go('kit',k),openSheet:(k,s)=>go('sheet',k,s),openHome:()=>go('home'),openPlay:(k,s,b)=>b?go('play',k,s,b):go('play',k,s),refresh,say,fitPreview};
window.addEventListener('hashchange',refresh);window.addEventListener('rw:change',ev=>{if(ev.detail?.warning)say(ev.detail.warning)});
refresh();
})(window.RW);
