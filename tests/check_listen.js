/* node tests/check_listen.js [path-to-site] ; pure planner test, NOT a voice/acoustic test. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),A=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),w={};w.window=w;vm.createContext(w);
function load(p){vm.runInContext(fs.readFileSync(p,'utf8'),w,{filename:p});}
for(const p of ['js/core.js','data/plan.js','data/dictionary.js',...Array.from({length:10},(_,i)=>'data/kit-'+String(i+1).padStart(2,'0')+'.js'),'js/validator.js','js/interactive/engine.js'])load(path.join(root,p));
load(path.join(__dirname,'../js/interactive/listen.js'));
const R=w.RW,I=R.interactive,L=I.listen, yes={enabled:true,speechAvailable:true};
const mat=(...ts)=>ts.map(text=>({text}));
const b={id:'example',type:'warmup'}, base={stage:2,difficulty:'easy',material:mat('ма','на','а'),approveUnit:()=>true,audioState:yes};
function build(ch={}){return L.build(b,{...base,...ch});}
for(const s of [null,{}, {speechAvailable:true},{enabled:true},{enabled:true,speechAvailable:1},{enabled:1,speechAvailable:true}])A.equal(build({audioState:s}),null);
for(const stage of [-1,0,1.5,5,10,undefined,NaN]) A.equal(build({stage}),null);
A.equal(build({material:mat('А','а')}),null);
for(const bad of ['маа','ми','мя','я','ё','ю','ль','ша','сту','стол','ам','мама','ао','АР','ма-ша'])A.equal(build({material:mat(bad),sheetMaterial:mat('а','о')}),null,bad);
for(const rec of [{text:'сто',syllables:['с','то'],syllableTypes:['cv']},
 {text:'мосты',syllables:['мо','сты'],syllableTypes:['cv','cv']},
 {text:'стома',syllables:['ма','то']},
 {text:'ма',syllables:['м','а']},{text:'ма',syllableTypes:['initial-cluster']},
 {text:'сова',syllables:['а','а']},{text:'молоко',syllables:['мо','ло','ко'],adult:true}])
 A.equal(build({material:[rec],sheetMaterial:mat('о','а')}),null,JSON.stringify(rec));
for(const f of [null,()=>false,t=>t==='ма'||t==='на',t=>t.length===1])
 A.equal(build({approveUnit:f,material:mat('ма','на')}),null);
A.equal(L.build({...b,type:'game'},base),null);
A.equal(L.build({...b,interactive:{type:'other'}},base),null);
A.equal(L.build({...b,interactive:{type:L.type,difficulty:'normal'}},base),null);
A.ok(L.build({...b,type:'game',interactive:{type:L.type}},base));
A.equal(build({material:[{text:'мама',syllables:['ма','ма']}],sheetMaterial:mat('ну'),approveUnit:t=>t!=='мама'}),null);
A.equal(build({material:[{text:'лора',syllables:['ло','ра']}],sheetMaterial:mat('ну'),approveUnit:t=>t!=='ра'}),null);
const denied=build({approveUnit:t=>t!=='н',material:mat('ма','на','но','а')});
A.ok(denied);A.ok(denied.items.every(i=>i.targetSound!=='н'&&i.choices.every(c=>c.text!=='Н')));
A.equal(L.check(null,true),false);
const counts={};
// Obtain the exact material and shared block-specific gate from engine.js. The
// probe returns null and cannot itself introduce content or an alternate gate.
let stage=0,difficulty='',sheetId='';
I.pictureGames={build(block,c){
 const checked=new Set(), approveUnit=t=>{const ok=c.approveUnit(t);if(ok)checked.add(t);return ok;};
 const ctx={...c,stage,difficulty,audioState:yes,approveUnit};
 A.equal(L.build(block,{...ctx,audioState:{enabled:true,speechAvailable:false}}),null);
 const act=L.build(block,ctx);if(!act)return null;
 A.ok(stage<=4);A.equal(block.type,'warmup');
 const key=stage+':'+difficulty;
 (counts[key]??={sheets:new Set(),items:0});counts[key].sheets.add(sheetId);
 for(const item of act.items){
  counts[key].items++;A.ok(L.recognizes(item));A.ok(/^(?:[аоуыиэ]|[мнлрсзвфпбтдкгх][аоуыэ])$/u.test(item.spoken),item.spoken);
  A.equal(item.targetSound,item.spoken[0]);A.ok(checked.has(item.spoken));
  A.ok(item.choices.length>=2&&item.choices.length<=(difficulty==='easy'?2:3));
  A.equal(new Set(item.choices.map(o=>o.text)).size,item.choices.length);
  for(const opt of item.choices){A.ok(checked.has(opt.text.toLowerCase()));A.equal(L.check(item,opt.id),opt.text.toLowerCase()===item.spoken[0]);}
  for(const skip of [null,false,true,'wrong',undefined])A.equal(L.check(item,skip),false);
 }
 return null;
}};
for(const k of Object.values(R.kits)){
 stage=k.level;for(const s of k.sheets){sheetId=s.id;for(difficulty of ['easy','normal'])I.buildSheet(s,{difficulty,onlyBlockId:s.blocks.find(b=>b.type==='warmup').id});}
}
for(const stage of [1,2,3,4])for(const d of ['easy','normal']){const c=counts[stage+':'+d];A.ok(c&&c.items&&c.sheets.size);console.log('kit '+stage,d,c.sheets.size+' sheets',c.items+' items');}
console.log('PASS: eligibility, speech opt-in/no fallback, shared gates and answer keys (simulated audio state only).');
