(function(R){
'use strict';
const U=R.util,E=U.el,V=/[аеёиоуыэюя]/iu,softBefore=/[еёиюяь]/iu;
const minmax=(v,a,b,d)=>Number.isFinite(Number(v))&&v!=null?Math.min(b,Math.max(a,Number(v))):d;
const names=new Map();let previousDictionary,priorSeed;
function dictionary(text){
 if(previousDictionary!==R.dictionary||priorSeed!==R.seedWords?.length){names.clear();previousDictionary=R.dictionary;priorSeed=R.seedWords?.length;
  for(const rec of [...(R.seedWords||[]),...Object.values(R.dictionary||{})])if(rec?.text)names.set(rec.text.toLocaleLowerCase('ru'),rec)}
 return U.own(R.dictionary,text)?R.dictionary[text]:names.get(String(text).toLocaleLowerCase('ru'))
}
const plain=v=>typeof v==='string'?v:v?.text||v?.label||'';
function word(item,opts={}){
 let rec,raw;
 if(typeof item==='string'){rec=dictionary(item);raw=rec&&(rec.id===item||rec.text===item)?rec.text:item}
 else if(item&&typeof item==='object'){rec=item.wordId?dictionary(item.wordId):item.id&&dictionary(item.id);
  rec={...(rec||{}),...item};raw=rec.text||rec.label||item.syllable||item.letter||item.wordId||''}
 else raw=String(item??'');
 let units=rec?.syllables;
 if(!Array.isArray(units)||units.join('').toLowerCase()!==raw.toLowerCase())units=[raw];
 const mark=opts.showStress!==false && Number.isInteger(rec?.stress) && (raw.match(/[аеёиоуыэюя]/giu)||[]).length>1;
 const out=E('span','word');let count=0,pos=0;
 for(let i=0;i<units.length;i++){
  const group=E('span',opts.showSyllableArcs===false?'unmarked-syllable':'syllable');
  if(i && opts.showSyllableArcs!==false){const dot=E('span','syllable-dot','·');dot.setAttribute('aria-hidden','true');out.append(dot)}
  for(const ch of Array.from(raw.slice(pos,pos+units[i].length))){
   const vowel=V.test(ch),cls=vowel?(opts.showVowels===false?'':'vowel'):/[бвгджзйклмнпрстфхцчшщ]/iu.test(ch)?(/[йчщ]/iu.test(ch)||(!/[жшц]/iu.test(ch)&&softBefore.test(raw[pos+1]||''))?'consonant soft':'consonant hard'):'';
   const symbol=ch+(vowel&&mark&&count===rec.stress&&ch.toLowerCase()!=='ё'?'\u0301':'');
   if(cls)group.append(E('span',cls,symbol));else group.append(symbol);
   if(vowel)count++;pos+=ch.length;
  }out.append(group)
 }out.setAttribute('aria-label',raw);return out
}
function line(text,opts){
 if(text&&typeof text==='object'&&text.adult)return document.createTextNode(plain(text));
 const n=E('span','reading-line');for(const part of String(text??'').match(/[А-Яа-яЁё\u0301]+|[^А-Яа-яЁё\u0301]+/gu)||[])n.append(/[А-Яа-яЁё]/u.test(part)?word(part,opts):document.createTextNode(part));return n
}
function token(v,opts){if(v && typeof v==='object' && Array.isArray(v.tokens))return row(v.tokens,opts);if(typeof v==='string' && !dictionary(v) && /[\s,.!?;:—]/u.test(v))return line(v,opts);return word(v,opts)}
function row(a,opts){const n=E('div','reading reading-row');U.list(a).forEach((v,i)=>{if(i)n.append(' ');n.append(token(v,opts))});return n}
function figure(d){
 if(typeof d==='string')d={src:d};d=d||{};
 const n=E('figure','sheet-picture'),name=d.src||d.image||d.file||'', desc=d.description||d.alt||d.caption||d.label||'Иллюстрация к заданию';
 const leaf=typeof name==='string' ? name.replace(/^(\.\/)?img\//,''):'';
 const ok=/^[\p{L}\d][\p{L}\d._-]{0,90}\.(?:svg|png|jpe?g|webp)$/iu.test(leaf)&&!leaf.includes('..');
 const upload=typeof name==='string'&&name.length<6500000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/u.test(name);
 const owned=ok?R.art?.inline(leaf,desc):null;if(owned){n.append(owned);return n}
 const missing=()=>n.replaceChildren(E('figcaption','picture-fallback','Картинка: '+desc));
 if(ok||upload){const im=E('img');im.alt=desc;im.decoding='sync';im.addEventListener('error',missing,{once:true});im.src=upload?name:'img/'+encodeURIComponent(leaf);n.append(im)}else missing();return n
}
function star(on){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'26',height:'26','aria-hidden':'true'}))s.setAttribute(k,v);
 for(const [k,v] of Object.entries({d:'M12 2.8l2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.4l6.3-.9z',fill:on?'currentColor':'none',stroke:'currentColor','stroke-width':1.4}))p.setAttribute(k,v);
 s.append(p);return s
}
const first=(...xs)=>xs.find(x=>x!=null);
function addGame(n,c,opt){
 if(c.instruction||c.prompt)n.append(E('p','instruction',plain(c.instruction||c.prompt)));
 let items=c.items||[];const tiles=[];
 if(!items.length && (c.choices||c.options))items=[{choices:c.choices||c.options}];
 for(const item of items){
  if(typeof item==='string'||item?.wordId||item?.syllable){tiles.push(item);continue}
  if(Array.isArray(item)){n.append(row(item,opt));continue}
  if(!item||typeof item!=='object')continue;
  const g=E('div','game-item'),p=first(item.prompt,item.question,item.left,item.stem,item.pattern,item.text);
  if(p!=null)g.append(typeof p==='string'||p?.adult?line(p,opt):token(p,opt));
  if(item.image||item.picture)g.append(figure(item.picture||{image:item.image,description:item.description}));
  const choices=first(item.choices,item.options,item.tokens,item.words,item.right);
  if(choices!=null)g.append(row(choices,opt));
  if(g.childNodes.length)n.append(g)
 }
 if(tiles.length)n.append(row(tiles,opt));
}
function content(n,b,c,opt){
 if(b.type==='picture'){n.append(figure(c));return}
 if(b.type==='game'){addGame(n,c,opt);if(c.items?.length||c.choices||c.options)return}
 const instruction=b.type==='game'?null:c.instruction;if(instruction)n.append(E('p','instruction',plain(instruction)));
 if(c.rows||c.columns){const grid=E('div','reading-grid '+b.type);
  for(const r of (c.rows||c.columns))grid.append(row(Array.isArray(r)?r:r.tokens||r.words||r,opt));n.append(grid)}
 else if(c.sentences||c.lines){for(const s of U.list(c.sentences||c.lines)){const p=E('p','reading sentence');p.append(typeof s==='string'||s?.text?line(s.adult?s:plain(s),opt):row(s.tokens||s,opt));n.append(p)}}
 else if(c.text||c.question||c.prompt){const value=first(c.text,c.question,c.prompt);
  for(const part of U.list(value)){const p=E('p',!part?.adult&&(b.type==='text'||b.type==='question')?'reading sentence':'instruction');if(typeof part==='string'||part?.text){const txt=plain(part);p.append(!part?.adult&&(b.type==='text'||b.type==='question')?line(txt,opt):document.createTextNode(txt))}else p.append(row(part,opt));n.append(p)}}
 else{const tok=first(c.tokens,c.wordIds,c.words,c.syllables,c.letters,c.items);
  if(tok!=null){if(Array.isArray(tok)&&Array.isArray(tok[0]))for(const x of tok)n.append(row(x,opt));else n.append(row(tok,opt))}}
 if(c.picture)n.append(figure(c.picture));else if(c.image)n.append(figure({image:c.image,description:c.description}));
}
function block(b,s,opts){
 if(b.hidden||b.visible===false)return null;
 const n=E('section','sheet-block sheet-'+b.type),c=b.content||{},opt={...(s.settings||{}),...(b.settings||{})};
 n.dataset.blockId=b.id||'';n.dataset.blockType=b.type;
 n.style.setProperty('--reading-size',minmax(opt.fontSize,20,36,22)+'pt');
 n.style.setProperty('--reading-line-height',minmax(opt.lineHeight,1.05,2.5,1.32));
 n.style.setProperty('--reading-columns',minmax(opt.columns,1,6,2));
 n.append(E('h3','sheet-block-title',b.title||b.settings?.title||c.title||U.titles[b.type]||'Задание'));
 if(b.type==='selfAssessment'){
  n.classList.add('sheet-foot');const group=E('div','sheet-stars'),v=R.store.stars(s.kitId,s.id);group.setAttribute('aria-label','Самооценка');
  for(let i=1;i<=3;i++){const btn=opts.interactive?U.button('',()=>{R.store.setStars(s.kitId,s.id,v===i?i-1:i);R.ui?.refresh()}):E('span','star');
   btn.append(star(i<=v));if(opts.interactive){btn.setAttribute('aria-label','Оценка: '+i+' из 3');btn.setAttribute('aria-pressed',String(i<=v))}group.append(btn)}n.append(group)
 }else{if(b.type==='parentTip')n.classList.add('sheet-tip');content(n,b,c,opt)}
 return n
}
function sheet(s,opts={}){
 const n=E('article','sheet');n.dataset.sheetId=s.id;n.dataset.kitId=s.kitId;
 const h=E('header','sheet-head'),kit=(R.kits[s.kitId]||R.store.getKit(s.kitId)),num=/^kit-0?(\d+)$/.exec(s.kitId)?.[1];
 h.append(E('p','sheet-kicker',(num?'Комплект '+num:(kit?.title||'Мой комплект'))+' · лист '+s.number+' · '+(U.kinds[s.kind]||'')),
 E('h2','sheet-title',s.title),E('p','sheet-goal','Сегодня учимся: '+(s.goal||'')));n.append(h);
 for(const b of s.blocks||[]){const node=block(b,s,opts);if(node)n.append(node)}return n
}
R.render={sheet,block,word,line,figure};
})(window.RW);
