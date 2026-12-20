(function (R) {
'use strict';
const I = R.interactive || (R.interactive = {});
const SVG = 'http://www.w3.org/2000/svg';
const titles = {
  'assemble-word':'Собери слово', 'picture-to-word':'Слово к картинке',
  'fill-syllable':'Дополни слово', 'match-syllable-word':'Найди пару',
  'strike-syllable':'Вычеркни слоги', 'read-aloud':'Читай вслух','add-letter':'Допиши букву','odd-one':'Найди лишнее','word-to-picture':'Найди картинку к слову','memory':'Найди пару','decode-word':'Зашифрованное слово','read-and-answer':'Прочитай и ответь','listen-sound':'Звуки на слух'
};
const hints = {
  'assemble-word':'Прочитай слоги вслух. Послушай, как они звучат рядом.',
  'picture-to-word':'Назови предмет. С какой буквы начинается его название?',
  'fill-syllable':'Прочитай слово с каждым вариантом и послушай, что получилось.',
  'match-syllable-word':'Прочитай слог. Найди слово, которое с него начинается.',
  'strike-syllable':'Сравни обе буквы в образце и на каждой карточке.','add-letter':'Назови предмет и проверь, какой буквы не хватает.','odd-one':'Сравни варианты по названному признаку.','word-to-picture':'Прочитай слово ещё раз и сравни с вариантами.','decode-word':'Найди первый знак в ключе и произнеси его слог.','read-and-answer':'Перечитай нужное предложение и сверь его с вопросом.'
};
const phrases = ['Верно!', 'Получилось!', 'Здорово!'];
const glyph = (tag, cls, value) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (value != null) n.textContent = String(value);
  return n;
};
const svgNode = (tag, attrs) => {
  const n = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
  return n;
};
function mascot(mood) {
  const svg = svgNode('svg',{viewBox:'0 0 64 64','aria-hidden':'true',class:'rw-play-mascot'});
  svg.append(svgNode('path',{d:'M11 28 9 10 25 21Q32 17 39 21L55 10 53 28Q62 44 43 53L32 57 21 53Q2 44 11 28Z',fill:'#ffaf73',stroke:'#423028','stroke-width':3,'stroke-linejoin':'round'}),
    svgNode('path',{d:'M12 37Q22 32 32 44 42 32 52 37 53 49 32 54 11 49 12 37Z',fill:'#fff4dc'}),
    svgNode('path',{d:'M28 43Q32 40 36 43L32 47Z',fill:'#423028'}),
    svgNode('path',{d:mood==='correct'||mood==='finished'?'M19 33q4 -6 8 0m10 0q4 -6 8 0':mood==='help'?'M19 31h4m18 0h4':'M20 31h1m22 0h1',fill:'none',stroke:'#423028','stroke-width':3,'stroke-linecap':'round'}));
  if (mood==='finished') svg.append(svgNode('path',{d:'M29 15 32 5 35 15M21 13l-4 -5m26 5 4 -5',fill:'none',stroke:'#946321','stroke-width':2,'stroke-linecap':'round'}));
  return svg;
}
function prize(medal=false) {
  const svg = svgNode('svg',{viewBox:'0 0 32 32','aria-hidden':'true',class:'rw-play-prize'});
  if (medal) svg.append(svgNode('path',{d:'M7 2h7l4 14h-7zM18 2h7l-4 14h-7z',fill:'#47776c',stroke:'#23483e'}),svgNode('circle',{cx:16,cy:20,r:10,fill:'#fff1be',stroke:'#946321','stroke-width':2}));
  const star=svgNode('path',{d:'M16 3 19.8 11.6 29 12.5 22 18.8 24 28 16 23.2 8 28 10 18.8 3 12.5 12.2 11.6Z',fill:'#fbd36d',stroke:'#79501a','stroke-width':1.8,'stroke-linejoin':'round'});
  if(medal) star.setAttribute('transform','translate(8 12) scale(.5)');
  svg.append(star);
  return svg;
}
function image(picture) {
  const area = glyph('figure','rw-play-image');
  const src = String(picture?.src || '');
  const leaf = src.replace(/^(\.\/)?img\//u,'');
  const key = /^[a-z0-9][a-z0-9_-]{0,80}$/iu.test(leaf) ? leaf+'.svg' : leaf;
  const local = /^[\p{L}\d][\p{L}\d._-]{0,90}\.(?:svg|png|jpe?g|webp)$/iu.test(key) && !key.includes('..');
  const upload = src.length<6500000 && /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/u.test(src);
  const owned=local?R.art?.inline(key,picture.alt):null;if(owned){area.append(owned);return area;}
  const missing = () => area.replaceChildren(glyph('figcaption','','Картинка недоступна. Можно пропустить задание.'));
  if(!local && !upload) missing();
  else {
    const img = glyph('img');
    img.alt = picture.alt || 'Иллюстрация к заданию';
    img.addEventListener('error',missing,{once:true});
    img.src = upload ? src : (R.embeddedImages?.[key] || 'img/'+encodeURIComponent(key));
    area.append(img);
  }
  return area;
}
const itemText = (item) => typeof item === 'string' ? item : item?.text || item?.label || '';
function mount(element, plan, callbacks={}) {
  const host = glyph('section','rw-play');
  host.setAttribute('aria-label','Интерактивное занятие');
  element.replaceChildren(host);
  const queue=[];
  const activities = (plan?.activities || []).filter(a=>a.items?.length);
  activities.forEach((a, ai)=>a.items.forEach((item, ii)=>queue.push({a,ai,item,ii})));
  let total = queue.length;
  const stats={correct:0,revealed:0,skipped:0,read:0,total};
  const activityStats=activities.map(()=>({hinted:0,revealed:0,correct:0,skipped:0}));
  let pos=0, finished=false, destroyed=false, pairObserver=null;
  let large=false, compact=plan?.mode==='solo';
  let memory=null, descriptions=false, readingIndex=0, readingReached=0, questionOpen=false, heard=false, speaking=false, sampleNonce=0;
  let order=[], marked=new Set(), pairs=new Map(), awaiting=null, choice=null, tries=0, hinted=false, status='', message='', hintText='', outcome=null, confirmReveal=false;
  const live=glyph('div','sr-only');
  live.setAttribute('aria-live','polite');
  live.setAttribute('aria-atomic','true');
  live.setAttribute('role','status');
  host.append(live);
  const body=glyph('div','rw-play-body');
  host.append(body);
  const audio=callbacks.audio||I.audio?.create();
  const mode=plan?.mode==='parent'?'parent':'solo';
  function cue(text) { live.textContent=text; }
  function focusKey(key) {
    [...body.querySelectorAll('[data-play-key]')].find(n=>n.dataset.playKey===key && !n.disabled)?.focus({preventScroll:true});
  }
  function button(label,key,fn,{klass='',disabled=false,selected,aria,arrow=false}={}) {
    const b=glyph('button','rw-play-button '+klass,label);
    b.type='button';
    b.disabled=disabled;
    b.dataset.playKey=key;
    if(arrow) b.dataset.playChoice='1';
    if(selected!=null) b.setAttribute('aria-pressed',String(selected));
    if(aria) b.setAttribute('aria-label',aria);
    b.addEventListener('click',fn);
    return b;
  }
  host.addEventListener('keydown',e=>{
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key) || !e.target.dataset.playChoice) return;
    const available=[...body.querySelectorAll('[data-play-choice]:not(:disabled)')];
    const current=available.indexOf(e.target);
    if(current<0 || available.length<2) return;
    const here=e.target.getBoundingClientRect(), horizontal=/Left|Right/.test(e.key);
    const dir=/Left|Up/.test(e.key)?-1:1;
    let best=null, score=Infinity;
    for(const n of available){
      if(n===e.target) continue;
      const r=n.getBoundingClientRect(), dx=r.x+r.width/2-here.x-here.width/2, dy=r.y+r.height/2-here.y-here.height/2;
      const primary=(horizontal?dx:dy)*dir, cross=Math.abs(horizontal?dy:dx);
      if(primary>3&&primary+cross*3<score){score=primary+cross*3;best=n;}
    }
    const next=best || available[(current+dir+available.length)%available.length];
    e.preventDefault();
    next.focus();
  });
  const resultFor = ({correct,revealed,hinted})=>revealed?1:correct?(hinted?2:3):0;
  function reset() {
    sampleNonce++;heard=false;speaking=false;memory=null;readingIndex=0;readingReached=0;questionOpen=false;order=[];marked=new Set();pairs=new Map();awaiting=null;choice=null;tries=0;hinted=false;status='';message='';hintText='';outcome=null;confirmReveal=false;
  }
  function detail(item, response) {
    const {a}=queue[pos];
    const wordIds=[item.wordId || item.word?.id].filter(Boolean);
    if(item.type==='match-syllable-word' && Array.isArray(response)){
      for(const answer of item.pairs){
        if(!response.some(r=>r?.leftId===answer.leftId&&r?.rightId===answer.rightId)){
          const id=item.right.find(t=>t.id===answer.rightId)?.wordId;
          if(id) wordIds.push(id);
        }
      }
    }
    return {activityId:a.id,itemId:item.id,position:pos+1,total,attempts:tries,hinted,wordId:wordIds[0]||null,wordIds:[...new Set(wordIds)]};
  }
  function record(statusValue,item) {
    if(outcome) return;
    outcome=statusValue;
    const {ai}=queue[pos];
    stats[statusValue]++;
    if(hinted) activityStats[ai].hinted++;
    if(statusValue in activityStats[ai]) activityStats[ai][statusValue]++;
    callbacks.onProgress?.({...detail(item),status:statusValue});
  }
  function next() {
    pos++;
    reset();
    if(pos===total){
      finished=true;
      callbacks.onComplete?.({...stats,stars:activityStats.reduce((n,a)=>n+resultFor(a),0),activityStars:activityStats.map((a,i)=>({activityId:activities[i].id,stars:resultFor(a)}))});
    }
    render('heading');
  }
  function cardChoice(tile,prefix,fn,selected,disabled=false,aria,klass='') {
    return button(tile.text,prefix+tile.id,fn,{klass:'rw-play-tile '+klass,selected,disabled,arrow:true,aria});
  }
  function row(aria) {
    const wrap=glyph('div','rw-play-row');
    wrap.setAttribute('role','group');
    wrap.setAttribute('aria-label',aria);
    return wrap;
  }
  function change(key) {
    if(!outcome){status='';message='';confirmReveal=false;render(key);}
  }
  function solution(item,type) {
    if(type==='assemble-word') return item.expected.join('');
    if(['picture-to-word','fill-syllable','add-letter','odd-one'].includes(type)){
      const answer=item.choices.find(c=>c.id===item.answerId)?.text || '';
      return ['fill-syllable','add-letter'].includes(type)?item.parts.map(p=>p==null?answer:p).join(''):answer;
    }
    if(type==='listen-sound')return item.choices.find(c=>c.id===item.answerId)?.text||'';
    if(type==='decode-word'||type==='read-and-answer')return item.choices.find(c=>c.id===item.answerId)?.text||'';
    if(type==='word-to-picture')return item.choices.find(c=>c.id===item.answerId)?.description||'';
    if(type==='match-syllable-word') return item.pairs.map(p=>item.left.find(t=>t.id===p.leftId)?.text+' → '+item.right.find(t=>t.id===p.rightId)?.text).join(' · ');
    if(type==='strike-syllable') return item.target+' — места '+item.tiles.flatMap((tile,i)=>item.answerIds.includes(tile.id)?[i+1]:[]).join(', ')+'.';
    return '';
  }
  function showHint(key,a,item,type) {
    if(outcome) return;
    hinted=true;
    const provided=item.hint || (typeof a.hints==='string'?a.hints:null);
    hintText=typeof provided==='string'?provided:(hints[type] || 'Прочитай задание ещё раз.');
    cue(hintText);
    render(key);
  }
  function checked(type,a,item,response) {
    if(outcome) return;
    const verdict=I.check(item,response);
    if(verdict?.reason==='unsupported') return;
    tries++;
    const correct=verdict===true || verdict?.correct===true;
    callbacks.onAttempt?.({...detail(item,response),correct});
    audio?.cue(correct?'correct':'retry');
    if(correct) {
      status='correct'; message=phrases[pos%phrases.length]; record('correct',item);
      cue(message+(type==='assemble-word'?' '+solution(item,type):''));
      render('next');
    } else {
      status='help'; message=tries>=3?'Давай разберём вместе.':'Попробуем ещё раз.';
      if(tries===2) message+=' Можно открыть подсказку.';
      confirmReveal=tries>=3;
      cue(message);
      render(confirmReveal?'reveal':'check');
    }
  }
  function render(focus) {
    if(destroyed) return;
    pairObserver?.disconnect();pairObserver=null;
    if(total===0 || finished) {
      const decorated=glyph('div','rw-play-banner');
      decorated.append(mascot('finished'));
      const h=glyph('h2','rw-play-heading',finished?'Занятие завершено':'Здесь пока нет заданий для игры');
      h.tabIndex=-1; h.dataset.playKey='heading';
      decorated.append(h);
      body.replaceChildren(decorated);
      if(finished) {
        const stars=activityStats.reduce((n,a)=>n+resultFor(a),0);
        const completed=stats.skipped===0;
        const summary=glyph('p','rw-play-finish',completed?(plan.kind==='training'?'Тренировка пройдена!':'Лист пройден!'):'Можно вернуться к пропущенным заданиям.');
        if(completed) summary.prepend(prize(true));
        body.append(summary);
        if(stars>0){
          const earned=glyph('p','rw-play-earned','Звёзды за занятия: '+stars);
          earned.prepend(prize());
          body.append(earned);
        }
        if(mode==='parent') body.append(glyph('p','rw-play-note','Решили: '+stats.correct+' · Прочитали: '+stats.read+' · Разобрали: '+stats.revealed+' · Пропустили: '+stats.skipped+'.'));
      }
      if(focus) focusKey(focus);
      return;
    }
    const {a,ai,item,ii}=queue[pos];
    const type=a.type || item.type;
    const scored=type!=='read-aloud'&&!item.readOnly;
    let ready=false, response;
    const k=key=>()=>change(key);
    const header=glyph('header','rw-play-header');
    const met=glyph('p','rw-play-meta','Занятие '+(ai+1)+' из '+activities.length+' · Задание '+(ii+1)+' из '+a.items.length);
    const progress=glyph('progress','rw-play-progress'); progress.max=total; progress.value=pos; progress.setAttribute('aria-label','Прогресс по листу');
    const heading=glyph('h2','rw-play-heading',titles[type] || I.readSequences?.copy[type]?.title || 'Задание');heading.tabIndex=-1;heading.dataset.playKey='heading';
    const settings=glyph('details','rw-play-settings');
    settings.open=host.dataset.settingsOpen==='true';
    settings.addEventListener('toggle',()=>{if(settings.isConnected) host.dataset.settingsOpen=String(settings.open);});
    const options=row('Настройки экрана');
    options.append(button('Крупнее','large',()=>{large=!large;host.classList.toggle('rw-play-large',large);render('large');},{selected:large}),
      button('Меньше текста','compact',()=>{compact=!compact;render('compact');},{selected:compact}));
    settings.append(glyph('summary','','Настройки'),options);
    const top=glyph('div','rw-play-top'), sound=audio?.getState();
    top.append(met);
    if(sound?.effectsAvailable||sound?.speechAvailable)
      top.append(button(sound.enabled?'Звук включён':'Звук выключен','sound',()=>{audio.setEnabled(!audio.getState().enabled);render('sound');},{selected:sound.enabled,klass:'rw-play-sound'}));
    top.append(settings);
    header.append(top,progress,heading);
    const bubble=glyph('div','rw-play-banner '+(status?'is-'+status:''));
    const say=message || (compact ? '' : item.instruction || a.instruction || titles[type]);
    const utterance=glyph('p','rw-play-say',say);
    if(status==='correct') utterance.prepend(prize());
    bubble.append(mascot(status));
    if(say) bubble.append(utterance);
    else bubble.classList.add('rw-play-quiet');
    const task=glyph('div','rw-play-task');
    const instructions = {
      'assemble-word':'Нажимай слоги по порядку.',
      'picture-to-word':'Выбери одно слово.',
      'fill-syllable':'Выбери слог для пустого места.',
      'match-syllable-word':'Нажми слог, затем слово.',
      'strike-syllable':'Нажми все такие слоги.',
      'read-aloud':'Прочитай вслух и нажми «Прочитал».','add-letter':'Вставь одну букву.','odd-one':'Выбери один лишний вариант.','word-to-picture':'Прочитай слово. Выбери подходящий вариант.','memory':a.instruction,'decode-word':'Расшифруй слово по ключу.','read-and-answer':'Прочитай предложения по очереди.','listen-sound':item.prompt||'Послушай. Затем выбери букву.'
    };
    task.append(glyph('p','rw-play-instruction',instructions[type] || I.readSequences?.copy[type]?.instruction || ''));
    if(type==='word-to-picture'||type==='memory'&&item.variant==='word-picture'){
      task.append(button(descriptions?'Показать рисунки':'Показать описания','describe',()=>{descriptions=!descriptions;render('describe');},{selected:descriptions}));
    }
    if(type==='listen-sound') {
      if(!outcome)task.append(button(speaking?'Звучит…':'Послушать','listen-question',()=>{
        const nonce=++sampleNonce; speaking=true;heard=false;choice=null;
        const ok=audio?.speak(item.spoken,played=>{
          if(destroyed||nonce!==sampleNonce)return;
          speaking=false;heard=played===true;
          if(!played){message='Не удалось включить локальную озвучку. Это задание не оценивается.';cue(message)}
          render(heard?'heard-'+item.choices[0].id:'skip-listen')
        });
        if(!ok){speaking=false;message='Локальный русский голос недоступен. Это задание можно пропустить.';cue(message);render('skip-listen');return}
        render('listen-question');
      },{disabled:speaking}));
      if(heard||outcome){
        const answers=row('Выбери букву');
        item.choices.forEach(tile=>answers.append(cardChoice(tile,'heard-',()=>{choice=tile.id;render('heard-'+tile.id);},choice===tile.id,!!outcome)));
        task.append(answers)
      }
      ready=heard&&choice!==null;response=choice;
    } else if(type==='decode-word') {
      const pairs=glyph('ul','rw-code-legend');pairs.setAttribute('aria-label','Ключ: знак и слог');
      item.legend.forEach(pair=>pairs.append(glyph('li','',pair.symbol+' — '+pair.syllable)));
      task.append(pairs,glyph('p','rw-play-reader',item.code.join(' · ')));
      const answers=row('Выбери расшифрованное слово');
      item.choices.forEach(tile=>answers.append(cardChoice(tile,'choice-',()=>{choice=tile.id;render('choice-'+tile.id);},choice===tile.id,!!outcome)));
      task.append(answers);ready=choice!==null;response=choice;
    } else if(type==='read-and-answer'){
      if(!questionOpen&&!outcome){
        const pg=I.languageGames.readPage(item,readingIndex);
        const passage=glyph('p','rw-story-page',pg.text);passage.tabIndex=-1;passage.dataset.playKey='sentence';
        const nav=row('Листать предложения');
        nav.append(button('Назад','prev-sentence',()=>{readingIndex--;render('sentence')},{disabled:pg.atStart}),
          button(pg.atEnd?'К вопросу':'Следующее','next-sentence',()=>{
            if(pg.atEnd){questionOpen=true;render('story-question');return}
            readingIndex++;readingReached=Math.max(readingReached,readingIndex);render('sentence')
          }));
        task.append(glyph('p','rw-play-meta',pg.label),passage,nav)
      }else{
        const q=glyph('p','rw-story-page',item.question);q.tabIndex=-1;q.dataset.playKey='story-question';
        const options=row('Варианты ответа к тексту');
        item.choices.forEach(tile=>options.append(cardChoice(tile,'choice-',()=>{choice=tile.id;render('choice-'+tile.id);},choice===tile.id,!!outcome)));
        task.append(q,options);
        if(!outcome)task.append(button('Вернуться к тексту','reread',()=>{questionOpen=false;readingIndex=0;render('sentence')}));
        ready=choice!==null;response={choiceId:choice,readCount:readingReached+1};
      }
    } else if(type==='word-to-picture'){
      task.append(glyph('p','rw-play-reader',item.word.text));
      const bank=row(descriptions?'Описания на выбор':'Картинки на выбор');
      bank.classList.add('rw-picture-bank');
      item.choices.forEach((card,i)=>{
        const b=button(descriptions?card.description:'','pic-'+card.id,()=>{choice=card.id;render('pic-'+card.id)},{selected:choice===card.id,disabled:!!outcome,aria:'Вариант '+(i+1)+': '+card.description,arrow:true});
        if(!descriptions)b.append(image(card.picture));
        bank.append(b)
      });
      task.append(bank);ready=choice!==null;response=choice;
    } else if(type==='memory'){
      const P=I.pictureGames;
      if(!memory)memory=P.createMemory(item);
      const grid=row('Карточки мемори');grid.classList.add('rw-memory-grid');
      task.append(glyph('p','rw-memory-progress','Найдено пар: '+memory.matched.length/2+' из '+item.pairCount));
      item.cards.forEach(card=>{
        const display=P.cardView(item,memory,card.id,descriptions?'descriptions':'images');
        const closed=display.status==='closed';
        const b=button(closed?'?':display.visibleText,'memory-'+card.id,()=>{
          const result=P.flipMemory(item,memory,card.id);memory=result.state;
          if(result.outcome==='ignored')return;
          if(result.outcome==='mismatch'){
            hinted=true;status='help';message='Это разные карточки. Закрой их и попробуй снова.';audio?.cue('retry');
            const words=memory.open.flatMap(id=>item.cards.find(c=>c.id===id)?.wordId||[]);
            callbacks.onAttempt?.({...detail(item),wordIds:words,correct:false});
            cue(message);render('close-pair');return
          }
          if(result.outcome==='complete'){status='correct';message='Все пары найдены!';audio?.cue('correct');record('correct',item);cue(message);render('next');return}
          if(result.outcome==='match'){status='correct';message='Пара найдена!';audio?.cue('correct');cue(message)}
          else {status='';message=''}
          const next=item.cards.find(c=>!memory.matched.includes(c.id)&&!memory.open.includes(c.id));
          render(next?'memory-'+next.id:'next');
        },{klass:'rw-memory-card',aria:display.label,arrow:true,disabled:!closed||memory.waiting||!!outcome});
        if(!closed&&display.picture)b.append(image(display.picture));
        if(!closed&&display.status==='matched')b.append(glyph('span','rw-memory-mark','✓'));
        grid.append(b)
      });
      task.append(grid)
    } else if(type==='assemble-word'){
      const area=row('Слоги в выбранном порядке');
      if(status==='correct') area.append(glyph('strong','rw-play-merged',solution(item,type)));
      else {
        order.forEach((id,index)=>{
          const tile=item.tiles.find(t=>t.id===id);
          const key='placed-'+id;
          area.append(cardChoice(tile,'placed-',()=>{
            order.splice(index,1);
            change('tile-'+id);
          },null,!!outcome,'Убрать слог '+tile.text+' с места '+(index+1),'is-placed'));
        });
        for(let i=order.length;i<item.expected.length;i++){
          const slot=glyph('span','rw-play-slot','·'); slot.setAttribute('aria-label','Пустое место');area.append(slot);
        }
      }
      const bank=row('Доступные слоги');
      item.tiles.forEach(tile=>bank.append(cardChoice(tile,'tile-',()=>{
        order.push(tile.id);
        const remaining=item.tiles.find(t=>!order.includes(t.id));
        change(order.length===item.expected.length?'check':remaining?'tile-'+remaining.id:'placed-'+tile.id);
      },null,!!outcome||order.includes(tile.id)||order.length>=item.expected.length)));
      task.append(area,bank);
      ready=order.length===item.expected.length; response=order.slice();
    } else if(['picture-to-word','fill-syllable','add-letter','odd-one'].includes(type)){
      if(item.picture) task.append(image(item.picture));
      if(type==='odd-one')task.append(glyph('p','rw-play-target',item.clue));
      if(type==='fill-syllable'||type==='add-letter') {
        const picked=item.choices.find(t=>t.id===item.answerId)?.text;
        const parts=outcome==='correct'?item.parts.map(p=>p??picked):item.parts;
        const display=glyph('p','rw-play-parts');
        display.setAttribute('aria-label',parts.map(p=>p??'пропуск').join(' '));
        parts.forEach(p=>display.append(glyph('span',p==null?'rw-play-blank':'',p==null?'…':p)));
        task.append(display);
      }
      const choices=row('Варианты ответа');
      item.choices.forEach(tile=>choices.append(cardChoice(tile,'choice-',()=>{choice=tile.id;k('choice-'+tile.id)();},choice===tile.id,!!outcome)));
      task.append(choices); ready=choice!=null;response=choice;
    } else if(type==='match-syllable-word'){
      const grid=glyph('div','rw-play-match');
      const left=row('Слоги'),right=row('Слова');
      left.append(glyph('p','rw-play-note','Слоги'));right.append(glyph('p','rw-play-note','Слова'));
      function linkPair(leftId,rightId){
        if(outcome)return;
        const old=[...pairs].find(([,id])=>id===rightId)?.[0];
        if(old!==undefined)pairs.delete(old);
        pairs.set(leftId,rightId);awaiting=null;
        const empty=item.left.find(t=>!pairs.has(t.id));
        change(empty?'left-'+empty.id:'check');
      }
      item.left.forEach((tile,index)=>{
        const isPaired=pairs.has(tile.id);
        const label=isPaired?tile.text+' · '+(index+1):tile.text;
        const target=cardChoice({...tile,text:label},'left-',()=>{
          awaiting=awaiting===tile.id?null:tile.id; change('left-'+tile.id);
        },awaiting===tile.id,!!outcome,isPaired?'Слог '+tile.text+', пара '+(index+1)+'. Нажми, чтобы изменить.':'Слог '+tile.text,isPaired?'is-paired':'');
        let drag=null;
        target.addEventListener('pointerdown',e=>{
          if(outcome||e.button!==0||!e.isPrimary)return;
          drag={id:e.pointerId,x:e.clientX,y:e.clientY};
          try{target.setPointerCapture(e.pointerId)}catch{}
        });
        target.addEventListener('pointercancel',()=>{drag=null});
        target.addEventListener('pointerup',e=>{
          if(!drag||drag.id!==e.pointerId)return;
          const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10;drag=null;
          if(!moved)return;
          const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-match-right]');
          if(!to||!right.contains(to))return;
          e.preventDefault();linkPair(tile.id,to.dataset.matchRight);
        });
        left.append(target);
      });
      item.right.forEach(tile=>{
        const old=[...pairs].find(([,id])=>id===tile.id)?.[0];
        const idx=item.left.findIndex(x=>x.id===old);
        const label=idx>=0?(idx+1)+' · '+tile.text:tile.text;
        const target=cardChoice({...tile,text:label},'right-',()=>{
          if(awaiting==null){
            status='help';message='Сначала нажми слог.';cue(message);render('left-'+item.left[0].id);return;
          }
          linkPair(awaiting,tile.id);
        },null,!!outcome,idx>=0?'Слово '+tile.text+', пара '+(idx+1):'Слово '+tile.text,idx>=0?'is-paired':'');
        target.dataset.matchRight=tile.id;
        right.append(target);
      });
      grid.append(left,right);
      const lines=svgNode('svg',{class:'rw-pair-lines','aria-hidden':'true'});
      grid.append(lines);task.append(grid);
      function layoutPairs(){
        if(!grid.isConnected)return;
        const rect=grid.getBoundingClientRect();lines.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
        lines.replaceChildren();
        for(const [l,r] of pairs){
          const from=[...left.querySelectorAll('button')].find(x=>x.dataset.playKey==='left-'+l)?.getBoundingClientRect();
          const into=[...right.querySelectorAll('button')].find(x=>x.dataset.matchRight===r)?.getBoundingClientRect();
          if(!from||!into)continue;
          lines.append(svgNode('line',{x1:from.right-rect.left,y1:from.top+from.height/2-rect.top,x2:into.left-rect.left,y2:into.top+into.height/2-rect.top}));
        }
      }
      if(pairs.size){
        requestAnimationFrame(layoutPairs);
        if(window.ResizeObserver){pairObserver=new ResizeObserver(layoutPairs);pairObserver.observe(grid);}
      }
      ready=pairs.size===item.left.length;response=[...pairs].map(([leftId,rightId])=>({leftId,rightId}));
    } else if(type==='strike-syllable'){
      const target=glyph('p','rw-play-target');
      target.append('Образец: ',glyph('strong','',itemText(item.target)));
      const choices=row('Слоги для вычёркивания');
      item.tiles.forEach(t=>{
        const show=outcome==='revealed';
        const crossed=show?item.answerIds.includes(t.id):marked.has(t.id);
        const description=show?(crossed?'Зачёркнут: ':'Не зачёркнут: '):(crossed?'Снять отметку: ':'Зачеркнуть: ');
        choices.append(cardChoice(t,'strike-',()=>{
          if(marked.has(t.id)) marked.delete(t.id);else marked.add(t.id);
          change('strike-'+t.id);
        },crossed,!!outcome,description+t.text,crossed?'is-struck':''));
      });
      task.append(target,choices);ready=marked.size>0;response=[...marked];
    } else if(!scored){
      if(item.step&&item.totalSteps)task.append(glyph('p','rw-play-step',item.rung?'Ступенька '+item.rung+' из '+item.rungs:'Шаг '+item.step+' из '+item.totalSteps));
      task.append(glyph('p','rw-play-reader',itemText(item.tile)));
    }
    const canSpeak=sound?.enabled&&sound.speechAvailable;
    let spoken=item.readOnly?(typeof item.spoken==='string'?item.spoken:itemText(item.tile)):type==='strike-syllable'?itemText(item.target):'';
    if(!spoken&&outcome==='correct'&&type==='assemble-word')spoken=solution(item,type);
    if(canSpeak&&spoken)task.append(button('Послушать','listen',()=>audio.speak(spoken)));
    if(hintText) task.append(glyph('p','rw-play-tip',hintText));
    if(outcome==='revealed') task.append(glyph('p','rw-play-tip','Ответ: '+solution(item,type)));
    const controls=glyph('div','rw-play-controls');
    if(outcome) controls.append(button(pos===total-1?'Завершить':'Дальше','next',next,{klass:'primary'}));
    else {
      if(type==='memory'){
        if(memory?.waiting)controls.append(button('Закрыть две карточки','close-pair',()=>{memory=I.pictureGames.closeMemory(memory);status='';message='';const next=item.cards.find(c=>!memory.matched.includes(c.id));render('memory-'+next.id);},{klass:'primary'}));
      }
      else if(!scored) controls.append(button('Прочитал','read',()=>{record('read',item); next();},{klass:'primary'}));
      else if(type!=='read-and-answer'||questionOpen) {
        controls.append(button('Проверить','check',()=>checked(type,a,item,response),{disabled:!ready,klass:'primary'}));
        if((mode==='parent'||tries>=2) && hints[type] && !hinted) controls.append(button('Подсказка','hint',()=>showHint('check',a,item,type)));
        if(tries>=3) controls.append(button(confirmReveal?'Показать ответ':'Нужен ответ','reveal',()=>{
          status='help'; message='Разобрали вместе.'; cue(message+' '+solution(item,type)); record('revealed',item); render('next');
        }));
      }
      if(type==='listen-sound')controls.append(button('Продолжить без звука','skip-listen',()=>{
        sampleNonce++;
        if(audio?.getState().enabled)audio.setEnabled(false);
        else dropUnheard();
      },{klass:'rw-play-skip'}));
      else controls.append(button('Пропустить','skip',()=>{record('skipped',item);next();},{klass:'rw-play-skip'}));
    }
    body.replaceChildren(header,bubble,task,controls);
    if(!compact&&mode==='parent'&&pos===0) (plan.notes||[]).forEach(note=>body.append(glyph('p','rw-play-note',note)));
    if(focus) focusKey(focus);
  }
  function dropUnheard(){
    if(destroyed||finished)return;
    const was=queue[pos]?.item.type==='listen-sound'&&!outcome;
    for(let i=queue.length-1;i>=pos+(outcome?1:0);i--)if(queue[i].item.type==='listen-sound')queue.splice(i,1);
    total=queue.length;stats.total=total;
    if(was)reset();
    if(pos===total&&pos>0){
      finished=true;
      callbacks.onComplete?.({...stats,stars:activityStats.reduce((n,a)=>n+resultFor(a),0),activityStars:activityStats.map((a,i)=>({activityId:activities[i].id,stars:resultFor(a)}))});
    }
    if(host.isConnected)render(was?'heading':undefined);
  }
  let knownSound=audio?.getState().speechAvailable;
  const unsubscribe=audio?.subscribe(state=>{
    const changed=knownSound!==state.speechAvailable;knownSound=state.speechAvailable;
    if(!state.enabled||!state.speechAvailable)dropUnheard();
    else if(changed&&host.isConnected)render();
  });
  render();
  return {destroy(){destroyed=true;pairObserver?.disconnect();unsubscribe?.();if(!callbacks.audio)audio?.destroy();host.remove();}};
}
I.mount=mount;
I.view={mount};
})(window.RW);
