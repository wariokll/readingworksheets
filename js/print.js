(function(R){
'use strict';
const U=R.util,E=U.el;
let selected=[],answers=null;
const root=()=>document.getElementById('print-root');
const plain=v=>typeof v==='string'?v:Array.isArray(v)?v.map(plain).join(', '):v?.text||v?.label||v?.answer||'';
function response(s){
 const parts=[];if(s.answer)parts.push(plain(s.answer));if(s.answers)parts.push(plain(s.answers));
 for(const b of s.blocks||[]){const c=b.content||{};
  if(c.answer)parts.push(plain(c.answer));if(c.answers)parts.push(plain(c.answers));
  for(const item of Array.isArray(c.items)?c.items:[])if(item?.answer)parts.push(plain(item.answer));
  if(b.type==='parentTip')parts.push(plain(c.text||c.lines||c.instruction))
 }return [...new Set(parts.filter(Boolean))]
}
function parentPages(kit){
 const pages=[];let page;
 kit.sheets.forEach((s,i)=>{if(i%3===0){page=E('article','sheet answer-sheet');page.append(E('header','sheet-head','Ответы и подсказки для родителя'),E('h2','sheet-title',kit.title));pages.push(page)}
  const sec=E('section','sheet-block');sec.append(E('h3','sheet-block-title','Лист '+s.number+'. '+s.title));
  for(const x of response(s))sec.append(E('p','answer-note',x));page.append(sec)
 });return pages
}
function prepare(sheets=[],answerKit=null){answers=answerKit;selected=sheets.slice();
 const nodes=answerKit?parentPages(answerKit):selected.map(s=>R.render.sheet(s));
 root().replaceChildren(...nodes);return nodes.length
}
async function overflow(){
 if(document.fonts?.ready)await document.fonts.ready;
 const measure=E('div');Object.assign(measure.style,{position:'absolute',top:'0',left:'-20000px',width:'210mm',visibility:'hidden',pointerEvents:'none'});measure.setAttribute('aria-hidden','true');
 document.body.append(measure);const bad=[];
 try{for(const source of root().children){const sheet=source.cloneNode(true);measure.replaceChildren(sheet);await Promise.all([...sheet.querySelectorAll('img')].map(im=>im.decode?.().catch(()=>{})));
   const rect=sheet.getBoundingClientRect(),cs=getComputedStyle(sheet),height=297*96/25.4,limit=rect.top+height-parseFloat(cs.paddingBottom||'0');
   if(Math.max(...Array.from(sheet.children,n=>n.getBoundingClientRect().bottom))>limit+2||sheet.scrollWidth>sheet.clientWidth+2||rect.height>height+3)bad.push(sheet.dataset.sheetId||'Ответы и подсказки')
  }}finally{measure.remove()}return bad
}
async function run(sheets,answerKit=null){
 if(!prepare(sheets,answerKit))throw new Error('Сначала выберите листы для печати.');
 const bad=await overflow();if(bad.length){const descriptions=bad.map(id=>{const s=selected.find(x=>x.id===id);return s?'№ '+s.number+' «'+s.title+'»':id});
 throw new Error('Не помещается на A4: '+descriptions.join('; ')+'. Сократите текст или уменьшите размер блока.')}
 window.print();return true
}
R.print={prepare,run,overflow,response,parentPages};
})(window.RW);
