/* Optional E2 audio. This module never fetches, records, or reads/writes storage. */
(function (W) {
'use strict';
const R=W.RW=W.RW||{}, I=R.interactive=R.interactive||{};
const isLocalRussian=v=>v?.localService===true && /^ru(?:[-_]|$)/iu.test(v.lang||'');
const Audio=W.AudioContext||W.webkitAudioContext;
function create({enabled=false}={}) {
  const synth=W.speechSynthesis;
  const Utterance=W.SpeechSynthesisUtterance;
  const listeners=new Set();
  let active=enabled===true, destroyed=false, ctx=null, voice=null, talking=null, tone=null, gain=null, revision=0;
  let speechSettled=null;
  let effectsAvailable=typeof Audio==='function';

  function getState(){
    return {enabled:active, effectsAvailable, speechAvailable:voice!==null};
  }
  function announce(){
    const state=getState();
    for(const fn of listeners) fn(state);
  }
  function availableVoice(){
    if(!synth||typeof Utterance!=='function'||typeof synth.speak!=='function') return null;
    try {
      // Do not match by display name/default or accept even a Russian remote voice.
      return Array.from(synth.getVoices()).find(isLocalRussian)||null;
    } catch { return null; }
  }
  function stopSpeech(){
    if(!talking) return;
    talking.onend=talking.onerror=null;
    talking=null;
    const callback=speechSettled;speechSettled=null;
    try { synth.cancel(); } catch { /* Optional capability. */ }
    callback?.(false);
  }
  function refresh(){
    if(destroyed)return;
    const was=voice;
    voice=availableVoice();
    if(talking && talking.voice!==voice) stopSpeech();
    if(Boolean(was)!==Boolean(voice)) announce();
  }
  function stopTone(){
    const prev=tone, node=gain;
    tone=gain=null;
    if(prev) {
      prev.onended=null;
      try {prev.stop();} catch { /* Audio may already have stopped. */ }
      try {prev.disconnect();node?.disconnect();} catch { /* Already detached. */ }
    }
  }
  function acquire(){
    if(!ctx && effectsAvailable) {
      try { ctx=new Audio(); }
      catch { effectsAvailable=false;announce(); }
    }
    return ctx;
  }
  function prime(){
    const c=acquire();
    if(c?.state==='suspended' || c?.state==='interrupted') {
      try { return Promise.resolve(c.resume()).catch(()=>{}); }
      catch { /* Leave effects silent if permissions or hardware block audio. */ }
    }
    return null;
  }
  function setEnabled(value){
    if(destroyed) return;
    const next=value===true;
    if(next===active) return;
    active=next; revision++;
    if(active) prime(); // Call this inside the explicit audio toggle gesture.
    else {stopTone();stopSpeech();}
    announce();
  }
  function cue(kind){
    if(destroyed||!active||!['correct','retry'].includes(kind)) return false;
    const token=++revision;
    const play=()=>{
      if(destroyed||!active||revision!==token||ctx?.state!=='running') return;
      stopTone();
      let o,g;
      try {
        o=ctx.createOscillator();g=ctx.createGain();
        const t=ctx.currentTime, ok=kind==='correct', end=t+(ok ? 0.18 : 0.14);
        o.type='sine';
        o.frequency.setValueAtTime(ok?523:392,t);
        o.frequency.linearRampToValueAtTime(ok?659:349,t+.085);
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(ok ? 0.038 : 0.026,t+.018);
        g.gain.linearRampToValueAtTime(0,end);
        o.connect(g);g.connect(ctx.destination);
        o.onended=()=>{
          o.disconnect();g.disconnect();
          if(tone===o) tone=gain=null;
        };
        tone=o;gain=g;
        o.start(t);o.stop(end+.008);
      } catch {
        if(o===tone)stopTone();
        else {try {o?.disconnect();g?.disconnect();} catch { /* Optional effects. */ }}
      }
    };
    const unlocking=prime();
    if(unlocking) unlocking.then(play);
    else play();
    return Boolean(ctx);
  }
  function speak(text,onSettled){
    if(destroyed||!active||typeof text!=='string') return false;
    const sample=text.trim();
    if(!sample||sample.length>120||!/[а-яё]/iu.test(sample)) return false;
    refresh(); // A browser can change voices after the last notified refresh.
    if(!voice || !isLocalRussian(voice)) return false;
    try {
      const u=new Utterance(sample);
      u.voice=voice;
      if(u.voice!==voice) return false; // Never let the browser fall back to its default.
      u.lang=voice.lang;u.rate=.83;u.volume=.72;
      stopSpeech();
      talking=u;
      speechSettled=typeof onSettled==='function'?onSettled:null;
      const finish=ok=>{if(talking!==u)return;talking=null;const cb=speechSettled;speechSettled=null;cb?.(ok===true);};
      u.onend=()=>finish(true);u.onerror=()=>finish(false);
      synth.speak(u);
      return true;
    } catch {stopSpeech();return false;}
  }

  refresh();
  try { synth?.addEventListener?.('voiceschanged',refresh); } catch { /* Query again on speak. */ }
  return {
    getState, setEnabled, cue, speak,
    subscribe(fn){
      if(destroyed||typeof fn!=='function') return ()=>{};
      listeners.add(fn);fn(getState());
      return ()=>listeners.delete(fn);
    },
    destroy(){
      if(destroyed)return;
      destroyed=true;active=false;revision++;
      try {synth?.removeEventListener?.('voiceschanged',refresh);} catch { /* Optional. */ }
      listeners.clear();
      stopTone();stopSpeech();
      try {Promise.resolve(ctx?.close()).catch(()=>{});} catch { /* Already closed. */ }
      ctx=voice=null;
    }
  };
}
I.audio=Object.freeze({create});
})(window);
