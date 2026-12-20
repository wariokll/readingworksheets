/* Originally drawn in SVG. Rebuild only allowlisted inline geometry, never markup from imports. */
(function(R){
'use strict';
const NS='http://www.w3.org/2000/svg';
const elem=new Set(['svg','g','path','circle','ellipse','rect','line','polyline','polygon']);
const attrs=new Set(['viewBox','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','d','points','x','y','cx','cy','r','rx','ry','x1','y1','x2','y2','width','height','transform','opacity','fill-rule','stroke-dasharray']);
const pathKey=key=>typeof key==='string'?key.replace(/^(\.\/)?img\//u,'').replace(/\.svg$/iu,''):'';
const lookup=new Map(), byId=new Map(), byText=new Map();
for(const art of R.images||[]){
 if(typeof art.svg!=='string'||typeof art.id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,80}$/iu.test(art.id))continue;
 lookup.set(art.id,art);if(!art.noWordGuess)byText.set(art.word,art);
 for(const id of art.wordIds||[])byId.set(id,art)
}
function safeValue(k,x) {
 if(x.length>8000||/[<>&"'\\]/u.test(x)||/url\s*\(/iu.test(x))return false;
 if(k==='fill'||k==='stroke')return /^(?:none|#[a-f\d]{3,8}|var\(--rw-art-[a-z]+, ?#[a-f\d]{3,8}\))$/iu.test(x);
 if(k==='stroke-width')return /^(?:[\d.]+|var\(--rw-art-width, ?[\d.]+\))$/u.test(x);
 if(k==='stroke-linecap'||k==='stroke-linejoin'||k==='fill-rule')return /^(?:round|square|butt|miter|bevel|nonzero|evenodd)$/u.test(x);
 return /^[a-z\d .,+eE()\u2212-]+$/iu.test(x)
}
function rebuild(n) {
 if(n.namespaceURI!==NS||!elem.has(n.localName))return null;
 const out=document.createElementNS(NS,n.localName);
 for(const a of n.attributes){
  if(a.name==='xmlns')continue;
  if(!attrs.has(a.name)||!safeValue(a.name,a.value))return null;
  out.setAttribute(a.name,a.value)
 }
 for(const child of n.children){const next=rebuild(child);if(!next)return null;out.append(next)}
 return out;
}
function inline(key,alt) {
 const a=lookup.get(pathKey(key));if(!a||/<!/u.test(a.svg))return null;
 const source=new DOMParser().parseFromString(a.svg,'image/svg+xml').documentElement;
 const svg=rebuild(source);if(!svg||svg.localName!=='svg')return null;
 svg.classList.add('rw-new-art');svg.setAttribute('role','img');svg.setAttribute('aria-label',alt||a.alt);return svg
}
R.art={inline,forWord:(id,key)=>byId.get(id)||byText.get(key)||null,meta:key=>lookup.get(pathKey(key))||null};
})(window.RW);
