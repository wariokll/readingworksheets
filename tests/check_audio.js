'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/interactive/audio.js'),'utf8');
const remote={lang:'ru-RU',localService:false,default:true,name:'Cloud'};
const unverified={lang:'ru-RU',name:'Not advertised local'};
const english={lang:'en-US',localService:true,default:true};
const local={lang:'ru-RU',localService:true,default:false};
function fixture({audio=true,speech=true,badUtterance=false,delayedResume=false}={}){
  const events=new Map(),sample={
    calls:[],voices:[remote,unverified,english],contextCount:0,begin:0,stopped:0,closed:0,canceled:0,
    amplitudes:[],frequencies:[],duration:[],resolveResume:null
  };
  class Utterance{
    constructor(text){this.text=text;}
  }
  class IgnoringUtterance extends Utterance{
    set voice(_voice){}
    get voice(){return null;}
  }
  class Audio{
    constructor(){sample.contextCount++;this.state='suspended';this.currentTime=12;this.destination={};}
    resume(){
      if(delayedResume)return new Promise(resolve=>{sample.resolveResume=()=>{this.state='running';resolve();};});
      this.state='running';return Promise.resolve();
    }
    close(){sample.closed++;return Promise.resolve();}
    createOscillator(){
      const fn=(n)=>sample.frequencies.push(n);
      const osc={
        frequency:{setValueAtTime:fn,linearRampToValueAtTime:fn}, connect(){}, disconnect(){},
        start(time){sample.begin++;osc.started=time;},
        stop(time){sample.stopped++;if(time!=null)sample.duration.push(time-osc.started);}
      };
      return osc;
    }
    createGain(){
      const fn=(n)=>sample.amplitudes.push(n);
      return {gain:{setValueAtTime:fn,linearRampToValueAtTime:fn},connect(){},disconnect(){}};
    }
  }
  const speechSynthesis={
    getVoices:()=>sample.voices,
    speak:(u)=>sample.calls.push(u),
    cancel(){sample.canceled++;},
    addEventListener:(type,fn)=>events.set(type,fn),
    removeEventListener:(type,fn)=>{if(events.get(type)===fn)events.delete(type);}
  };
  const window={RW:{interactive:{}}};
  if(audio)window.AudioContext=Audio;
  if(speech)Object.assign(window,{speechSynthesis,SpeechSynthesisUtterance:badUtterance?IgnoringUtterance:Utterance});
  const never=()=>assert.fail('Attempted an external or recording capability');
  vm.runInNewContext(source,{window,fetch:never,navigator:{mediaDevices:{getUserMedia:never}}});
  return {sample,events,make:window.RW.interactive.audio.create,changed:()=>events.get('voiceschanged')?.()};
}
(async()=>{
  const {sample,events,make,changed}=fixture();
  const a=make(),changes=[];
  a.subscribe(s=>changes.push(s));
  assert.equal(a.getState().enabled,false);
  assert.equal(a.getState().effectsAvailable,true);
  assert.equal(a.getState().speechAvailable,false);
  assert.equal(a.cue('correct'),false);
  assert.equal(a.speak('мама'),false);
  assert.equal(sample.contextCount,0);
  assert.equal(sample.calls.length,0);

  a.setEnabled(true);
  assert.equal(sample.contextCount,1);
  assert.equal(sample.begin,0,'toggling only primes audio');
  assert.equal(a.speak('мама'),false,'no fallback to default, remote or unsupported attributes');
  assert.equal(a.cue('unrecognized'),false);
  assert.equal(a.cue('correct'),true);
  assert.equal(a.cue('retry'),true);
  assert.equal(sample.begin,2);
  assert.deepEqual(sample.frequencies,[523,659,392,349]);
  assert.ok(sample.duration.every(t=>t<.22));
  assert.ok(sample.amplitudes.every(v=>v>=0&&v<=.04));

  sample.voices.push(local);
  changed();
  assert.equal(a.getState().speechAvailable,true);
  assert.equal(changes.at(-1).speechAvailable,true);
  assert.equal(sample.calls.length,0,'voiceschanged never speaks');
  assert.equal(a.speak('hello'),false);
  assert.equal(a.speak('мама'),true);
  assert.equal(sample.calls[0].voice,local);
  assert.equal(sample.calls[0].lang,'ru-RU');
  sample.voices.pop();
  changed();
  assert.equal(sample.canceled,1);
  assert.equal(a.getState().speechAvailable,false);
  assert.equal(a.speak('мама'),false);
  assert.equal(sample.calls.length,1);

  a.setEnabled(false);
  assert.equal(a.cue('correct'),false);
  a.destroy();
  assert.equal(sample.closed,1);
  assert.equal(events.has('voiceschanged'),false);
  assert.equal(a.speak('мама'),false);

  const initial=fixture({audio:false});
  initial.sample.voices=[local];
  const saved=initial.make({enabled:true});
  assert.equal(saved.getState().enabled,true);
  assert.equal(saved.getState().effectsAvailable,false);
  assert.equal(saved.getState().speechAvailable,true);
  assert.equal(initial.sample.calls.length,0,'saved preference alone never speaks');
  assert.equal(saved.cue('correct'),false);
  initial.sample.voices=[remote];
  assert.equal(saved.speak('мама'),false,'refresh even when voiceschanged was not emitted');
  saved.destroy();

  const limited=fixture({audio:false,speech:false}).make();
  limited.setEnabled(true);
  assert.equal(limited.getState().effectsAvailable,false);
  assert.equal(limited.getState().speechAvailable,false);
  assert.equal(limited.cue('correct'),false);
  assert.equal(limited.speak('мама'),false);

  const denied=fixture({audio:false,badUtterance:true});
  denied.sample.voices=[local];
  const blocked=denied.make({enabled:true});
  assert.equal(blocked.speak('мама'),false,'browser refusal to set voice must not fall back');
  assert.equal(denied.sample.calls.length,0);

  const delayed=fixture({delayedResume:true});
  const late=delayed.make({enabled:true});
  assert.equal(delayed.sample.contextCount,0,'saved preference does not touch hardware on create');
  assert.equal(late.cue('correct'),true);
  late.setEnabled(false);
  delayed.sample.resolveResume();
  await Promise.resolve();await Promise.resolve();
  assert.equal(delayed.sample.begin,0,'queued tone does not leak after disabling');
  late.destroy();
  console.log('PASS: silent default and opt-in, two quiet local tones, verified local Russian only, voiceschanged, no fallback, missing APIs, stale cue/voice, cancellation and cleanup');
})().catch(err=>{console.error(err);process.exitCode=1;});
