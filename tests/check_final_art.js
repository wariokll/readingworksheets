'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.dirname(__dirname);const state={window:{RW:{}}};vm.createContext(state);
for(const source of ['img/index.js','data/img-legacy.js','data/img-early.js','data/img-series2.js','data/img-series2-clues.js','data/img-series3.js','data/img-series4.js','data/img-series5a.js','data/img-series5b.js'])
 vm.runInContext(fs.readFileSync(path.join(root,source),'utf8'),state,{filename:source});
const rows=state.window.RW.images,drawing=rows.filter(x=>x.svg);
assert.equal(drawing.length,142); assert.equal(new Set(drawing.map(x=>x.id)).size,142);
assert.equal(new Set(drawing.map(x=>x.src)).size,142);
for(const r of drawing){
 assert(r.alt&&r.theme&&r.src===r.inkSrc);
 assert.equal(state.window.RW.images[r.id],r.svg);
 assert.equal(fs.readFileSync(path.join(root,r.src),'utf8').trim(),r.svg);
 assert(!/<(?:script|image|use|foreignObject|style|a|text)\b|(?:href|on\w+)=|url\(/i.test(r.svg));
}
const coverage=JSON.parse(fs.readFileSync(path.join(root,'docs/final-art-coverage.json'),'utf8'));
assert(fs.readFileSync(path.join(root,'docs/final-art-coverage.md'),'utf8').includes('140 из 140'));
assert.equal(coverage.base.length,140);assert.equal(new Set(coverage.base.map(x=>x.imageId)).size,140);
assert.equal(coverage.forms.length,44);assert.equal(coverage.contextOnly.length,114);
const imageById=new Map(drawing.map(x=>[x.id,x]));
for(const c of coverage.base)assert.equal(imageById.get(c.imageId)?.src,c.src);
for(const c of coverage.forms){assert.equal(c.use,'text-only');assert.equal(imageById.get(c.imageId)?.src,c.src);}
for(const c of coverage.contextOnly)assert.equal(c.standaloneArtRequired,false);
console.log('PASS 142 original drawings including two context-only legacy objects, one local source per visual and metadata')
