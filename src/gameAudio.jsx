import React, { useEffect, useRef, useState } from 'react';
import './gameAudio.css';

// Keep the user's audio files external to code updates.
const files = import.meta.glob('./assets/audio/*.{mp3,m4a,wav,ogg,aac,flac,webm,MP3,M4A,WAV,OGG,AAC,FLAC,WEBM}', { eager:true, import:'default', query:'?url' });
const audioUrls = new Map();
for(const [path,url] of Object.entries(files)){
 const match=path.match(/\/([^/]+)\.(mp3|m4a|wav|ogg|aac|flac|webm)$/i);
 if(!match)continue;
 const name=match[1].toLowerCase();
 if(!audioUrls.has(name)||match[2].toLowerCase()==='mp3')audioUrls.set(name,url);
}
const preferenceKey = 'village-president-audio-v1';
const defaults = {volume:45, music:true, effects:true};

function readPreferences(){
 try {
  const saved=JSON.parse(localStorage.getItem(preferenceKey))||{};
  return {
   volume:Number.isFinite(saved.volume)?Math.min(100,Math.max(0,saved.volume)):defaults.volume,
   music:typeof saved.music==='boolean'?saved.music:defaults.music,
   effects:typeof saved.effects==='boolean'?saved.effects:defaults.effects,
  };
 } catch { return defaults; }
}

function audioEngine(){
 let context, musicBus, effectsBus, musicSource, currentTrack;
 let preferences=defaults;
 let desiredTrack=null;
 let duck=false;
 const buffers=new Map();
 let lastClick=-Infinity;
 let lastMajor=-Infinity;

 function load(name){
  if(!buffers.has(name)){
   const url=audioUrls.get(name);
   if(!url)return Promise.resolve(null);
   const decoder=context;
   const pending=fetch(url).then(response=>{
    if(!response.ok)throw new Error('오디오 파일 확인 필요');
    return response.arrayBuffer();
   }).then(bytes=>decoder===context?decoder.decodeAudioData(bytes):null).catch(()=>{
    if(buffers.get(name)===pending)buffers.delete(name);
    return null;
   });
   buffers.set(name,pending);
  }
  return buffers.get(name);
 }

 function stopMusic(){
  if(musicSource){musicSource.stop();musicSource.disconnect();musicSource=null;}
  currentTrack=null;
 }

 function volumeBuses(){
  if(!context)return;
  const volume=document.hidden?0:preferences.volume/100;
  musicBus.gain.setTargetAtTime(preferences.music?volume*(duck ? .18 : .43):0,context.currentTime,.05);
  effectsBus.gain.setTargetAtTime(preferences.effects?volume*.85:0,context.currentTime,.02);
 }

 async function playTrack(){
  if(!context||context.state!=='running'||!preferences.music||!desiredTrack||!preferences.volume)return;
  const name=desiredTrack;
  if(name===currentTrack)return;
  const activeContext=context;
  const buffer=await load(name);
  if(!buffer||context!==activeContext||!context||context.state!=='running'||!preferences.music||!preferences.volume||desiredTrack!==name||currentTrack===name)return;
  stopMusic();
  musicSource=context.createBufferSource();
  musicSource.buffer=buffer;
  musicSource.loop=true;
  musicSource.connect(musicBus);
  musicSource.start();
  currentTrack=name;
 }

 async function playEffect(name){
  if(!context||!preferences.effects||!preferences.volume||document.hidden)return;
  if(name==='click'){
   if(context.currentTime-lastClick<.055)return;
   lastClick=context.currentTime;
  }
  if(name==='major'){
   if(context.currentTime-lastMajor<1)return;
   lastMajor=context.currentTime;
  }
  const activeContext=context;
  const buffer=await load(name);
  if(!buffer||context!==activeContext||!context||context.state!=='running'||!preferences.effects||!preferences.volume||document.hidden)return;
  const source=context.createBufferSource();
  source.buffer=buffer;
  source.connect(effectsBus);
  source.onended=()=>source.disconnect();
  source.start();
 }

 return {
  configure(settings,track,quiet){
   preferences=settings;
   desiredTrack=track;
   duck=quiet;
   volumeBuses();
   if(!preferences.music||!preferences.volume||!track)stopMusic();
   else void playTrack();
  },
  async activate(){
   if(!preferences.volume||(!preferences.music&&!preferences.effects))return false;
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return false;
   if(!context){
    context=new Context();
    musicBus=context.createGain();
    effectsBus=context.createGain();
    musicBus.connect(context.destination);
    effectsBus.connect(context.destination);
    volumeBuses();
   }
   const activeContext=context;
   try{if(activeContext.state!=='running')await activeContext.resume();}
   catch{return false;}
   if(context!==activeContext||activeContext.state!=='running')return false;
   void playTrack();
   return true;
  },
  visibility(){
   volumeBuses();
   if(context&&!document.hidden)void this.activate().catch(()=>{});
  },
  playEffect,
  dispose(){
   stopMusic();
   if(context){void context.close().catch(()=>{});context=null;}
   buffers.clear();
  }
 };
}

export function useGameAudio(screen,game){
 const [preferences,setPreferences]=useState(readPreferences);
 const [ready,setReady]=useState(false);
 const engine=useRef(null);
 if(!engine.current)engine.current=audioEngine();
 const audio=engine.current;
 const result=screen==='game'?game?.result:null;
 const major=screen==='game'&&!result
  ? game?.outcome ? game.outcome :
    /^(major_disaster|career_story_inquiry|career_story_hearing|pres_border_security_crisis|pres_national_cyber_energy_grid)$/.test(game?.event||'')?game.event:null
  :null;
 const track=['ending','hall','hallBoard'].includes(screen)?'hall':
  screen==='game'&&game?.phase==='campaign'?'campaign':'career';
 const lastCue=useRef(null);

 useEffect(()=>{
  audio.configure(preferences,track,Boolean(result||major));
 },[audio,preferences,track,result,major]);

 useEffect(()=>{
  try{localStorage.setItem(preferenceKey,JSON.stringify(preferences));}catch{/* Keep the session preferences. */}
 },[preferences]);

 useEffect(()=>{
  const recover=()=>audio.visibility();
  document.addEventListener('visibilitychange',recover);
  window.addEventListener('pageshow',recover);
  return ()=>{
   document.removeEventListener('visibilitychange',recover);
   window.removeEventListener('pageshow',recover);
   audio.dispose();
  };
 },[audio]);

 useEffect(()=>{
  const cue=result||major;
  if(!cue){lastCue.current=null;return;}
  if(!ready||lastCue.current===cue)return;
  lastCue.current=cue;
  void audio.playEffect(result?(result.won?'win':'loss'):'major');
 },[audio,ready,result,major]);

 function unlock(){
  void audio.activate().then(active=>{if(active)setReady(true);}).catch(()=>{});
 }

 function handleClick(event){
  const target=event.target.closest?.('button, summary, a[href], input, select, label');
  if(!target){unlock();return;}
  if(target.matches(':disabled, [aria-disabled="true"]'))return;
  const sound=target.closest('.careerSceneSmile')?'character':
   target.matches('button, summary, a[href]')&&!target.closest('.gameAudio')?'click':null;
  void audio.activate().then(active=>{
   if(!active)return;
   setReady(true);
   if(sound)void audio.playEffect(sound);
  }).catch(()=>{});
 }

 function changePreference(key,value){
  const next={...preferences,[key]:value};
  audio.configure(next,track,Boolean(result||major));
  setPreferences(next);
  void audio.activate().then(active=>{if(active)setReady(true);}).catch(()=>{});
 }
 return {preferences,changePreference,handleClick,unlock};
}

export function AudioControls({preferences,changePreference,onArtwork=false,inHeader=false}){
 const {volume,music,effects}=preferences;
 const muted=volume===0||(!music&&!effects);
 return <div className={onArtwork?'gameAudio gameAudio--artwork':inHeader?'gameAudio gameAudio--header':'gameAudio'}>
  <details>
   <summary aria-label={muted?'소리 설정, 음소거 상태':'소리 설정'} title="소리 설정">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M3.75 9.25h4l4.5-4v13.5l-4.5-4h-4z"/>
     {muted?<path d="m16 10 4 4m0-4-4 4"/>:<path d="M15.6 9a4.1 4.1 0 0 1 0 6m2.65-8.4a7.4 7.4 0 0 1 0 10.8"/>}
    </svg>
   </summary>
   <div className="gameAudioPanel">
    <label htmlFor="gameVolume">전체 볼륨 <output>{volume}%</output></label>
    <input id="gameVolume" type="range" min="0" max="100" step="1" value={volume}
     onChange={event=>changePreference('volume',Number(event.target.value))}/>
    <label><input type="checkbox" checked={music}
     onChange={event=>changePreference('music',event.target.checked)}/> 배경음악</label>
    <label><input type="checkbox" checked={effects}
     onChange={event=>changePreference('effects',event.target.checked)}/> 효과음</label>
   </div>
  </details>
 </div>;
}
