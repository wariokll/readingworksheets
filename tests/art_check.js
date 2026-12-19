/* node tests/art_check.js [path to the course containing data/ and img/index.js] */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),course=path.resolve(process.argv[2]||root);
const w={window:{RW:{kits:{}}}};
function load(p){vm.runInNewContext(fs.readFileSync(p,'utf8'),w,{filename:p})}
load(path.join(course,'data/plan.js'));load(path.join(course,'data/dictionary.js'));for(let i=1;i<=10;i++)load(path.join(course,'data','kit-'+('0'+i).slice(-2)+'.js'));
load(path.join(course,'img/index.js'));
const list=w.window.RW.images,legacy=list.slice(),dict=w.window.RW.dictionary;
load(path.join(root,'data/img-early.js'));let added=list.slice(legacy.length);
assert.equal(added.length,25);assert.equal(new Set(list.map(a=>a.id)).size,list.length);
load(path.join(root,'data/img-early.js'));assert.equal(list.length,legacy.length+25);
const lex=JSON.parse(fs.readFileSync(path.join(root,'docs/art-lexicon.json')));
const forms=Array.from(new Set(Object.values(dict).map(a=>a.text.toLocaleLowerCase('ru')))).sort();
assert.deepEqual(Object.keys(lex.classByForm).sort(),forms);
assert.equal(lex.dictionaryRecords,Object.keys(dict).length);assert.equal(lex.uniqueForms,forms.length);
assert.equal(lex.frames.length,lex.counts.frame);
const m=new Map(lex.frames.map(x=>[x.word,x]));const attr=fs.readFileSync(path.join(root,'img/ATTRIBUTION.md'),'utf8');
for(const row of added){
  assert(m.has(row.word),row.word);assert(row.kit>=3&&row.kit<=6&&row.unit>=1,row.word);
  assert.equal(row.src,row.inkSrc);
  for(const id of row.wordIds)assert.equal(dict[id].text.toLowerCase(),row.word);
  const seed=w.window.RW.seedWords.find(a=>a.text===row.word);
  if(seed){assert.equal(row.kit,seed.kit);assert.equal(row.unit,seed.unit);}
  assert.equal(list[row.id],row.svg);assert.equal(Object.getOwnPropertyDescriptor(list,row.id).enumerable,false);
  assert.equal(row.svg,fs.readFileSync(path.join(root,row.src),'utf8').trim());
  assert(/[а-яё]/iu.test(row.alt));assert(/[а-яё]/iu.test(row.theme));assert(attr.includes('| '+row.id+' | '+row.word+' |'));
  assert.equal(row.provenance.license,'CC0-1.0');
  assert(!/<(?:script|image|use|foreignObject|style|a|text)\b|(?:href|on\w+)=|url\(/i.test(row.svg));
}
console.log(JSON.stringify({legacyUnchanged:legacy.every((x,i)=>list[i]===x),newDesigns:added.length,courseEntries:lex.dictionaryRecords,forms:forms.length,countByDecision:lex.counts}));
