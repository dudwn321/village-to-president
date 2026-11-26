import { eventChoiceCost } from './game.js';
import { AudioControls, useGameAudio } from './gameAudio.jsx';
import { applyRiskLobby, electionDifficulty, riskLobbyOptions, riskLobbyQuote } from './game.js';
import { seenCareerVoiceQuotes } from './careerVoices.js';
import { canUseFamilyActivity } from './game.js';
import { compactHistoryChoice, eventChoiceLabel, eventIntroduction } from './eventCopy.js';
import { choosePresidentialAgenda, chooseRecoveryPlan, isAgendaCrisisResponse, electionDramaStatus, politicalClimate, policyReception, presidentialAgendas, presidencyLegacy, recoveryPlans } from './game.js';
import { nationalGovernmentV1, projectGrantV1, staffRolesV12 } from './game.js';
import {adviserMonthlyEffect,adviserCareerLabel,adviserIsFemale,adviserPortrait} from './adviserJobs.js';
import './adviserProfiles.css';
import { avatarId, CharacterPicker, CharacterScene } from './CharacterScenes.jsx';
import './hallOfFame.css';
import foundingPresidentPortrait from './assets/hall-founding_president.png';
import {createHallRecord,postHallRecord,readHallBoard,canPublishHallRecord,isPublishedHallRecord,createHallDeletionCredential,setLegacyHallDeletionPassword,deleteHallRecord,countHallRecordView,toggleHallRecordLike} from './hallOfFame.js';
// UI_REPAIR_V16
import React,{useEffect,useLayoutEffect,useState,useRef} from 'react';
import {ownsDrumV13,ownsFishingBoat,equipmentOwnedV16,STORAGE_KEY,fmt,dateLabel,ageOf,EVENTS,districts,jobs,jobDetails,bloodTypes,ideologies,ideologyDetails,ideologyConflict,normalizeIdeology,createGame,resolveEvent,doActivity,villageActivities,campaignActivities,poll,runElection,retryElection,startCampaign,tickDay,choiceHint,decideElectionOffer,closeOutcome,personalActivities,canRunForPresident,shopItems,buyItem,decidePartyOffer,investOptions,villageRoles,mayorRoles,educationActivities,v07Ready,v07Normalize,v07CandidateFor,v07Refresh,v07Recruit,v07Invest,v07Withdraw,familyActivities,v07FamilyActivity,mediaActions,v07MediaAction,corruptionActions,v07CorruptionAction,getCurrentEvent,partiesV10,eligiblePartiesV10,joinPartyV10,activeRolesV10,candidateListV10,refreshListV10,recruitCandidateV10,moveStaffV10,illicitV10,candidateListV14,refreshCandidateV14,recruitCandidateV14,familyActivityV14,familyPriceV14,familyUsedV14,postElectionActivities,corruptionRiskV15,TALENT_FAMILIES,TALENT_GRADES,HIDDEN_STAFF_TRAITS_V21,talentEnrichV11,talentFamilyV11,talentGradeV11,talentSkillV11,hasTalentV11,talentNeedTextV11,showTalentRecruitNotice,hasRecruitedTalent,rosterTalentsV11,giveTalentGiftV11,specialCandidateV11,specialAttemptCountV11,specialRecruitV11,talentActionsV11,useTalentActionV11,talentActionDelta,normalizeTalentSaveV11,rivalsV12,electionRemainingV12,withElectionDeadlineV12,transferPersonalFundsV13,FINANCE_ACTIONS_V15,financeActionV15,skipFourYearsV18,electionTermSkipInfo,registerHallOfFameV20,getTalentDynamicsV24,STAGE_ACTIVITIES_V30,nextElectionTargetV30,finishPresidentialEndingV30,formatMoney,corruptionReward,skipPresidentialTerm,partyDisplayName,getEventChoicesV33} from './game.js';
const GROUPS={'인물':['기본능력치','재산관리','가족관리'],'조직':['조직도','인재등용'],'선거':['지지율','언론관리','정적관리','정당관리','선거관리'],'활동':['개인 활동','지역관리','정책관리','낙선 후 활동','재정관리','기록'],'상점':['아이템 상점'],'부정부패':['뇌물','비자금','로비','범죄조직']};
function readSave(){
 try{
  const data=JSON.parse(localStorage.getItem(STORAGE_KEY));
  if(data?.version!==1||!data.player?.name||!data.date||!data.stats)return null;
  const baseline={stamina:65,지력:55,energy:65,pride:50,morality:55,dignity:50,personality:55,sense:50,charm:50,health:75,credibility:50,crisis:45,지지도:48,development:30,organization:25,인맥:22,admin:30,recognition:18,leadership:30,stress:35,정치자금:4500,privateMoney:8000};
  const normalized=normalizeTalentSaveV11(v07Normalize(data));
  const ideologies=(Array.isArray(data.player.ideologies)&&data.player.ideologies.length
   ? data.player.ideologies : String(data.player.ideology||'').split(/\s*[?+,·]\s*/)).map(normalizeIdeology).filter(Boolean);
  const cleanPlayer={...data.player,district:'',ideologies,ideology:ideologies.join(' · ')};

  return withElectionDeadlineV12({...normalized,usedCareerVoiceQuotes:[...seenCareerVoiceQuotes(data)],player:cleanPlayer,date:data.date,history:Array.isArray(data.history)?data.history:[],handled:Array.isArray(data.handled)?data.handled:[],flags:Array.isArray(data.flags)?data.flags:[],stats:{...baseline,...data.stats,privateMoney:data.economyV09?(data.stats.privateMoney??8000):(data.stats.privateMoney??0)*10,정치자금:data.economyV10?(data.stats.정치자금??4500):(data.stats.정치자금??0)*10},economyV09:true,economyV10:true,eventsToday:data.eventsToday??2,eventsResolvedToday:data.eventsResolvedToday??0,dayProgress:data.dayProgress??0,elapsedDays:data.elapsedDays??0,weeksElapsed:data.weeksElapsed??0,outcome:data.outcome??null,ended:data.ended??false});
 }catch(error){console.error('저장 데이터 읽기 오류:',error);return null;}
}

function progressV12(previous,next){
 if(!next || next===previous)return next;

 const before=previous?.elapsedDays||0;
 const after=next.elapsedDays||0;
 if(after<=before)return next;

 const stats={...next.stats};
 const family={...next.family};
 const history=[...(next.history||[])];
 const clamp=n=>Math.max(0,Math.min(100,n));

 const apply=(key,amount)=>{
  if(typeof stats[key]==='number')
   stats[key]=clamp(stats[key]+amount);
 };

 const weeks=Math.floor(after/7)-Math.floor(before/7);
 const months=Math.floor(after/30)-Math.floor(before/30);
 apply('stamina',-weeks);
 apply('energy',-weeks);
 apply('health',-(Math.floor(after/28)-Math.floor(before/28)));
 apply('stress',weeks);
 apply('credibility',-months);
 if(typeof family.bond==='number')family.bond=clamp(family.bond-months);

 const date=dateLabel(next.date);
 const monitored=[
  ['stamina','체력'],
  ['energy','기력'],
  ['health','건강'],
  ['morality','도덕성'],
  ['credibility','신뢰도'],
  ['leadership','리더십']
 ];

 for(const [key,name] of monitored){
  const old=previous?.stats?.[key]??100;
  const value=stats[key];
  if(typeof value!=='number')continue;

  if((old>25&&value<=25)||(old>10&&value<=10)){
   history.unshift({
    date,
    text:`[경고] ${name} ${value} · 관리가 필요합니다.`,
    important:true
   });
  }
 }

 const oldBond=previous?.family?.bond??55;
 const bond=family.bond??55;

 if((oldBond>25&&bond<=25)||(oldBond>10&&bond<=10)){
  history.unshift({
   date,
   text:`[경고] 가족 유대 ${bond} · 가족관계를 돌볼 필요가 있습니다.`,
   important:true
  });
 }

 return {
  ...next,
  stats,
  family,
  history:history.slice(0,150)
 };
}


const statLabels={stamina:'체력',intelligence:'지력',energy:'기력',pride:'자존심',morality:'도덕성',dignity:'기품',personality:'성품',sense:'센스',charm:'매력',health:'건강',credibility:'신뢰도',crisis:'위기대응력',leadership:'리더십',admin:'행정력',organization:'조직력',network:'인맥',stress:'스트레스',trust:'지지도',development:'지역발전도',recognition:'인지도',정치자금:'정치자금',privateMoney:'개인 재산'};
function App(){
 const [game,setGame]=useState(readSave);
 const [isPaused,setIsPaused]=useState(false);
 const [screen,setScreen]=useState('title');
 const audio=useGameAudio(screen,game);
 const [popup,setPopup]=useState(null);
 const [creationError,setCreationError]=useState('');
 const [tab,setTab]=useState('현황');
 const [group,setGroup]=useState(null);
 const [name,setName]=useState('');
 const [gender,setGender]=useState('남성');
 const [district,setDistrict]=useState('');
 const [job,setJob]=useState(jobs[0]);
 const [bloodType,setBloodType]=useState('A형');
 const [selectedIdeologies,setSelectedIdeologies]=useState([]);
 const [avatarIndex,setAvatarIndex]=useState(0);
 const [face,setFace]=useState(0);
 const [resetConfirm,setResetConfirm]=useState(false);

 const [investAmounts,setInvestAmounts]=useState({});
 const [newsQuery,setNewsQuery]=useState('');const [newsImportantOnly,setNewsImportantOnly]=useState(false);const [recordQuery,setRecordQuery]=useState('');const [recordImportantOnly,setRecordImportantOnly]=useState(false);
 const [transferOpen,setTransferOpen]=useState(false);const [transferAmount,setTransferAmount]=useState('');
 const [eventChoiceOrder,setEventChoiceOrder]=useState([]);
  const [armedChoiceIdx, setArmedChoiceIdx] = useState(null);const [showAllNews,setShowAllNews]=useState(false);const [showRecordSearch,setShowRecordSearch]=useState(false);const [dismissConfirm,setDismissConfirm]=useState(null);const [healthWarning,setHealthWarning]=useState(null);const lowWarned=useRef(new Set());const [selectedCandidate,setSelectedCandidate]=useState(null);const [candidateRole,setCandidateRole]=useState('waiting');const [selectedStaff,setSelectedStaff]=useState(null);
 useLayoutEffect(()=>{
  window.scrollTo({top:0,left:0,behavior:'instant'});
 },[screen,group,tab]);
  useEffect(()=>{if(game)localStorage.setItem(STORAGE_KEY,JSON.stringify(game));},[game]);
 useEffect(()=>{
  if(!game?.stats || game.ended || game.event || game.outcome || game.result || game.recruitFeedbackV14 || healthWarning)return;
  const s=game.stats;
  const checks=[
   ['stamina',s.stamina<=20,'체력','🍲 보양식'],
   ['energy',s.energy<=20,'기력','🍱 영양 도시락'],
   ['health',s.health<=20,'건강','🧪 전통 보약'],
   ['stress',s.stress>=80,'스트레스','☕ 휴식 허브차']
  ];
  for(const [key,bad,label,item] of checks){
   if(!bad)lowWarned.current.delete(key);
   else if(!lowWarned.current.has(key)){
    lowWarned.current.add(key);
    setHealthWarning({label,item});break;
   }
  }
 },[game,healthWarning]);
 useEffect(()=>{if(screen!=='game'||!game||isPaused||healthWarning||game.event||game.outcome||game.result||game.recruitFeedbackV14||game.ended)return;const timer=setInterval(()=>setGame(g=>progressV12(g,tickDay(g))),2500);return ()=>clearInterval(timer);},[screen,game,isPaused,healthWarning,game?.event,game?.outcome,game?.result,game?.recruitFeedbackV14,game?.ended]);
 useEffect(()=>{
  if(!game?.ended)return;
  if(screen==='game')setScreen('ending');
 },[screen,game?.ended]);
 const event=game?.event?getCurrentEvent(game):null;
 const resultSpeech=game?.result?.won?game.victorySpeeches?.find(speech=>speech.id===game.result.speechId):null;
 useEffect(()=>{setArmedChoiceIdx(null);},[game?.event,event?.id]);
 
 
 const choicesV33=event?getEventChoicesV33(game,event):[];
 useEffect(()=>{if(!choicesV33.length){setEventChoiceOrder([]);return;}const order=choicesV33.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}setEventChoiceOrder(order);},[game?.event,choicesV33.length]);
 const [angerStartedAt,setAngerStartedAt]=useState(null);
 useEffect(()=>{
  if(angerStartedAt===null)return;
  const timer=setTimeout(()=>setAngerStartedAt(null),3000);
  return ()=>clearTimeout(timer);
 },[angerStartedAt]);
 const acknowledgeOutcome=()=>{
  if(game.outcome.special||game.outcome.reaction==='anger'){
   setGroup(null);
   setAngerStartedAt(Date.now());
  }
  change(closeOutcome);
 };
 const [activityFeedback,setActivityFeedback]=useState('');
 const newestDecision=game?.decisionHistory?.at(-1);
 useEffect(()=>{
  if(!newestDecision)return;
  setActivityFeedback(newestDecision.id);
  const timer=setTimeout(()=>setActivityFeedback(''),1500);
  return ()=>clearTimeout(timer);
 },[newestDecision]);
 const change=fn=>setGame(g=>{
  const next=fn(g);
  if(!next||next===g)return next;
  const resolvedOrdinaryEvent=Boolean(g.event&&!next.event&&!next.outcome&&!next.result&&!next.recruitFeedbackV14);
  if(resolvedOrdinaryEvent){
   if(!next.notice||/[""]|\[여론\]|\[가족\]|\[참모 조언\]|적용됨/.test(String(next.notice)))next.notice=null;
  }
  return next;
 });
 const play=()=>{if(game){setIsPaused(false);setScreen(game.ended?'ending':'game');setGroup(null);setTab('기본능력치')}else{setScreen('create-info')}};
 const create=()=>{if(!name.trim()||!selectedIdeologies.length)return;setGame(createGame({name:name.trim().slice(0,16),gender,district:'',job,bloodType,ideology:selectedIdeologies.join(' · '),ideologies:selectedIdeologies,face,avatarId:avatarId(gender,avatarIndex)}));setScreen('game');setTab('기본능력치');setGroup(null)};
 const toggleIdeology=id=>{setCreationError(''); if(selectedIdeologies.includes(id)){setSelectedIdeologies(prev=>prev.filter(x=>x!==id));return} if(selectedIdeologies.length>=3){setCreationError('정치 이념은 최대 3개까지 선택할 수 있습니다.');return} const proposed=[...selectedIdeologies,id]; const foundingException=bloodType==='A형'&&['독립운동가','학자'].includes(job)&&['자유주의','보수주의','권위주의'].every(x=>proposed.includes(x))&&proposed.length===3; const conflict=foundingException?null:selectedIdeologies.find(x=>ideologyConflict(x,id));if(conflict){setCreationError(`${conflict}와(과) ${id}은(는) 게임 규칙상 함께 선택할 수 없습니다.`);return} setSelectedIdeologies(prev=>[...prev,id])};
 const newGame=()=>{
     setIsPaused(false);
    setSelectedIdeologies([]);
    setCreationError('');
    setName('');
    setGender('남성');
    setJob(jobs[0]);
    setBloodType('A형');
    setAvatarIndex(0);
    setFace(0);
    localStorage.removeItem(STORAGE_KEY);setGame(null);setScreen('create-info');setResetConfirm(false);setTab('기본능력치');setGroup(null)};
 const termSkip=electionTermSkipInfo(game);
 const surveyTitle=game?.phase==='campaign'||game?.phase==='gap'?nextElectionTargetV30(game).label
  : game?.phase==='village'?'군수 선거':(game?.role||'현재 직책');

 const holdsOffice=['village','mayor','governor','seoul','president'].includes(game?.phase);
 const skipDuration=termSkip&&[termSkip.years&&termSkip.years+'년',termSkip.days&&termSkip.days+'일'].filter(Boolean).join(' ');
 const activities=game?.phase==='campaign'?campaignActivities:villageActivities;
 const perform=a=>change(g=>doActivity(g,a));
 return <div className="appShell" onPointerUpCapture={audio.unlock} onClickCapture={audio.handleClick}>
 {!['title','game','hall','hallBoard','qna'].includes(screen)&&<AudioControls preferences={audio.preferences} changePreference={audio.changePreference}/>}
 {['hall','hallBoard','qna'].includes(screen)&&<div className="hallHeaderControls">
  <AudioControls preferences={audio.preferences} changePreference={audio.changePreference} inHeader/>
  <HomeButton onHome={()=>setScreen('title')}/>
 </div>}
 <style>{`
  .gameHeader{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;}
  .v11GateHint{margin:0 0 10px;}
  .electionTermSkip .goldButton{align-self:flex-start;max-width:100%;white-space:normal;margin-top:3px;}
  .headerControls{display:flex;align-items:center;gap:8px;flex-shrink:0;}
  @media (max-width:640px){
   .appShell{width:100%;max-width:100vw;overflow-x:clip;padding:8px;}
   .gameHeader{flex-direction:row;flex-wrap:nowrap;align-items:flex-start;justify-content:space-between;gap:8px;}.headerControls{width:auto;display:inline-flex;justify-content:flex-end;gap:6px;}
   .timeToggle,.miniBtn{min-height:40px;font-size:13px;}
   .subMeta.bigDate{font-size:15px;line-height:1.4;word-break:keep-all;}
   .categoryGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
   .metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}
   .modal,.eventModal{width:min(94vw,460px);max-height:86vh;overflow-y:auto;}
  }
 `}</style>
 {screen==='title'&&<main className="titleScreen newTitle">
 <AudioControls preferences={audio.preferences} changePreference={audio.changePreference} onArtwork/>
 <img className="titleArtwork" src={import.meta.env.BASE_URL + 'title-page.webp'} alt="이장에서 대통령까지 — 정장 실루엣과 물음표, 국회의사당 배경"/>
 <div className="titleActions"><button className="mainWhite" onClick={play}>{game?'이어하기':'게임시작'}<span>❯</span></button>
 {game&&<button className="outline" onClick={()=>setResetConfirm(true)}>새로운 정치 인생 시작</button>}
 <p className="titleMotto">한 사람의 도전이, 대한민국의 역사가 됩니다</p>
 <p className="titleGenre">정치 전략 시뮬레이션</p>
 <div className="titleFooter"><button onClick={()=>setScreen('hallBoard')}>🏛 대통령 기록관</button><button onClick={()=>setPopup('문의 기능은 서비스 공개 시 연결됩니다.')}>✉ 문의</button><button type="button" onClick={()=>setScreen('qna')}>ⓘ Q&amp;A</button></div></div>
 {resetConfirm&&<div className="overlay"><div className="modal"><h3>새 게임을 시작할까요?</h3><p>현재 저장된 플레이 기록이 삭제됩니다.</p><div className="dual"><button onClick={()=>setResetConfirm(false)}>취소</button><button className="danger" onClick={newGame}>저장 데이터 삭제</button></div></div></div>}
 </main>}
 {screen==='qna'&&<TitleQna onHome={()=>setScreen('title')}/>}
 {['create-info','create-look','create-ideology'].includes(screen)&&<main className="createScreen wizardScreen">
 <div className="sectionTop"><button className="textBtn" onClick={()=>setScreen(screen==='create-info'?'title':screen==='create-look'?'create-info':'create-look')}>← 이전 단계</button><span>CHARACTER CREATION</span></div>
 <div className="wizardSteps"><span className={screen==='create-info'?'here':''}>01 기본 정보</span><span className={screen==='create-look'?'here':''}>02 외형</span><span className={screen==='create-ideology'?'here':''}>03 정치 이념</span></div>
 {screen==='create-info'&&<><div className="wizardHeadline"><small>CHAPTER 01 · THE BEGINNING</small><h2>당신의 이야기가 시작됩니다</h2><p>30세, 마을의 이장으로 정치 인생을 시작합니다.</p></div>
 <label>이름<input maxLength={16} placeholder="이름 입력" value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>성별<select value={gender} onChange={e=>{setGender(e.target.value);setAvatarIndex(0)}}><option>남성</option><option>여성</option></select></label>
 <label>혈액형<select value={bloodType} onChange={e=>setBloodType(e.target.value)}>{bloodTypes.map(x=><option key={x.id} value={x.id}>{x.id}</option>)}</select></label>
 <div className="traitInfo"><span>{bloodTypes.find(x=>x.id===bloodType)?.benefit}</span></div>
 <label>이전 직업<select value={job} onChange={e=>setJob(e.target.value)}>{jobDetails.map(x=><option key={x.id} value={x.id}>{x.id}</option>)}</select></label>
 <div className="traitInfo"><strong>{jobDetails.find(x=>x.id===job)?.desc}</strong><span>시작 특성 · {jobDetails.find(x=>x.id===job)?.benefit}</span></div>
 <button className="goldButton" disabled={!name.trim()} onClick={()=>setScreen('create-look')}>다음: 외형 설정 ❯</button></>}
 {screen==='create-look'&&<>
 <div className="wizardHeadline"><h2>캐릭터 선택</h2><p>{gender} 캐릭터 5명 중 한 명을 선택하세요.</p></div>
 <CharacterPicker gender={gender} selectedIndex={avatarIndex} onSelect={setAvatarIndex}/>
 <button className="goldButton" onClick={()=>setScreen('create-ideology')}>다음: 정치 이념 ❯</button>
 </>}
 {screen==='create-ideology'&&<><div className="wizardHeadline"><small>POLITICAL IDENTITY</small><h2>당신의 정치 철학</h2><p>최대 3개의 이념을 조합할 수 있습니다. 선택한 이념은 게임 중 바꿀 수 없습니다.</p></div>
 <div className="selectedIdeologies">선택 {selectedIdeologies.length}/3 <strong>{selectedIdeologies.join(' + ')||'아직 선택한 이념이 없습니다'}</strong></div>
 <div className="ideologyList">{ideologyDetails.map(x=>{const picked=selectedIdeologies.includes(x.id); const incompatible=!picked&&selectedIdeologies.some(y=>ideologyConflict(y,x.id));const limitReached=!picked&&selectedIdeologies.length>=3;return <button key={x.id} type="button" className={`ideologyCard ${picked?'chosen':''} ${incompatible?'incompatible':''}`} disabled={incompatible||limitReached} title={incompatible?'선택한 이념과 양립할 수 없는 조합입니다.':limitReached?'최대 3개까지 선택할 수 있습니다.':''} onClick={()=>toggleIdeology(x.id)}><span className="ideologyMark">{picked?'✓':incompatible?'×':limitReached?'−':'+'}</span><span><strong>{x.id}</strong><small>{x.desc}</small><em>특징 · {x.benefit}</em>{incompatible&&<small className="conflictText">선택 불가 · 상충하는 정치 이념</small>}</span></button>})}</div>
 {creationError&&<p className="validationMsg" role="alert">{creationError}</p>}
 <p className="fineprint">게임 내 초기 능력치 보너스는 시범 수치입니다. 이념의 실제 정치·역사적 평가는 아닙니다.</p><button className="goldButton" disabled={!selectedIdeologies.length} onClick={create}>이장으로 시작하기 ❯</button></>}
 </main>}
 {popup&&<div className="overlay"><div className="modal"><h3>안내</h3><p>{popup}</p><button className="goldButton" onClick={()=>setPopup(null)}>확인</button></div></div>}
 {screen==='ending'&&game?.ended&&<main className="hallPage">
  <div className="hallHero"><small>이장에서 대통령까지</small><h1>정치 인생을 마쳤습니다</h1>
   <p>{game.phase==='president'?'대통령 4년 임기 완수':'만 80세 은퇴'} · {ageOf(game)}세</p>
   <button className="goldButton" onClick={()=>setScreen('hall')}>명예의 전당으로</button>
  </div>
 </main>}
 {['hall','hallBoard'].includes(screen)&&<HallPage key={screen} game={screen==='hall'?game:null} currentEnding={game?.ended?game:null} onHome={()=>setScreen('title')} onNew={newGame} onBoard={()=>setScreen('hallBoard')}/>}
 {screen==='game'&&game&&<main className="gameScreen">
 <header className="gameHeader"><div><div className="eyebrow gameHeaderTitle">POLITICAL LIFE</div><h2>{game.player.name} <span className="roleTag">{game.phase==='president'?'대통령':game.phase==='seoul'?'서울시장':game.phase==='governor'?'도지사':game.phase==='mayor'?'군수':game.phase==='gap'?'지역 정치인':game.role}</span></h2><div className="subMeta bigDate">{dateLabel(game.date)} · {ageOf(game)}세</div></div><div className="headerControls">
 <button className={`timeToggle ${isPaused?'paused':'running'}`} onClick={()=>setIsPaused(v=>!v)} aria-label={isPaused?'시간 재생':'시간 일시정지'}>
  {!isPaused&&<svg className="timeToggleBorderSvg" viewBox="0 0 90 48" preserveAspectRatio="none" aria-hidden="true">
   <rect className="timeToggleBorderGlow" x="1" y="1" width="88" height="46" rx="11" pathLength="100"/>
  </svg>}
  <span className="timeToggleIcon" aria-hidden="true">{isPaused?'▶':'Ⅱ'}</span>
  <span className="timeToggleLabel">{isPaused?'재생':'일시정지'}</span>
 </button>
 <AudioControls preferences={audio.preferences} changePreference={audio.changePreference} inHeader/>
 <HomeButton onHome={()=>setScreen('title')}/>
 </div></header>
 {isPaused&&<div className="pauseNotice" role="status">⏸ 시간이 멈춰 있습니다 · 재생 버튼을 누르면 다시 진행됩니다.</div>}
 {game.phase==='campaign'&&<div className="v12ElectionTop" role="status">
  <strong>🗳️ {game.campaignTargetRoleV30?`${game.campaignTargetRoleV30} 선거`:'군수 선거'} · {electionRemainingV12(game)===0?'D-DAY':`D-${electionRemainingV12(game)??30}`}</strong>
  <span>{electionRemainingV12(game)===0?'투표 및 개표 진행 가능':electionRemainingV12(game)<=3?'막바지 유세 및 투표 준비':electionRemainingV12(game)<=10?'집중 유세 및 공약 검증':electionRemainingV12(game)<=20?'유권자 접촉 · 지역별 유세':'출마 선언 · 선거 운동 시작'}</span>
  <small>최종 득표 변동 요인 · {campaignFactors(game)}</small>
  <small>예상 지지율 {poll(game)}% · 활동 {game.campaignActions||0}/3회 · 미실시마다 득표율 −3%p</small>
  {group===null&&<button type="button" className="miniBtn campaignShortcut" onClick={()=>{setGroup('선거');setTab('선거관리')}}>선거 활동 보기</button>}
 </div>}

 {game.phase==='president'&&!game.ended&&<section className="v12ElectionTop electionTermSkip">
   <strong>대통령 임기 · 4년</strong>
   <small>남은 임기를 건너뛰면 곧바로 퇴임합니다. 명예의 전당은 재임 중 실제 국정 활동과 사건 대응을 평가합니다.</small>
   <button type="button" className="goldButton" disabled={!v07Ready(game)||!!healthWarning||!!game.recruitFeedbackV14} onClick={()=>change(skipPresidentialTerm)}>남은 대통령 임기 스킵</button>
  </section>}
 {termSkip&&!termSkip.blocked&&!healthWarning&&<section className="v12ElectionTop electionTermSkip" aria-label="선거 준비와 임기 스킵">
  <strong>{game.retryTargetV36||game.phase==='gap'?'재선거 준비':'다음 선거 준비'} · {termSkip.election.label}</strong>
  <span>기간을 스킵하면 배치한 인재의 월간 능력치 효과는 최대 12개월분 적용됩니다.</span>
  <small>{termSkip.reason||(skipDuration?`4년 기준 남은 기간 ${skipDuration} · 스킵 후 ${ageOf({...game,date:termSkip.destination})}세`:'4년 기준 일정에 도달했습니다. 출마 여부를 결정할 수 있습니다.')}</small>
  <button type="button" className="goldButton" onClick={()=>change(g=>healthWarning?g:skipFourYearsV18(g))}>
   {skipDuration?`${skipDuration} 스킵 · ${game.retryTargetV36||game.phase==='gap'?'재선거':'다음 선거'}로 이동`:'선거 출마 여부 결정'}
  </button>
 </section>}
 {group===null&&<div className={`heroPanel careerSceneHero careerSceneHero-${game.phase} decoration-${game.decoration||'default'}`}><div className="heroDecor">{game.phase==='president'?'대한민국 대통령':game.phase==='seoul'?'서울특별시장':game.phase==='governor'?'광역 도지사':game.phase==='mayor'?'군수 당선':game.phase==='campaign'?(game.campaignTargetRoleV30 ? game.campaignTargetRoleV30+' 선거운동 중' : '선거운동 중'):game.phase==='gap'?'낙선 후 다시 준비 중':'마을의 미래'}</div><CharacterScene scene={game.phase} player={game.player} interactive expression={angerStartedAt!==null ? 'anger' : undefined}><Character face={game.player.face} gender={game.player.gender} appearance={game.player.appearance}/></CharacterScene><div className="heroBio"><strong>{game.player.name}</strong><span>{game.player.ideology} · {game.player.job}</span></div></div>}
 {game.notice&&<div className="notice" role="status" onClick={()=>change(g=>({...g,notice:null}))}>{game.notice} <span>×</span></div>}
 
 {group===null&&<div className="eventFeed"><div className="feedTitle"><strong>📰 뉴스 · 사건 · 활동 기록</strong><button onClick={()=>setShowAllNews(x=>!x)}>{showAllNews?'접기':'전체 보기 ›'}</button></div>
 {showAllNews&&<HistorySearchV12 query={newsQuery} setQuery={setNewsQuery} importantOnly={newsImportantOnly} setImportantOnly={setNewsImportantOnly}/>}
 {filterHistoryV12(game.history,showAllNews?newsQuery:'',showAllNews&&newsImportantOnly).slice(0,showAllNews?game.history.length:6).map((h,i)=><HistoryItem key={i} h={h}/>)}
 </div>}
 {group===null&&<div className="metrics"><button type="button" className="v13FundButton" onClick={()=>{setTransferAmount('');setTransferOpen(true)}}><small>정치자금 <span className="v13TransferLink">이체 ›</span></small><strong>{formatMoney(game.stats.정치자금)}</strong></button><div><small>개인 재산</small><strong>{game.stats.privateMoney >= 10000 ? Math.trunc(game.stats.privateMoney / 1000) / 10 + "억 원" : formatMoney(game.stats.privateMoney)}</strong></div><div><small>지지도</small><strong>{game.stats.trust}<sup>/100</sup></strong></div></div>}
 {transferOpen&&<div className="overlay" role="dialog" aria-modal="true" aria-label="정치자금 이체"><div className="modal v13TransferModal">
  <h3>개인 재산 → 정치자금</h3>
  <p>내 개인 재산을 정치자금으로 이체합니다. 이체한 금액만큼 개인 재산이 감소합니다.</p>
  <div className="v13TransferBalances"><span>개인 재산 <b>{formatMoney(game.stats.privateMoney)}</b></span><span>정치자금 <b>{formatMoney(game.stats.정치자금)}</b></span></div>
  <label htmlFor="v13TransferAmount">이체할 금액 (만 원)</label>
  <input id="v13TransferAmount" type="number" inputMode="numeric" min="1" step="1" max={game.stats.privateMoney} placeholder="이체할 금액" value={transferAmount} onChange={e=>setTransferAmount(e.target.value)}/>
  <div className="v13TransferActions"><button type="button" className="v13TransferCancel" onClick={()=>setTransferOpen(false)}>취소</button><button type="button" className="goldButton" disabled={!v07Ready(game)||!Number.isSafeInteger(Number(transferAmount))||Number(transferAmount)<1||Number(transferAmount)>game.stats.privateMoney} onClick={()=>{const amount=Number(transferAmount);change(g=>transferPersonalFundsV13(g,amount));setTransferOpen(false);setTransferAmount('')}}>이체하기</button></div>
 </div></div>}

 {group===null&&<nav className="categoryGrid" aria-label="대분류 관리 메뉴">{Object.keys(GROUPS).map((name,i)=><button key={name} onClick={()=>{setGroup(name);setTab(GROUPS[name][0])}}><span>{['♙','♟','⚑','◆','✦','⚠'][i]}</span>{name}<small>관리 페이지 열기 ›</small></button>)}</nav>}
 {group!==null&&<div className="separatePage"><div className="managementHeader"><button className="backButton" onClick={()=>setGroup(null)}>← 이전</button><strong>{group} 관리</strong></div>{GROUPS[group].length>1&&<div className="subMenu"><strong>세부 관리</strong><div>{GROUPS[group].map(t=><button className={tab===t?'active':''} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div></div>}
 <div className="panelContent">
 {tab==='기본능력치'&&<><Section title="기본 능력치" subtitle="정치 인생에 영향을 주는 기본 능력치입니다."/><StatBars stats={{...game.stats, corruptionRisk:corruptionRiskV15(game)}}/></>}
 {tab==='현황'&&<><Section title="마을 운영 현황" subtitle="활동하지 않아도 자동으로 날짜가 진행됩니다."/><div className="infoPanel"><div className="infoTitle">다음 목표 <span>{game.phase==='village'?'군수 선거 출마':game.phase==='campaign'?'군수 선거 당선':game.phase==='mayor'?'목표 달성':'재도전'}</span></div><p>{game.phase==='village'?'마을 사건 10개 해결 · 지지도 40 이상':game.phase==='campaign'?'선거 활동 3회 이상 완료 후 투표':game.phase==='mayor'?'축하합니다! 이장 → 군수 구간을 완주했습니다.':'정치 공백기를 거쳐 선거에 다시 도전할 수 있습니다.'}</p><div className="goalTrack">마을 사건 처리 {(game.handled||[]).length} / {EVENTS.length}</div></div><div className="block"><h3>최근 기록</h3>{game.history.slice(0,4).filter(item=>{const s=String(Array.isArray(item)?item[0]:(item?.key||item?.label||item||''));return !['development','정치자금','funds','privateMoney','지역발전도','인지도','정치자금','개인 재산'].some(t=>s.includes(t));}).map((h,i)=><HistoryItem key={i} h={h}/>)}</div></>}
 {tab==='지역관리'&&<><div className="v21DevelopmentPanel"><div className="v21DevelopmentHead"><div><small>지역 운영 핵심 지표</small><strong>지역발전도</strong></div><b>{game.stats.development}<small>/100</small></b></div><div className="v21DevelopmentBar"><span style={{width:`${Math.max(0,Math.min(100,game.stats.development||0))}%`}}/></div><p>지역발전도는 군수 선거 예상 지지율에 직접 반영됩니다. 지역발전도 10 상승 시 예상 지지율 약 +0.8%p 효과가 있습니다.</p></div><Section title="지역관리" subtitle={game.phase==='campaign'?'선거 기간에는 지역 행정을 집행할 수 없습니다.':'지역 활동을 통해 지역발전도와 지지도를 높입니다. (활동별 월 1회)'}/>{!holdsOffice?<p className="muted">{game.phase==='campaign'?'선거 운동 중에는 지역 사업을 집행할 수 없습니다.':'지역 정치인 활동은 낙선 후 활동 메뉴에서 할 수 있습니다.'}</p>:<><TalentGate game={game} family="network"><Activities items={['governor','seoul','president'].includes(game.phase)?(STAGE_ACTIVITIES_V30[game.phase]||[]):villageActivities.filter(a=>['주민 간담회','지역 개발 사업','지역 후원 행사','지역 봉사 조직','군청 인맥 구축'].includes(a.name))} game={game} perform={perform}/></TalentGate><TalentStrategies game={game} menu="지역관리" change={change}/></>}</>}
 
    {tab==='조직도'&&<>
     <Section
      title={game.phase==='mayor'?'군청 조직도':
       ['gap','campaign'].includes(game.phase)?
       '선거 준비 조직도':'마을 조직도'}
      subtitle="인재를 클릭하면 상세정보가 나타납니다."/>
     <div className="rosterGrid">
      {staffRolesV12(game).map(role=>
       <button className="rosterCard" key={role}
        onClick={()=>setSelectedStaff(game.roster?.[role]||null)}>
        <strong>{role}</strong>
        <div className="v11RosterPerson"><span className="v11Face"><AdviserFace person={game.roster?.[role]}/></span><span><p>{game.roster?.[role]?.name||'비어 있음'}</p>{game.roster?.[role]&&<TalentBadge person={game.roster[role]}/>}<small>{game.roster?.[role]?adviserCareerLabel(game.roster[role]):'등용 대기'}</small></span></div>
       </button>
      )}
     </div>
     <TalentDynamicsPanel game={game}/>
     <div className="v11Info">배치된 8계열 인재가 선거·언론·정책·부정부패 메뉴를 해금합니다. 대기명단 인재는 배치 전까지 적용되지 않습니다.</div><h3 className="microTitle">대기명단</h3>
     {(game.waitingList||[]).length?
      (game.waitingList||[]).map(p=>
       <button className="infoPanel" key={p.id}
        onClick={()=>setSelectedStaff(p)}>
        {p.name} · {p.age}세 · {adviserCareerLabel(p)}<TalentBadge person={p}/>
       </button>
      ):<p className="muted">대기 인재 없음</p>}
     {selectedStaff&&<div className="overlay"><div className="modal">
      <AdviserProfile person={selectedStaff}/>
      {selectedStaff.hiddenStaffTraitRevealed&&<div className="v21HiddenTraitReveal"><strong>✦ 숨겨진 인재 특성 발견</strong><b>{HIDDEN_STAFF_TRAITS_V21.find(x=>x.id===selectedStaff.hiddenStaffTrait)?.name}</b><small>{HIDDEN_STAFF_TRAITS_V21.find(x=>x.id===selectedStaff.hiddenStaffTrait)?.description}</small></div>}
      <button className="v11Gift" disabled={!v07Ready(game)||game.stats.privateMoney<100||selectedStaff.lastGiftYear===game.date.year||!Object.values(game.roster||{}).some(x=>x?.id===selectedStaff.id)} onClick={()=>{change(g=>giveTalentGiftV11(g,selectedStaff.id));setSelectedStaff(null)}}>🎁 마음이 담긴 선물 · 100만 원 · 연 1회 (+12 충성도)</button>
      <select id="v10-role" className="v16StaffRoleSelect" defaultValue="waiting">
       <option value="waiting">대기명단 이동</option>
       {staffRolesV12(game).filter(r=>!game.roster?.[r]||game.roster[r]?.id===selectedStaff.id).map(r=>
        <option key={r} value={r}>{r}</option>)}
       <option value="해임">해임</option>
      </select>
      <div className="v16StaffModalActions">
       <button className="goldButton" onClick={()=>{
        const role=document.getElementById('v10-role').value;
        if(role==='해임'){setDismissConfirm(selectedStaff);return;}
        change(g=>moveStaffV10(g,selectedStaff.id,role));
        setSelectedStaff(null);
       }}>변경 적용</button>
       <button className="v16StaffClose" onClick={()=>setSelectedStaff(null)}>닫기</button>
      </div>
     </div></div>}
    </>}
    {tab==='정책관리'&&<><Section title="정책관리" subtitle="정책 실행과 행정 성과로 지지도를 높입니다. (활동별 월 1회)"/><div className="twoStat"><span>행정 능력 <b>{game.stats.admin}</b></span><span>지역 발전 <b>{game.stats.development}</b></span></div>{holdsOffice?<><TalentGate game={game} family="policy"><Activities items={STAGE_ACTIVITIES_V30[game.phase]?.filter(a=>a.delta.admin)||villageActivities.filter(a=>['행정 교육','지역 개발 사업'].includes(a.name))} game={game} perform={perform}/></TalentGate><TalentStrategies game={game} menu="정책관리" change={change}/></>:<p className="muted">{game.phase==='gap'?'현재 행정 직책이 없어 지역 사업을 직접 집행할 수 없습니다. 낙선 후 활동에서는 주민 방문과 자원봉사를 할 수 있습니다.':'정책 공약은 선거관리 메뉴에서 발표할 수 있습니다.'}</p>}</>}
 
 {tab==='낙선 후 활동'&&<>
 <Section title="낙선 이후의 활동" subtitle="선거에서 졌더라도 평상시 정책 연구, 봉사, 민원 해결을 통해 다음 도전을 준비할 수 있습니다."/>
 {game.phase==='gap'?<><RecoveryPlan game={game} change={change}/><div className="infoPanel"><p>낙선 후에도 핵심 8개 조직과 배치된 인재는 유지됩니다. 정책 연구·지역 봉사·민원 해결 등 상시 활동을 계속할 수 있습니다.</p></div><Activities items={postElectionActivities} game={game} perform={perform}/></>:<div className="infoPanel"><p>이 메뉴는 군수 선거에서 낙선한 뒤 정치 공백기에 이용할 수 있습니다.</p></div>}
 </>}
{tab==='지지율'&&<>
 <Section
  title="민심과 여론"
  subtitle="지역 정치성향과 현재 여론조사"
 />

 <div className="infoPanel">
  <h3>지역 정치성향</h3>

  <div className="pollLabels">
   <strong>
    보수 {Math.max(10,Math.min(90,game.regionBias??54))}%
   </strong>
   <strong>
    진보 {100-Math.max(10,Math.min(90,game.regionBias??54))}%
   </strong>
  </div>

  <div className="pollBar">
   <span style={{
    width:`${Math.max(10,Math.min(90,game.regionBias??54))}%`
   }}/>
  </div>

  <small>
   지역 뉴스와 정치적 사건에 따라 달라질 수 있습니다.
  </small>
 </div>

 <div className="poll">
  <h3>{surveyTitle} 여론조사</h3>
  <p className="muted">
   예상 지지율은 기본 능력치, 현재 지지도, 지역 정치성향과 선거 활동을 반영합니다. 실제 선거 결과는 달라질 수 있습니다.
  </p>

  <div className="pollBar">
   <span style={{width:`${poll(game)}%`}}/>
  </div>

  <div className="pollLabels">
   <strong>
    {game.player.name} {poll(game)}%
   </strong>
   <strong>
    {game.opponent.name} {100-poll(game)}%
   </strong>
  </div>
 </div>
</>}
{tab==='선거관리'&&<><Section title="군수 선거" subtitle="마을 정치에서 군 전체 행정으로 도전합니다."/>
 {game.phase==='village'&&<div className="infoPanel"><h3>다음 군수 선거</h3><p>서로 다른 마을 사건 10개 이상 해결하고 지지도 40 이상이면 정해진 선거 출마 기회가 등장합니다.</p><p>처리한 사건 {new Set(game.handled||[]).size}/10 · 지지도 {game.stats.trust}/40 · {new Set(game.handled||[]).size>=10&&game.stats.trust>=40?'출마 조건 충족':'출마 조건 미충족'}</p></div>}
 {game.phase==='campaign'&&<><CharacterScene scene={'campaign'} player={game.player}><Character face={game.player.face} gender={game.player.gender} appearance={game.player.appearance}/></CharacterScene><div className="infoPanel"><h3>선거 일정 · {electionRemainingV12(game)===0?'D-DAY':`D-${electionRemainingV12(game)??30}`}</h3><p>현재 선거일 기준 {electionRemainingV12(game)??30}일 남음 · D-DAY 자동 개표 · 미실시 활동은 득표율에 반영</p></div><div className="infoPanel"><h3>{game.opponent.name} 후보와의 대결</h3><p>선거 활동 {game.campaignActions}/3회 완료 · 예상 지지율 {poll(game)}% · 선거 비용은 정치자금에서 지출</p>{electionDifficulty(game)>0&&<small>상위 선거 난이도 -{electionDifficulty(game)}%p 반영</small>}</div><Activities items={campaignActivities.filter(item=>item.independent)} game={game} perform={perform}/><TalentGate game={game} family="organize"><Activities items={campaignActivities.filter(item=>!item.independent)} game={game} perform={perform}/></TalentGate><button className="goldButton" disabled={!v07Ready(game)||(electionRemainingV12(game)??30)>0} onClick={()=>change(runElection)}>투표 및 개표</button></>}
 {termSkip&&<div className="infoPanel"><h3>{game.phase==='gap'?'정치 공백기':game.role+' 재임 중'} · {termSkip.election.label}</h3><p>현재 지지도 {game.stats.trust}/{termSkip.election.reqTrust}. 준비를 마치면 상단 버튼으로 남은 기간을 건너뛸 수 있습니다.</p></div>}
 {game.phase==='president'&&<div className="infoPanel"><h3>대통령 4년 임기</h3><p>4년 임기를 마치면 명예의 전당으로 이동합니다.</p></div>}
 {game.phase==='campaign'&&<TalentStrategies game={game} menu="선거관리" change={change}/>}
 </>}
 {tab==='언론관리'&&<><Section title="언론관리" subtitle="공개 홍보·브리핑·인터뷰"/><TalentNotice game={game} requirements={mediaActions.map(a=>({family:'media',grade:1})).concat(talentActionsV11.filter(a=>a.menu==='언론관리'))}/><div className="activities">{mediaActions.map(a=>{const available=hasTalentV11(game,'media');
 const applied=activityFeedback==='media:'+a.id;
 return <button key={a.id} disabled={applied||!available||!v07Ready(game)||game.stats.privateMoney<a.cost} onClick={()=>change(g=>v07MediaAction(g,a))}><div className="activityTitle"><b>{available?'':'🔒 '}{a.name}</b><span>{applied?'✓ 적용 완료':a.cost+'만 원'}</span></div><p>{a.description}</p>{!available&&<small>언론·홍보 인재 필요</small>}<small className="v22ActionEffect">효과: {Object.entries(a.delta||{}).filter(([v])=>v).map(([k,v])=>`${(statLabels[k]||k)} ${v>0?'+':''}${v}`).join(' · ')}</small></button>})}</div><TalentStrategies game={game} menu="언론관리" change={change} showNotice={false}/><h3 className="microTitle">최근 언론 관련 기사</h3>{game.history.filter(h=>h.text?.includes('[언론]')||h.important).slice(0,6).map((h,i)=><HistoryItem key={i} h={h}/>)}</>}
 
    
{tab==='인재등용'&&<>
 <Section title="인재등용 · 후보 10명"
  subtitle="후보는 매월 새로 구성됩니다. 후보별로 교체할 수 있습니다."/>

 <div className="v14RecruitHeader">
  <strong>후보 교체 남은 횟수: {Math.max(0,3-(game.recruitMonth===`${game.date.year}-${game.date.month}`?(game.recruitRefreshes||0):0))}/3</strong>
  <small>전체 후보 합계 · 매월 초기화</small>
 </div>

 <div className="v12FamilyStatus"><h3>8대 정치 인재 계열 · 조직 배치 현황</h3>
  <p>핵심 8개 직책은 이장·선거·군수·낙선 기간에도 유지됩니다. 선거 결과와 관계없이 배치된 인재는 조직도에 남습니다.</p>
  <div className="v12FamilyGrid">{TALENT_FAMILIES.map(f=>{
   const staffed=Object.values(game.roster||{}).filter(p=>p&&talentFamilyV11(p)===f.id);
   return <div key={f.id} className={`v12FamilyCard ${staffed.length?'registered':'vacant'}`}>
    <span>{f.icon} {f.name}</span><strong>{staffed.length?`✓ 등록 ${staffed.length}명`:'미등록'}</strong>
   </div>;
  })}</div>
 </div>
 <div className="candidateGrid v14CandidateGrid">
  {candidateListV14(game).map(person=>
   <div className="v14CandidateCard" key={person.id}>
    <button className="v14CandidateOpen"
     onClick={()=>{
      setSelectedCandidate(person);
      setCandidateRole(person.role==='범죄조직'&&!game.roster?.['범죄조직']?'범죄조직':'waiting');
     }}>
     <span className="v14Portrait"><AdviserFace person={person}/></span>
     <strong>{person.name}</strong>
     <span>{person.age}세 · {person.gender}</span>
     <small>{adviserCareerLabel(person)}</small><TalentBadge person={person}/>
    </button>

    <button className="v14RefreshButton"
     disabled={!v07Ready(game)||(game.recruitMonth===`${game.date.year}-${game.date.month}`&&(game.recruitRefreshes||0)>=3)}
     onClick={()=>change(g=>refreshCandidateV14(g,person.slot))}>
     ↻ 이 후보 교체
    </button>
   </div>
  )}
 </div>
 <div className="v11Special"><h3>🌟 삼고초려 · 특별 인재 방문</h3>
 {specialCandidateV11(game)?<>
  <TalentBadge person={specialCandidateV11(game)}/>
  <strong>{specialCandidateV11(game).name}</strong>
  <p>{specialCandidateV11(game).career} · 능력 {specialCandidateV11(game).skill} · 충성도 {specialCandidateV11(game).loyalty}</p>
  <div className="v11SpecialAttempts">남은 설득 기회 {3-specialAttemptCountV11(game)}/3</div>
  <button className="goldButton" disabled={!v07Ready(game)||specialAttemptCountV11(game)>=3} onClick={()=>change(specialRecruitV11)}>인재 설득</button>
 </>:<p>이번 달은 특별한 인재가 방문하지 않았습니다. 매월 새로운 기회가 결정됩니다.</p>}
 </div>

 {selectedCandidate&&<div className="overlay">
  <div className="modal v14CandidateModal">
   <AdviserProfile person={selectedCandidate} recommended/>
   {selectedCandidate.role==='범죄조직'&&<div className="v10CrimeWarning" role="alert">
    ⚠ 범죄조직 관련 후보입니다. 등용하면 누적 위험도가 10 증가합니다. 직책이나 대기명단에 관계없이 적용됩니다.
   </div>}

   <label>임명 직책
    <select value={candidateRole}
     onChange={e=>setCandidateRole(e.target.value)}>
     <option value="waiting">대기명단</option>
     {staffRolesV12(game).filter(role=>!game.roster?.[role]).map(role=>
      <option key={role} value={role}>{role}</option>
     )}
    </select>
   </label>

   <div className="v14ModalActions">
    <button className="goldButton" onClick={()=>{
     change(g=>recruitCandidateV14(g,selectedCandidate,(candidateRole!=='waiting'&&g.roster?.[candidateRole])?'waiting':candidateRole));
     setSelectedCandidate(null);
    }}>등용하기</button>
    <button className="v14SecondaryButton"
     onClick={()=>setSelectedCandidate(null)}>닫기</button>
   </div>
  </div>
 </div>}
</>}
{tab==='정적관리'&&<><Section title="정적관리" subtitle="정치 단계가 높아질수록 경쟁자가 증가합니다."/><TalentNotice game={game} requirements={talentActionsV11.filter(a=>a.menu==='정적')}/>
 <div className="v12RivalGrid">{rivalsV12(game).map((r,i)=><div className="infoPanel" key={r.id}>
  <h3>{i+1}. {r.name}</h3><p>{r.description}</p>
  <p>경쟁자 예상 지지 기반: {r.support}%</p>
 </div>)}</div>
 <TalentStrategies game={game} menu="정적" change={change} showNotice={false}/>
 </>}
 {tab==='정당관리'&&<>
     <Section title="정당관리" subtitle="정당별 정치 성향과 혜택"/>
     
<div className="infoPanel" style={{marginBottom:16}}>
 <strong>내 소속: {partyDisplayName(game.party)}</strong>
 {game.party&&<p>공천 지원 · {politicalClimate(game).partySupport>0?'노선 일치':'노선 이견'}</p>}
</div>
<div className="v10Cards">
     {partiesV10.map(p=>
      <div className="infoPanel" key={p.id}>
       <div className="activityTitle">
        <b>{partyDisplayName(p.id)}</b><span>{p.side||p.stance} · {p.scale||(p.tier==='major'?'주요 정당':'중소 정당')}</span>
       </div>
       <p>{p.description||p.desc}</p>
       <small>성향: {p.ideals.join(' · ')}</small>
       <p>혜택: {Object.entries(p.bonus).map(([k,v])=>
        (statLabels[k]||k)+' +'+v+(k==='정치자금'?'만 원':'')
       ).join(' · ')}</p>
       <button
        disabled={!v07Ready(game)||!!game.party||
         !eligiblePartiesV10(game).some(x=>x.id===p.id)}
        onClick={()=>change(g=>joinPartyV10(g,p.id))}>
        {game.party===p.id?'소속 정당':
         eligiblePartiesV10(game).some(x=>x.id===p.id)?
         '가입하기':'가입 불가'}
       </button>
      </div>
     )}
     </div>
     
    </>}
    
{tab==='아이템 상점'&&<>
 <Section title="아이템 상점"
  subtitle="개인 재산으로 물품을 구매해 능력치를 관리합니다."/>
 <div className="infoPanel">
  보유 개인 재산: {formatMoney(game.stats.privateMoney)}
  <p>장비 월 임대 수입: {((game.inventory?.fishingBoat?200:0)+(game.inventory?.excavator?150:0)+(game.inventory?.forklift?60:0)).toLocaleString()}만 원</p>
 </div>

 {game.lastPurchase&&
  <div className="v13Purchase" role="status">
   ✓ 구매 완료 · {game.lastPurchase.name}
  </div>}

 <div className="activities">
 {shopItems.map(item=>{
  const owned=item.equipment==='fishingBoat'?ownsFishingBoat(game):(item.equipment?equipmentOwnedV16(game,item.equipment):false);
  const purchased=game.lastPurchase?.name===item.name;
  const monthUsed=game.shopPurchaseMonths?.[item.name]===`${game.date.year}-${game.date.month}`;

  const emoji=({
   '보양식':'🍲',
   '휴식 허브차':'☕',
   '전통 보약':'🧪',
   '영양 도시락':'🍱',
   '정책 전문 서적':'📚',
   '품격 있는 정장':'👔',
   '연설 교재':'📖',
   '자기계발 노트':'📓','휴식 여행권':'🏖️','인성 교육 강좌':'🧠','위기관리 훈련':'🛡️','대인관계 워크숍':'🫱🏻‍🫲🏼',
   '어선':'🚢','포크레인':'🚜','지게차':'🏗️','행정 실무 매뉴얼':'📋','조직 운영 교본':'🗂️','신뢰 회복 프로그램':'🤝'
  })[item.name]||'🛍️';

  return <button
   key={item.name}
   className={purchased||owned||monthUsed?'v13Bought':''}
   disabled={
    owned||monthUsed||
    game.stats.privateMoney<item.cost||
    !!game.event||
    !!game.outcome||
    !!game.result||
    game.ended
   }
   onClick={()=>change(g=>buyItem(g,item))}>

   <div className="activityTitle">
    <b>
     <span className="v13Emoji" aria-hidden="true">
      {emoji}
     </span>
     {item.name}
    </b>
    <span>
     {owned?'보유중':
      monthUsed?'이번 달 구매 완료':purchased?'✓ 구매 완료':
      `${fmt(item.cost)}만 원`}
    </span>
   </div>

   <p>{item.description}</p>

   {item.equipment?
    <small>{owned?`보유중 · 월 대여료 ${item.rent}만 원 수입`:`구매 후 월 대여료 ${item.rent}만 원 수입 · ${item.name==='어선'?'보유 제한 1척':'보유 제한 1대'}`}</small>:
    <small>
     {Object.entries(item.delta).map(([k,v])=>
      `${statLabels[k]||k} ${v>0?'+':''}${v}`
     ).join(' · ')}
    </small>}
  </button>;
 })}
 </div>
</>}
{tab==='재산관리'&&<><Section title="재산관리" subtitle="저축·채권·부동산·주식·코인·사업에 게임 내 자산을 배분합니다."/><div className="twoStat"><span>현금 <b>{formatMoney(game.stats.privateMoney)}</b></span><span>투자 평가액 <b>{formatMoney(Object.values(game.portfolio||{}).reduce((a,b)=>a+b,0))}</b></span></div><p className="muted"> 투자 평가액은 게임 속 1주일마다 변동합니다.</p><div className="investmentGrid">{investOptions.map(item=><div className="investmentCard" key={item.id}><div className="activityTitle"><b>{item.name}</b><span>위험: {item.risk}</span></div><p>{item.detail}</p><p>보유 평가액: <b>{formatMoney(game.portfolio?.[item.id]||0)}</b></p><div className="investmentControls"><input aria-label={`${item.name} 투자금액`} type="number" min={item.min} step="10" value={investAmounts[item.id]??item.min} onChange={e=>setInvestAmounts(v=>({...v,[item.id]:e.target.value}))}/><span>만 원</span><button disabled={!v07Ready(game)} onClick={()=>change(g=>v07Invest(g,item.id,Number(investAmounts[item.id]??item.min)))}>투자</button><button disabled={!v07Ready(game)||!(game.portfolio?.[item.id]>0)} onClick={()=>change(g=>v07Withdraw(g,item.id))}>회수</button></div></div>)}</div></>}
 {tab==='가족관리'&&<><CharacterScene scene={'family'} player={game.player}><Character face={game.player.face} gender={game.player.gender} appearance={game.player.appearance}/></CharacterScene><Section title="가족관리" subtitle="부모·연인·배우자·자녀와의 관계를 관리합니다."/><div className="familyCards"><div><b>부모님</b><p>건강: {game.family?.parentHealth||'양호'}</p></div><div><b>연인·배우자</b><p>{game.family?.relationship||'미혼'} · {game.family?.partnerDetail?`${game.family.partnerDetail.name} · ${({male:'남성',female:'여성',m:'남성',f:'여성',남:'남성',여:'여성',남성:'남성',여성:'여성'})[String(game.family.partnerDetail.gender||'').toLowerCase()]||(game.player.gender==='여성'?'남성':'여성')} · ${game.family.partnerDetail.age+Math.max(0,ageOf(game)-(game.family.partnerDetail.metAtAge??30))}세`:(game.family?.partner||'인연을 기다리는 중')}</p></div><div><b>자녀</b><p>{game.family?.children||0}명{(game.family?.childList||[]).map((c,i)=><p key={i}>{c.name} · {c.gender} · {Math.max(0,game.date.year-c.bornYear)}세</p>)}</p></div><div><b>가족 유대</b><p>{game.family?.bond??55}/100</p></div></div>
<h3 className="microTitle">가족과 함께하는 활동</h3>

<div className="v14FamilyNotice">
 {familyUsedV14(game)?
  '이번 달 가족 활동 완료 · 다음 달 다시 이용 가능':
  '이번 달 가족 활동 가능 · 월 1회'}
</div>

<div className="activities">
 {familyActivities.filter(x=>canUseFamilyActivity(game,x)).map(x=>
  <button key={x.name}
   disabled={!v07Ready(game)||familyUsedV14(game)||
    game.stats.privateMoney<familyPriceV14(x)}
   onClick={()=>change(g=>familyActivityV14(g,x))}>
   <div className="activityTitle">
    <b>{x.name}</b>
    <span>{familyUsedV14(game)?
     '이번 달 완료':
     familyPriceV14(x)?`${familyPriceV14(x)}만 원`:'무료'}</span>
   </div>
   <small>가족 유대 +{x.bond} · 스트레스 {x.delta.stress}</small>
  </button>
 )}
</div>
</>}
 {['뇌물','비자금','범죄조직'].includes(tab)&&<><Section title={tab} subtitle="위험한 선택의 효과는 게임 안에서 추상적인 판정으로 처리됩니다."/><TalentNotice game={game} requirements={[{family:'shadow',grade:tab==='뇌물'?3:1},...talentActionsV11.filter(a=>a.menu===tab)]}/>{tab==='범죄조직'&&!game.roster?.['범죄조직']?<div className="infoPanel">잠김 · 범죄조직 직책에 배치하면 열립니다.</div>:<div className="activities">{corruptionActions.filter(a=>a.name===tab).map(a=><button key={a.id} disabled={!v07Ready(game)||!hasTalentV11(game,'shadow',tab==='뇌물'?3:1)} onClick={()=>change(g=>illicitV10(g,tab))}><div className="activityTitle"><b>{a.name} 관련 선택</b><span>{tab==='범죄조직'?'위험도 변동':'위험도 +20'}</span></div><p>{a.description}</p><small>성공 시 예상: {Object.entries(corruptionReward(game,tab)).map(([key,value])=>key==='privateMoney'
       ? '개인 재산 +'+formatMoney(value)
       : (statLabels[key]||key)+' +'+value).join(' · ')} · 발각 위험</small></button>)}</div>}<TalentStrategies game={game} menu={tab} change={change} showNotice={false}/><CorruptionRiskMeter game={game}/></>}
 {tab==='로비'&&<>
  <Section title="로비" subtitle="분야를 하나 선택해 누적 위험도를 낮춥니다. 개인 재산 사용 · 모든 분야 합쳐 연 1회."/>
  <div className="activities">
   {riskLobbyOptions.map(option=>{
    const quote=riskLobbyQuote(game,option);
    return <button type="button" key={option.id} disabled={Boolean(quote.reason)} onClick={()=>change(g=>applyRiskLobby(g,option.id))}>
     <div className="activityTitle"><b>{option.name}</b><span>{formatMoney(quote.cost)}</span></div>
     <small>{quote.reason||`위험도 약 ${quote.rate}% 감소 · 현재 기준 -${quote.reduced}`}</small>
    </button>;
   })}
  </div>
  <CorruptionRiskMeter game={game}/>
 </>}
 {tab==='개인 활동'&&<><Section title="개인 활동" subtitle={game.phase==='campaign'?'선거 기간에는 선거에 집중하기 위해 개인 활동과 교육·학습을 할 수 없습니다.':'사비를 쓰는 활동과 일반 정치 활동을 구분합니다. (모든 개인활동 월 1회)'}/>{game.phase!=='campaign'&&<><h3 className="microTitle">개인 재산 지출</h3><Activities items={personalActivities} game={game} perform={perform}/><h3 className="microTitle">교육 · 학습 · 자격증</h3><Activities items={educationActivities} game={game} perform={perform}/></>}</>}
 {tab==='역사'&&<><Section title="정치 인생 연대기" subtitle="역사 기록은 자동으로 누적됩니다."/>{game.history.map((h,i)=><HistoryItem key={i} h={h}/>)}</>}
 {tab==='재정관리'&&<>
  <Section title="재정관리" subtitle={game.phase==='campaign'?"선거 기간에는 후원금과 개인 수입을 받을 수 없습니다.":"재정·후원 인재의 도움으로 합법적인 수입을 확보합니다."}/>{game.phase==='campaign'&&<div className="infoPanel"><strong>선거 기간 수입 제한</strong><p>선거 운동 기간에는 후원금 모금과 재정관리 수입 활동이 중단됩니다. 선거 활동은 정치자금을 지출하는 방식으로 진행하세요.</p></div>}
  <div className="twoStat"><span>개인 재산 <b>{formatMoney(game.stats.privateMoney)}</b></span><span>정치자금 <b>{formatMoney(game.stats.정치자금)}</b></span></div>
  <TalentNotice game={game} requirements={[{family:'finance'}]}/>
 <TalentGate game={game} family="finance" showNotice={false}>
   <div className="activities v15FinanceActions">
    {FINANCE_ACTIONS_V15.map(x=>{
      const used=x.annual?game.financeActionYearsV17?.[x.id]===String(game.date.year):game.financeActionMonthsV15?.[x.id]===`${game.date.year}-${game.date.month}`;
      return <button key={x.id} disabled={game.phase==='campaign'||!v07Ready(game)||used||game.stats.정치자금<x.cost} onClick={()=>change(g=>financeActionV15(g,x.id))}>
       <div className="activityTitle"><b>{x.name}</b><span>{used?(x.annual?'올해 완료':'이번 달 완료'):'실행하기'}</span></div>
       <p>{x.description}</p>
       <small>{x.personal?`개인 재산 +${fmt(x.personal)}만 원`:`정치자금 순증가 +${fmt(x.정치자금-x.cost)}만 원`} · {x.annual?'연 1회':'월 1회'}</small>
      </button>;
    })}
   </div>
  </TalentGate>
  {game.phase!=='campaign'&&<TalentStrategies game={game} menu="재정관리" change={change} showNotice={false}/>}
 </>}
 {tab==='기록'&&<><Section title="정치 인생 기록" subtitle="선택 결과와 주요 사건을 자동으로 저장합니다."/>
 <button className="v15SearchToggle" onClick={()=>setShowRecordSearch(x=>!x)}>{showRecordSearch?'검색창 닫기':'🔎 기록 검색 펼치기'}</button>
 {showRecordSearch&&<HistorySearchV12 query={recordQuery} setQuery={setRecordQuery} importantOnly={recordImportantOnly} setImportantOnly={setRecordImportantOnly}/>}
 {filterHistoryV12(game.history,showRecordSearch?recordQuery:'',showRecordSearch&&recordImportantOnly).map((h,i)=><HistoryItem key={i} h={h}/>)}</>}
 </div></div>}
 {dismissConfirm&&<div className="overlay v15ConfirmOverlay" role="dialog" aria-modal="true"><div className="modal">
  <h3>정말 해임하시겠습니까?</h3>
  <p><strong>{dismissConfirm.name}</strong> 인재를 조직에서 해임합니다. 해임 후에는 되돌리기 어렵습니다.</p>
  <div className="dual"><button onClick={()=>setDismissConfirm(null)}>취소</button><button className="danger" onClick={()=>{change(g=>moveStaffV10(g,dismissConfirm.id,'해임'));setDismissConfirm(null);setSelectedStaff(null);}}>해임 확정</button></div>
 </div></div>}
 {healthWarning&&!game.event&&!game.outcome&&!game.result&&!game.recruitFeedbackV14&&<div className="overlay" role="alertdialog" aria-modal="true"><div className="modal v15Warning">
  <h3>⚠ {healthWarning.label} 관리가 필요합니다</h3>
  <p>능력치가 위험 범위에 진입했습니다. 상점에서 <strong>{healthWarning.item}</strong>을 구매하거나 적절한 회복 활동을 진행하세요.</p>
  <div className="dual"><button onClick={()=>setHealthWarning(null)}>확인</button><button className="goldButton" onClick={()=>{setHealthWarning(null);setGroup('상점');setTab('아이템 상점');}}>아이템 상점</button></div>
 </div></div>}
 {group===null&&<NationalGovernmentPanel game={game}/>}
 {game.phase==='president'&&!game.ended&&group===null&&<PresidentialAgenda game={game} change={change}/>}
 <div className="adPlacement"><small>광고</small>Google 광고 배치 예정</div><footer className="gameFooter"></footer>
 
    {game.event==='party_offer'&&
    <div className="overlay eventOverlay"><div className="eventModal priorityEvent">
     <h2>정당 가입 제안</h2>
     {eligiblePartiesV10(game)[0] ? <>
      <div className="infoPanel" style={{margin:'12px 0'}}>
       <div className="activityTitle">
        <b>{eligiblePartiesV10(game)[0].id}</b>
        <span>{eligiblePartiesV10(game)[0].side} · {eligiblePartiesV10(game)[0].scale}</span>
       </div>
       <p>{eligiblePartiesV10(game)[0].description}</p>
       <p><b>정치 성향</b><br/>{eligiblePartiesV10(game)[0].ideals.join(' · ')}</p>
       <p><b>가입 시 제공 혜택</b></p>
       <ul className="partyBenefitList">
        {Object.entries(eligiblePartiesV10(game)[0].bonus||{}).map(([key,value])=>{
         const labels=statLabels;
         return <li key={key}>{labels[key]||key} {value>0?'+':''}{value}{key==='정치자금'?'만 원':''}</li>;
        })}
       </ul>
       <p className="mutedText">가입하면 위 혜택이 즉시 적용됩니다. 기존 소속이 있으면 가입할 수 없습니다.</p>
      </div>
      <div className="eventChoices">
       <button onClick={()=>change(g=>decidePartyOffer(g,true))}>{partyDisplayName(eligiblePartiesV10(game)[0].id)} 가입</button>
       <button onClick={()=>change(g=>decidePartyOffer(g,false))}>무소속 유지</button>
      </div>
     </> : <>
      <p>현재 정치 성향에 맞는 정당 제안이 없습니다.</p>
      <div className="eventChoices"><button onClick={()=>change(g=>decidePartyOffer(g,false))}>닫기</button></div>
     </>}
    </div></div>}
    {game.event==='election_offer'&&<div className="overlay eventOverlay"><div className="eventModal priorityEvent"><div className="eventFlag">⚑ {nextElectionTargetV30(game).label} 출마 기회 · 시간 정지</div><h2>{nextElectionTargetV30(game).label}가 다가옵니다</h2><p className="eventBody">{holdsOffice?`출마하면 ${game.role}직에서 사퇴합니다. 투표는 30일 뒤입니다.`:'출마를 선언하면 30일 뒤에 투표합니다.'}</p><div className="electionSupportCard"><strong>현재 내 예상 지지율: {poll(game)}%</strong><small>{nextElectionTargetV30(game).label} 여론조사 기준 · 실제 선거 결과와 다를 수 있습니다.</small></div><div className="eventChoices"><button onClick={()=>change(g=>decideElectionOffer(g,true))}>{nextElectionTargetV30(game).label}에 출마한다 ›</button><button onClick={()=>change(g=>decideElectionOffer(g,false))}>이번 선거는 기다린다 ›</button></div></div></div>}
 {event&&<EventDialog event={event} game={game} choices={choicesV33} order={eventChoiceOrder}
  selected={armedChoiceIdx} select={setArmedChoiceIdx} confirm={index=>change(g=>resolveEvent(g,index))}/>}
 {game.recruitFeedbackV14&&<div className="overlay eventOverlay" role="dialog" aria-modal="true" aria-label="인재 설득 결과"><div className="eventModal results v14RecruitResult">
  <div className="eventFlag">🌟 삼고초려 · 인재 설득 결과</div>
  <h2 className={game.recruitFeedbackV14.success?'v14Success':'v14Failure'}>{game.recruitFeedbackV14.success?'설득 성공!':'설득 실패'}</h2>
  <p className="eventBody">{game.recruitFeedbackV14.message}</p>
  <button className="goldButton" onClick={()=>change(g=>({...g,recruitFeedbackV14:null}))}>확인 · 게임 계속하기</button>
 </div></div>}
 {game.outcome&&<div className="overlay eventOverlay"><div className="eventModal results priorityEvent"><div className="eventFlag">{game.outcome.reaction==='anger' ? '재난 보고 · 시간 정지' : '🚨 중대뉴스 · 시간 정지'}</div><h2>{game.outcome.title}</h2><p className="eventBody">{game.outcome.message}</p>{game.outcome.special&&<div className="surpriseReport"><strong>⚠ 특별 결과 · 예상하지 못한 사건</strong><p className="specialNumbers">{game.outcome.extra}</p></div>}<button className="goldButton" onClick={acknowledgeOutcome}>결과 확인 · 시간 재개</button></div></div>}
 {game.result&&<div className="overlay eventOverlay"><div className="eventModal results"><CharacterScene scene="results" player={game.player} eager expression={game.result.won ? 'smile' : 'cry'}><Character face={game.player.face} gender={game.player.gender} appearance={game.player.appearance}/></CharacterScene><div className="eventFlag">{game.result.targetRole||'선거'} 개표 결과</div><h2>{game.result.won?`${game.result.targetRole||'당선'} 확정!`:`${game.opponent.name} 후보 당선 · 낙선`}</h2><div className="vote"><strong>{game.result.votes}%</strong><span>{game.player.name} 득표율</span></div><div className="pollBar"><span style={{width:`${game.result.votes}%`}}/></div><p>{game.player.name} {game.result.votes}% 대 {game.opponent.name} {game.result.opponent}%</p><p>당선자: {game.result.won?game.player.name:game.opponent.name}</p>{Number.isFinite(game.result.electionMomentum)&&
 <p>선거 국면 {signed(game.result.electionMomentum)}%p · 투표일 변동 {signed(game.result.turnout)}%p · 미실시 활동 -{game.result.campaignPenalty}%p</p>}<p className="muted">{game.result.isPresidentialWin?'축하합니다! 마을 이장에서 출발해 대한민국 대통령에 당선되었습니다! 이제 대통령으로서 4년 국정 임기를 수행하며 대한민국을 이끄세요.':game.result.won?`축하합니다. 새로운 ${game.result.targetRole}로서 더 큰 정치 무대를 시작합니다.`:'선거에 패배했지만 정치 인생은 끝나지 않았습니다. 다음 정기 선거는 4년 뒤입니다. 준비를 마치면 상단 버튼으로 남은 기간을 스킵할 수 있습니다.'}</p>{resultSpeech&&<section className="victorySpeech" aria-label="당선 소감">
 <h3>당선 소감</h3>
 <blockquote>{resultSpeech.opening} {resultSpeech.promise}</blockquote>
 <p>당선 약속 · {resultSpeech.pledgeName}</p>
 </section>}<div className="v16ResultActions"><button className="goldButton" onClick={()=>change(g=>({...g,result:null}))}>결과 확인</button><button className="v16ResultClose" onClick={()=>change(g=>({...g,result:null}))}>닫기</button></div></div></div>}
 </main>}
 </div>
}

function TalentDynamicsPanel({game}){
 const dynamics=getTalentDynamicsV24(game);
 return <section className="v24DynamicsPanel">
  <div className="v24DynamicsHead"><strong>인재 궁합</strong><small>배치된 인재의 숨겨진 특성 조합에 따라 협력 효과 또는 갈등 관계가 발생합니다.</small></div>
  <details className="v24PairDetails">
   <summary>인재 궁합 목록 펼치기 <span>{dynamics.pairs.length}개</span></summary>
   <div className="v24PairList">{dynamics.pairs.length?dynamics.pairs.map((pair,i)=><div className={`v24Pair ${pair.type}`} key={`${pair.ids.join('-')}-${i}`}><strong>{pair.title}</strong><span>{pair.names.join(' + ')}</span><small>{pair.description}</small></div>):<p>현재 확인된 궁합이 없습니다. 서로 다른 특성을 가진 인재를 함께 배치해 보세요.</p>}</div>
  </details>
  <div className="v24FactionList">
   <b>정치 파벌 3종</b>
   {dynamics.factions.map(faction=><div className={`v24FactionCard ${faction.active?'active':''}`} key={faction.id}>
    <div className="v24FactionTitle"><strong>{faction.name}</strong><span className={faction.active?'active':''}>{faction.count}명 / 2명 이상</span></div>
    <small>{faction.familyText}</small>
    <p>{faction.description}</p>
    {faction.active&&<small className="v24FactionMembers">소속 인재: {faction.names.join(', ')}</small>}
   </div>)}
   <small className="v24FactionNote">파벌은 소속 인재가 2명 이상이면 활성화됩니다. 파벌끼리의 충돌이나 충성도 감소는 발생하지 않습니다.</small>
  </div>
 </section>;
}
function TalentBadge({person}){
 const p=talentEnrichV11(person);if(!p)return null;
 const family=TALENT_FAMILIES.find(x=>x.id===p.talentFamily);const grade=TALENT_GRADES[p.talentGrade-1];
 return <span className={`v11Badge v11Grade${p.talentGrade}`}>{family?.icon} {family?.name} · {grade?.name}</span>;
}
function TalentGate({game,family,grade=1,children,showNotice=true}){
 const allowed=hasTalentV11(game,family,grade);
 return <div className={`v11Gate ${allowed?'':'v11Locked'}`}>
  {showNotice&&<TalentNotice game={game} requirements={[{family,grade}]}/>}
  {!allowed&&hasRecruitedTalent(game,family)&&<p className="muted">등용한 인재를 조직도에 배치하면 이 활동을 할 수 있습니다.</p>}
  <fieldset disabled={!allowed}>{children}</fieldset>
 </div>;
}
function TalentNotice({game,requirements}){
 if(!showTalentRecruitNotice(game,requirements))return null;
 const minimum=new Map();
 for(const {family,grade=1} of requirements)minimum.set(family,Math.min(grade,minimum.get(family)??grade));
 const missing=new Map([...minimum].filter(([family,grade])=>!hasTalentV11(game,family,grade)));
 if(!missing.size)return null;
 return <div className="v11GateHint" role="status">🔒 필요한 인재를 먼저 등용하거나 조직도에 배치하세요.
  {[...missing].map(([family,grade])=><div key={family}>{talentNeedTextV11(family,grade)}</div>)}
 </div>;
}
function TalentStrategies({game,menu,change,showNotice=true}){
 const actions=talentActionsV11.filter(a=>a.menu===menu);
 if(!actions.length)return null;
 return <div className="v11Strategies">{showNotice&&<TalentNotice game={game} requirements={actions}/>}
  <div className="activities">{actions.map(a=>{
   const minGrade=Math.max(1,a.grade);const ready=hasTalentV11(game,a.family,minGrade);
   const last=game.talentActionMonthsV11?.[a.id];const nowIndex=game.date.year*12+game.date.month;const lastIndex=last?(()=>{const m=String(last).match(/^(\d+)-(\d+)$/);return m?Number(m[1])*12+Number(m[2]):-99999;})():-99999;const cooldown=Math.max(1,a.cooldownMonths||1);const used=!!last&&nowIndex-lastIndex<cooldown;
   const payPersonal=a.menu==='범죄조직';
   const delta=talentActionDelta(game,a);
   return <button key={a.id} className={`v15Strategy v15StrategyGrade${minGrade}`} disabled={!ready||used||!v07Ready(game)||(payPersonal?game.stats.privateMoney:game.stats.정치자금)<a.cost||(menu==='재정관리'&&game.phase==='campaign')} onClick={()=>change(g=>useTalentActionV11(g,a.id))}>
    <div className="activityTitle"><b>{ready?'✦':'🔒'} {a.name} <em className={`v15GradeTag v15Grade${minGrade}`}>{TALENT_GRADES[minGrade-1].name} 이상</em></b><span>{used?'이번 달 완료':`${a.cost}만 원`}</span></div>
    <p>{a.detail}</p><small className="v21StrategyEffect">효과: {Object.entries(delta).filter(([,v])=>v).map(([k,v])=>`${(statLabels[k]||k)} ${v>0?'+':''}${['정치자금','privateMoney'].includes(k)?formatMoney(v):fmt(v)}`).join(' · ')}{a.family==='finance'?` · 실제 정치자금 순변화 ${fmt((a.delta.정치자금||0)-a.cost)}만 원`:''}</small><small>{ready?`${minGrade===1?'일반 인재':'배치된 인재'} 사용 가능 · ${cooldown}개월에 1회`:(TALENT_FAMILIES.find(f=>f.id===a.family)?.name||a.family)+' 인재 필요'}</small>
   </button>;
  })}</div></div>;
}

function Character({face=0,gender='남성',appearance={}}){const a={body:0,hair:0,top:0,bottom:0,...appearance};return <div className={`character face${face} ${gender==='여성'?'female':''} body${a.body} hair${a.hair} top${a.top} bottom${a.bottom}`} role="img" aria-label="선택한 옷과 머리 모양의 픽셀 캐릭터"><div className="hair"/><div className="head"><i/><i/></div><div className="torso"><div className="tie"/></div><div className="legs"><i/><i/></div></div>}
function Section({title,subtitle}){return <div className="sectionHeading"><h3>{title}</h3><p>{subtitle}</p></div>}
function StatBars({stats}){return <div className="statRows">{Object.entries({...statLabels, corruptionRisk:'부정부패 위험도'}).filter(([key])=>!['development','정치자금','funds','privateMoney'].includes(key)).map(([key,label])=><div className="statRow" key={key}><div><span>{label}</span><b>{stats[key]}</b></div><div className="bar"><span style={{width:`${Math.min(100, Math.max(0, stats[key] ?? 0))}%`}}/></div></div>)}</div>}

function Activities({items,game,perform}){
 const [last,setLast]=useState('');
 const busy=useRef(false);
 const timer=useRef(null);

 useEffect(()=>()=>clearTimeout(timer.current),[]);

 const click=activity=>{
  if(busy.current)return;

  busy.current=true;
  perform(activity);
  setLast(activity.name);

  clearTimeout(timer.current);

  timer.current=setTimeout(()=>{
   busy.current=false;
   setLast('');
  },1200);
 };

 return <div className="activities">
  {last&&game.decisionHistory?.at(-1)?.id==='activity:'+last&&<div className="v12Feedback" role="status">
   ✓ {last} · 활동이 적용되었습니다
  </div>}

  {items.map(activity=>{
   const grant=projectGrantV1(game,activity);
   const reception=policyReception(game,activity);
   const alreadyCampaigned=activity.type==='campaign'&&game.campaignActivityNames?.includes(activity.name);
   return (
   <button
    key={activity.name}
    className={last===activity.name?'v12Clicked':''}
    disabled={
     last===activity.name||alreadyCampaigned||!!game.event||!!game.outcome||!!game.result||
     (activity.type==='campaign'&&(game.campaignActions||0)>=3)||
     game.localActionMonthsV15?.[activity.name]===`${game.date.year}-${game.date.month}`||
     (activity.personalCost?
      game.stats.privateMoney:game.stats.정치자금)<
      (grant.cost||0)
    }
    onClick={()=>click(activity)}
   >
    <div className="activityTitle">
     <b>{activity.name}</b>
     <span>
      {alreadyCampaigned?'진행 완료':game.localActionMonthsV15?.[activity.name]===`${game.date.year}-${game.date.month}`?'이번 달 완료':last===activity.name&&game.decisionHistory?.at(-1)?.id==='activity:'+last?'✓ 완료':'실행하기'}
     </span>
    </div>
    <p>{activity.description}</p>
    <small className="activityEffectLine">
     {activity.cost?`${activity.personalCost?'개인 재산':'정치자금'} ${formatMoney(grant.cost)} 지출`:activity.income?`정치자금 +${fmt(activity.income)}만 원 수입`:'비용 없음'}
     {activity.delta&&Object.entries(activity.delta).length>0?` · 효과: ${Object.entries(activity.delta).map(([key,value])=>`${statLabels[key]||key} ${value>0?'+':''}${value}`).join(' · ')}`:''}
     {reception?.reaction ? ` · 지지층 반응 ${signed(reception.reaction)}` : ''}
     {reception?.friction ? ' · 조율 난항으로 행정·개발 효과 일부 감소' : ''}
     {grant.discount>0?` · 정부 지원 ${formatMoney(grant.discount)}`:''}

    </small>
   </button>
   );
  })}
 </div>;
}

function isImportantHistoryV12(h){return !!(h.important||h.text?.startsWith('[중대뉴스]')||(h.text?.startsWith('[선거]')&&/출마|사퇴|당선|낙선/.test(h.text)));}
function HistorySearchV12({query,setQuery,importantOnly,setImportantOnly}){
 return <div className="v12HistorySearch">
  <label>기록 검색<input type="search" value={query} placeholder="사건명, 인재, 선거, 날짜 검색" onChange={e=>setQuery(e.target.value)}/></label>
  <label className="v12ImportantToggle"><input type="checkbox" checked={importantOnly} onChange={e=>setImportantOnly(e.target.checked)}/> 🚨 중요 기록만 (빨간색)</label>
 </div>;
}
const filterHistoryV12=(list,query,important)=>list.filter(h=>(!important||isImportantHistoryV12(h))&&(!query||`${h.date} ${h.text}`.toLowerCase().includes(query.trim().toLowerCase())));
function HistoryItem({h}){
 const compact=compactHistoryChoice(h.text);
 const className='historyItem'+(isImportantHistoryV12(h)?' majorNews':'');
 if(h.voice){
  const {kind,speaker,tone,topic,quote}=h.voice;
  return <div className={className+' historyVoice historyVoice-'+kind}>
   <time>{h.date}</time>
   <div className="historyVoiceMeta"><strong>{kind==='family'?'가족 소식':'여론 · '+tone}</strong><span>{speaker}</span></div>
   {topic&&<span className="historyVoiceTopic">{topic}</span>}
   <span className="historyVoiceQuote">“{quote}”</span>
  </div>;
 }
 const speech=/^\[당선 소감\] (.*?) — (.*)$/.exec(h.text||'');
 if(speech)return <div className={className}><time>{h.date}</time>
  <details className="historyChoiceDetails"><summary><strong>{speech[1]}</strong><span>당선 소감</span></summary>
   <p>{speech[2]}</p>
  </details>
 </div>;
 if(!compact)return <div className={className}><time>{h.date}</time><span>{h.text}</span></div>;
 return <div className={className}>
  <time>{h.date}</time>
  <details className="historyChoiceDetails">
   <summary><strong>{compact.title}</strong><span>{compact.choice}{compact.effects&&' · '+compact.effects}</span></summary>
   <p>{h.text}</p>
  </details>
 </div>;
}
export default App;
// [DOUBLE_TAP_CHOICE_V35] 선택지 2번 클릭 확정 보조 함수
export function handleDoubleTapChoiceV35(choiceIdx, armedIdx, setArmedIdx, onConfirm) {
  if (armedIdx === choiceIdx) {
    setArmedIdx(null);
    if (typeof onConfirm === "function") onConfirm(choiceIdx);
    return true;
  }
  setArmedIdx(choiceIdx);
  return false;
}

const hallPortraits=import.meta.glob('./assets/hall-*.webp',{eager:true,import:'default'});

function HallCoverTitle({title}){
 const phrase=title.match(/^(위기 속에서|성과와 논란을|공약을 제도로|살림을 바로잡은|마을에 뿌리내린) (.+)$/);
 return <h2 className="hallCoverTitle">
  {phrase?<><span>{phrase[1]}</span>{' '}<span>{phrase[2]}</span></>:title}
 </h2>;
}

function useScrollReveal(containerRef,revision){
 useEffect(()=>{
  const container=containerRef.current;
  if(!container||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    entry.target.classList.remove('hallBoardEntryPending');
    entry.target.classList.add('hallBoardEntryRevealed');
    observer.unobserve(entry.target);
   }
  },{threshold:0.01});
  const items=container.querySelectorAll('[data-reveal]:not(.hallBoardEntryRevealed)');
  for(const item of items){
   if(item.getBoundingClientRect().top>=window.innerHeight){
    item.classList.add('hallBoardEntryPending');
    observer.observe(item);
   }
  }
  return ()=>{
   observer.disconnect();
   for(const item of items)item.classList.remove('hallBoardEntryPending');
  };
 },[containerRef,revision]);
}

const titleQuestions=[
 ['어떻게 대통령이 되나요?','30세에 이장으로 시작합니다. 군수, 도지사, 서울시장 선거를 거쳐 대통령 선거에 도전할 수 있습니다. 대통령에 출마하려면 만 40세 이상이어야 합니다.'],
 ['시간은 어떻게 흐르나요?','플레이 중 시간이 자동으로 흐르고, 상단 일시정지 버튼으로 멈출 수 있습니다. 보통 일주일마다 사건이 발생하며, 선택지를 고르는 동안 시간은 멈춥니다.'],
 ['선거에서 떨어지면 게임이 끝나나요?','낙선 후에도 정치 활동을 이어가며 다시 출마할 수 있습니다. 선거관리에서 예상 지지율을 확인하고 다음 선거를 준비하세요.'],
 ['임기를 건너뛰면 어떻게 되나요?','남은 임기가 지나고 나이도 그만큼 올라갑니다. 대통령 재임 평가는 실제 국정 활동과 사건 대응을 반영하므로, 임기를 많이 건너뛰면 평가에 불리할 수 있습니다.'],
 ['게임은 언제 끝나나요?','대통령은 4년 임기를 마치면, 그 외에는 만 80세에 은퇴하면 명예의 전당에서 회고록, 주요 선택, 당선 소감과 히든 시너지를 볼 수 있습니다.'],
 ['누가 대통령 기록관에 글을 올릴 수 있나요?','대통령에 당선된 뒤 엔딩을 보면 명예의 전당에서 올리기 버튼이 열립니다. 모든 엔딩은 명예의 전당 아래 공유하기로 공유할 수 있습니다.'],
 ['저장한 게임과 기록은 어디에 있나요?','플레이와 대통령 기록관 게시글은 현재 브라우저에 저장됩니다. 새 게임을 시작하면 진행 중인 플레이가 교체되며, 직접 올린 게시글은 기록관에 남습니다.']
];

function HomeButton({onHome}){
 return <button type="button" className="miniBtn homeBtn" onClick={onHome} aria-label="홈으로 이동" title="타이틀로 돌아가기">
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <path d="M2.8 9.5 12 3.2l9.2 6.3H2.8ZM5.5 12v6m4.3-6v6m4.4-6v6m4.3-6v6M3 21h18"/>
  </svg>
 </button>;
}

function TitleQna({onHome}){
 const ref=useRef(null);
 useScrollReveal(ref);
 return <main className="hallPage">
  <header className="hallHero"><small>이장에서 대통령까지</small><h1>Q&amp;A</h1></header>
  <section className="titleQna" ref={ref} aria-label="자주 묻는 질문">
  {titleQuestions.map(([question,answer])=><details className="titleQnaItem" data-reveal key={question}>
   <summary>{question}</summary><p>{answer}</p>
  </details>)}
  </section>
  <button className="hallArchiveReturn" onClick={onHome}>← 타이틀로 돌아가기</button>
 <HallArchiveAd/>
 </main>;
}

function HallPage({game,currentEnding,onHome,onNew,onBoard}){
 const [board,setBoard]=useState([]);
 const [message,setMessage]=useState('');
 const [copyText,setCopyText]=useState('');
 const [archiveName,setArchiveName]=useState('');
 const [archiveTitle,setArchiveTitle]=useState('');
 const [archiveComment,setArchiveComment]=useState('');
 const [password,setPassword]=useState('');
 const [dialogError,setDialogError]=useState('');
 const pending=useRef(false);
 const [busy,setBusy]=useState(false);
 const [query,setQuery]=useState('');
 const [onlyMine,setOnlyMine]=useState(false);
 const [selectedId,setSelectedId]=useState(null);
 const [sortOrder,setSortOrder]=useState('recent');
 const [deleteTarget,setDeleteTarget]=useState(null);
 const entriesRef=useRef(null);
 useLayoutEffect(()=>{
  window.scrollTo({top:0,left:0,behavior:'instant'});
 },[selectedId]);
 useScrollReveal(entriesRef,JSON.stringify([board.map(record=>record.id),query,onlyMine,selectedId,sortOrder]));
 const [archiveOpen,setArchiveOpen]=useState(false);
 const [confirmNew,setConfirmNew]=useState(false);
 useEffect(()=>{
  try{
   const published=readHallBoard().filter(isPublishedHallRecord);
   const ending=currentEnding?createHallRecord(currentEnding):null;
   const earlier=published.find(record=>record.id===ending?.id&&!record.snapshotVersion);
   if(earlier){
    const enriched={...earlier,...ending};
    try{setBoard(postHallRecord(enriched).filter(isPublishedHallRecord));}
    catch{setBoard(published.map(record=>record.id===earlier.id?enriched:record));}
   }else setBoard(published);
  }catch{setMessage('기록관 자료를 읽을 수 없습니다.');}
 },[currentEnding]);
 const selected=board.find(record=>record.id===selectedId);
 const retrospective=game?createHallRecord(game):selected;
 const {name,memoir,id,endLabel}=retrospective||{};
 const posted=board.some(entry=>entry.id===id);
 const searchTerm=query.trim().normalize('NFC').toLocaleLowerCase('ko');
 const visibleRecords=board.filter(record=>
  [record.archiveTitle,record.name,record.author,record.highest,record.memoir,record.archiveComment]
   .some(value=>String(value??'').normalize('NFC').toLocaleLowerCase('ko').includes(searchTerm))
 );
 if(sortOrder==='likes')visibleRecords.sort((a,b)=>Number(Boolean(b.liked))-Number(Boolean(a.liked)));
 if(sortOrder==='views')visibleRecords.sort((a,b)=>(b.views??0)-(a.views??0));
 const post=async event=>{
  event.preventDefault();
  const author=archiveName.trim();
  const title=archiveTitle.trim();
  if(pending.current||!author||!title||!game?.ended||!canPublishHallRecord(retrospective)||posted)return;
  pending.current=true;
  setBusy(true);
  setDialogError('');
  try{
   const deletionCredential=await createHallDeletionCredential(password);
   setBoard(postHallRecord({...retrospective,author,archiveTitle:title,archiveComment:archiveComment.trim(),deletionCredential}).filter(isPublishedHallRecord));
   setPassword('');
   setArchiveOpen(false);
   setMessage('이 기기의 대통령 기록관에 기록을 저장했습니다.');
  }catch{setDialogError('기록을 저장하지 못했습니다. 비밀번호와 브라우저 저장 공간을 확인하세요.');}
  finally{pending.current=false;setBusy(false);}
 };
 const removePost=async event=>{
  event.preventDefault();
  if(pending.current||!deleteTarget)return;
  pending.current=true;
  setBusy(true);
  setDialogError('');
  try{
   if(!deleteTarget.deletionCredential){
    const records=await setLegacyHallDeletionPassword(deleteTarget.id,password);
    setBoard(records.filter(isPublishedHallRecord));
    setDeleteTarget(records.find(record=>record.id===deleteTarget.id)||null);
    setPassword('');
    return;
   }
   const records=await deleteHallRecord(deleteTarget.id,password);
   if(records.some(record=>record.id===deleteTarget.id&&isPublishedHallRecord(record)))throw new Error('게시글이 변경되었습니다. 다시 열어 주세요.');
   setBoard(records.filter(isPublishedHallRecord));
   setDeleteTarget(null);
   setPassword('');
   setMessage('게시글을 삭제했습니다.');
  }catch(error){setDialogError(error.message||'게시글을 삭제하지 못했습니다.');}
  finally{pending.current=false;setBusy(false);}
 };
 const openRecord=record=>{
  setSelectedId(record?.id??null);
  if(!record)return;
  try{setBoard(countHallRecordView(record.id).filter(isPublishedHallRecord));}
  catch{setMessage('조회수를 저장하지 못했습니다.');}
 };
 const toggleLike=record=>{
  try{setBoard(toggleHallRecordLike(record.id).filter(isPublishedHallRecord));}
  catch{setMessage('좋아요를 저장하지 못했습니다.');}
 };
 const likeButton=record=><button type="button" className="hallArchiveFilter" aria-pressed={Boolean(record.liked)} onClick={()=>toggleLike(record)}>
   {record.liked?'♥':'♡'} 좋아요 {record.liked?1:0}
  </button>;
 const engagement=record=><div className="hallEngagement">{likeButton(record)}<span>조회수 {record.views??0}</span></div>;
 const share=async()=>{
  const text=name+' · '+endLabel+'\n\n'+memoir;
  try{
   if(navigator.share)await navigator.share({title:'이장에서 대통령까지 · 명예의 전당',text});
   else if(navigator.clipboard){await navigator.clipboard.writeText(text);setMessage('공유할 기록을 복사했습니다.');}
   else setCopyText(text);
  }catch(error){if(error.name!=='AbortError')setCopyText(text);}
 };
 return <main className="hallPage">
  <header className="hallHero">
   <small>이장에서 대통령까지</small>
   <h1>{game?'명예의 전당':'대통령 기록관'}</h1>
   {retrospective&&<>
    {retrospective.portrait&&<CharacterScene scene="hall" player={retrospective.portrait}><Character {...retrospective.portrait}/></CharacterScene>}
    <HallCoverTitle title={selected?.archiveTitle||retrospective.title||name}/>
    <p>{name} · 최종 직책 {retrospective.role||retrospective.highest} · 은퇴 {retrospective.age}세</p>
    {selected&&<p>글쓴이 · {selected.author}</p>}
    {selected?.archiveComment&&<p className="hallPostComment">{selected.archiveComment}</p>}
   </>}
  </header>
  {selected&&<button type="button" className="hallArchiveReturn" onClick={()=>openRecord(null)}>← 대통령 기록관 목록</button>}
  {selected&&engagement(selected)}
  {retrospective&&<HallRecordDetails key={id} retrospective={retrospective}/>}
  {game&&<>
   <div className="hallActions hallEndingActions">
    {game.ended&&canPublishHallRecord(retrospective)&&<button className="goldButton" disabled={posted} onClick={()=>{setArchiveName(name||'');setArchiveTitle('');setArchiveComment('');setPassword('');setDialogError('');setArchiveOpen(true);setMessage('');}}>{posted?'기록관 게시 완료':'대통령 기록관에 올리기'}</button>}
    <button className="goldButton" onClick={share}>공유하기</button>
    <button className="goldButton" onClick={()=>setConfirmNew(true)}>새로 시작하기</button>
    <button className="goldButton" onClick={onBoard}>대통령 기록관 보기</button>
   </div>
   {archiveOpen&&<div className="overlay"><form className="modal hallArchiveForm" role="dialog" aria-modal="true" aria-labelledby="hall-post-heading" onSubmit={post}>
    <h2 id="hall-post-heading">대통령 기록관에 올리기</h2>
    <label>게시글 제목<input required maxLength={60} value={archiveTitle} onChange={event=>setArchiveTitle(event.target.value)}/></label>
    <label>표시 이름<input required maxLength={24} value={archiveName} onChange={event=>setArchiveName(event.target.value)} /></label>
    <label>한 줄 코멘트 <small>선택 · 최대 120자</small><input maxLength={120} value={archiveComment} onChange={event=>setArchiveComment(event.target.value)}/></label>
    <label>삭제 비밀번호 <small>게시글을 삭제할 때 사용합니다.</small><input type="password" autoComplete="new-password" required minLength={4} maxLength={64} placeholder="4자 이상" value={password} onChange={event=>setPassword(event.target.value)}/></label>
    {dialogError&&<p role="alert">{dialogError}</p>}
    <div className="hallActions"><button className="goldButton" disabled={busy||!archiveName.trim()||!archiveTitle.trim()||password.trim().length<4}>기록 저장</button>
    <button type="button" className="hallArchiveFilter" disabled={busy} onClick={()=>{setArchiveOpen(false);setPassword('');}}>취소</button></div>
   </form></div>}
   {confirmNew&&<section className="hallCard"><p>새 캐릭터를 만들면 현재 플레이 저장을 교체합니다. 기록관에 저장한 기록은 남습니다.</p><button className="goldButton" onClick={onNew}>새 캐릭터 만들기</button> <button onClick={()=>setConfirmNew(false)}>취소</button></section>}
   {copyText&&<label className="hallCard">공유용 텍스트<textarea readOnly value={copyText} onFocus={e=>e.target.select()}/></label>}
  </>}
  {!game&&!selected&&<section className="hallCard">
   <div className="hallBoardToolbar" id="hall-board-list">
    <h2>{onlyMine?'내가 올린 글':'완주 기록'}</h2>
    <label className="hallArchiveSort">정렬
     <select value={sortOrder} onChange={event=>setSortOrder(event.target.value)}>
      <option value="recent">최신순</option><option value="likes">좋아요순</option><option value="views">조회수순</option>
     </select>
    </label>
   </div>
   <div ref={entriesRef}>
   {visibleRecords.length?visibleRecords.map(record=><article className="hallBoardEntry hallArchiveRow" data-reveal key={record.id}>
    <div className="hallArchiveCover">
     {record.portrait&&<CharacterScene scene="hall" player={record.portrait}><Character {...record.portrait}/></CharacterScene>}
     <div className="hallArchivePost">
     <h3><button type="button" className="hallArchiveTitle" onClick={()=>openRecord(record)}>{record.archiveTitle}</button></h3>
     <p>글쓴이 · {record.author}</p>
     {record.archiveComment&&<p className="hallPostComment">{record.archiveComment}</p>}
     <span className="hallViewCount">조회수 {record.views??0}</span>
     </div>
    </div>
    <div className="hallRowActions"><button type="button" className="hallArchiveFilter" onClick={()=>{setPassword('');setDialogError('');setDeleteTarget(record);}}
     aria-label={record.archiveTitle+' 삭제'}>삭제</button>{likeButton(record)}</div>
   </article>):<p role="status">{searchTerm?'검색 결과가 없습니다.':onlyMine?'아직 직접 올린 글이 없습니다.':'아직 이 기기에 저장한 기록이 없습니다.'}</p>}
   </div>
   <div className="hallArchiveSearch" role="search">
    <label htmlFor="hall-record-search">기록 검색</label>
    <input id="hall-record-search" type="search" value={query} placeholder="제목, 이름, 직책, 코멘트 검색" onChange={event=>setQuery(event.target.value)}/>
    <span role="status">{visibleRecords.length}건</span>
   </div>
  </section>}
  {deleteTarget&&<div className="overlay"><form className="modal hallArchiveForm" role="dialog" aria-modal="true" aria-labelledby="hall-delete-heading" onSubmit={removePost}>
   <h3 id="hall-delete-heading">{deleteTarget.deletionCredential?'게시글 삭제':'삭제 비밀번호 설정'}</h3>
   <p>{deleteTarget.archiveTitle}</p>
   <label>삭제 비밀번호
    {!deleteTarget.deletionCredential&&<small>기존 게시글에 사용할 비밀번호를 먼저 설정하세요.</small>}
    <input key={Boolean(deleteTarget.deletionCredential)} type="password" autoComplete={deleteTarget.deletionCredential?'off':'new-password'} required minLength={4} maxLength={64} value={password} onChange={event=>setPassword(event.target.value)}/>
   </label>
   {dialogError&&<p role="alert">{dialogError}</p>}
   <div className="hallActions"><button type="button" className="hallArchiveFilter" disabled={busy} onClick={()=>{setDeleteTarget(null);setPassword('');}}>취소</button>
    <button type="submit" className="goldButton" disabled={busy||password.trim().length<4}>{deleteTarget.deletionCredential?'삭제':'비밀번호 설정'}</button></div>
  </form></div>}
  {message&&<p role="status">{message}</p>}
  <div className="hallArchiveFooter">
   <button className="hallArchiveReturn" onClick={onHome}><span aria-hidden="true">←</span> 타이틀로 돌아가기</button>
   {!game&&!selected&&<button type="button" className="hallArchiveFilter" aria-pressed={onlyMine} onClick={()=>{
    setOnlyMine(!onlyMine);
    setQuery('');
    document.getElementById('hall-board-list')?.scrollIntoView({block:'start'});
   }}>내가 올린 글</button>}
  </div>
  <HallArchiveAd/>
 </main>;
}

function HallRecordDetails({retrospective}){
 const [portraitError,setPortraitError]=useState(false);
 const {memoir,synergy:secret}=retrospective;
 const portrait=secret?.id==='founding_president'?foundingPresidentPortrait:secret?hallPortraits[`./assets/hall-${secret.id}.webp`]:null;
 return <>
   <section className="hallCard hallMemoir"><h2>회고록과 재임 평가</h2><p>{memoir}</p>
    {retrospective.evaluation&&<><h3>{retrospective.evaluation.label}</h3><p>{retrospective.evaluation.description?.replace(/\s*임기 중 \d+일을 건너뛰어 높은 평가를 받기 어렵습니다\./g,'')}</p></>}
    {retrospective.titles?.length>1&&<div className="hallEarnedTitles"><h3>다른 획득 칭호</h3><ul>{retrospective.titles.slice(1).map(title=><li key={title}>{title}</li>)}</ul></div>}
   </section>
   <section className="hallCard"><h2>내 인생을 바꾼 세 장면</h2>
    {retrospective.scenes?.length?<ol className="hallScenes">{retrospective.scenes.map(scene=><li key={scene.heading}>
     <small>{scene.heading}{scene.date&&' · '+scene.date}</small>
     <h3>{scene.title}</h3><p>선택 · {scene.choice}</p><p className="hallSceneResult">결과 · {scene.result}</p>
    </li>)}</ol>:<p>남아 있는 주요 선택 기록이 없습니다.</p>}
   </section>
   <section className="hallCard"><h2>그날의 약속</h2>
    {retrospective.speeches?.length?<VictorySpeechArchive speeches={retrospective.speeches}/>:<p>남아 있는 당선 소감이 없습니다.</p>}
   </section>
   <section className="hallCard"><h2>세상이 기억한 나</h2>
    {retrospective.voices?.length?retrospective.voices.map(entry=><HistoryItem key={entry.voice.quote} h={entry}/>):<p>남아 있는 주민·가족의 말이 없습니다.</p>}
   </section>
   <section className="hallCard hallHidden"><h2>히든 시너지</h2>
    {secret?<div className="hallTraitReveal">
     <figure className="hallMotif">
      {portrait&&!portraitError?<img src={portrait} alt={secret.motif} loading="lazy" onError={()=>setPortraitError(true)}/>:<span>초상 없음</span>}
     </figure>
     <h3>{secret.name}</h3><p className="hallMotifName">{secret.motif}</p>
     <p className="hallMotifContext">{secret.id==='founding_president'?
      <>독립운동 경력과 건국 초기 국가 운영의<br/>복합적 역사상을 참고했습니다.</>:
      secret.context||secret.description}</p>
     <dl>
      <div><dt>획득 조건</dt><dd>{secret.background.join(' · ')}
       <br/>{secret.ideologies.join(' · ')}</dd></div>
      <div><dt>게임 시작 시 적용 효과</dt><dd className="hallEffects">
       {Object.entries(secret.effects||{}).map(([key,value])=><span key={key}>{statLabels[key]||key} <b>{value>0?'+':''}{value}{['정치자금','privateMoney'].includes(key)?'만 원':''}</b></span>)}
      </dd></div>
     </dl>
    </div>:<p>{retrospective.snapshotVersion?'이번 정치 인생에서 발견한 조합형 히든 시너지가 없습니다.':'이전 게시글에는 히든 시너지 정보가 저장되지 않았습니다.'}</p>}
    {retrospective.recognition&&<p>{retrospective.recognition} · 국정 과제 완수</p>}
   </section>
 </>;
}

function HallArchiveAd(){
 const client=import.meta.env.VITE_ADSENSE_CLIENT?.trim();
 const slot=import.meta.env.VITE_ADSENSE_HALL_SLOT?.trim();
 const configured=/^ca-pub-\d+$/.test(client)&&/^\d+$/.test(slot);
 const adRef=useRef(null);
 useEffect(()=>{
  if(!configured||!adRef.current||adRef.current.dataset.requested)return;
  const scriptUrl='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
  if(!document.querySelector('script[src^="'+scriptUrl+'"]')){
   const script=document.createElement('script');
   script.async=true;
   script.crossOrigin='anonymous';
   script.src=scriptUrl+'?client='+encodeURIComponent(client);
   document.head.append(script);
  }
  try{
   (window.adsbygoogle??=[]).push({});
   adRef.current.dataset.requested='true';
  }catch{/* The archive remains usable if the ad fails. */}
 },[client,configured]);
 return (
  <aside className="hallArchiveAd" data-hall-ad-area="visible" aria-label="광고"
   style={{minHeight:96,padding:'12px 16px',border:'1px solid #786342',
    borderRadius:12,background:'#111a2b',color:'#f0cc8b',textAlign:'center'}}>
   <small>광고</small>
   {configured && <ins className="adsbygoogle" ref={adRef} style={{display:'block'}}
    data-ad-client={client} data-ad-slot={slot} data-ad-format="auto"
    data-full-width-responsive="true"/>}
  </aside>
 );
}


function AdviserFace({person}){
 if(!person) return <span aria-hidden="true">👤</span>;
 const female=adviserIsFemale(person);
 const url=adviserPortrait(person);
 if(url) return <img src={url} loading="lazy" alt="" style={{display:'block',width:'100%',height:'100%',objectFit:'cover',borderRadius:'inherit'}}/>;
 return <span aria-hidden="true" style={{
  display:'block',width:'100%',height:'100%',aspectRatio:'1',borderRadius:'inherit',
  backgroundImage:'url('+import.meta.env.BASE_URL+'adviser-portraits.webp)',
  backgroundSize:'200% 200%',backgroundRepeat:'no-repeat',
  backgroundPosition:(Number(person.age)>=55?'100%':'0%')+' '+(female?'0%':'100%')
 }}/>;
}

function AdviserProfile({person,recommended=false}){
 const female=adviserIsFemale(person);
 const effect=adviserMonthlyEffect(person);
 const specialty=TALENT_FAMILIES.find(f=>f.id===talentFamilyV11(person));
 return <section className="adviserProfile">
  <div className="adviserHero">
   <div className="adviserPortrait" role="img" aria-label={person.name+'의 가상 초상'}><AdviserFace person={person}/></div>
   <div className="adviserIdentity">
    <h3>{person.name}</h3>
    <p>{female?'여성':'남성'} · {person.age}세</p>
    <TalentBadge person={person}/>
   </div>
  </div>
  <dl className="adviserDetails">
   <div><dt>직업 또는 경력</dt><dd>{adviserCareerLabel(person)}</dd></div>
   <div><dt>{recommended?'추천 직책':'직책'}</dt><dd>{recommended?person.role:person.assignedRole==='waiting'?'대기명단':person.assignedRole||person.role||'대기명단'}</dd></div>
   <div><dt>성향</dt><dd>{person.trait||'기록 없음'}</dd></div>
   <div><dt>전문 분야</dt><dd>{specialty?.name||'일반 실무'}</dd></div>
  </dl>
  <div className="adviserMetrics">
   {[['능력',person.skill],['충성도',person.loyalty]].map(([label,raw])=>{
    const value=Math.max(0,Math.min(100,Number(raw)||0));
    return <div key={label}><div className="adviserMetricLabel"><span>{label}</span><strong>{value}<small>/100</small></strong></div>
     <meter min="0" max="100" value={value} aria-label={label}/></div>;
   })}
  </div>
  {effect&&<p className="adviserSkill"><span>월간 효과 · 조직도 배치 시</span>{effect.statLabel} +{effect.amount}</p>}
  <p className="adviserSkill"><span>보유 스킬</span> {talentSkillV11(person)}</p>
 </section>;
}

function NationalGovernmentPanel({game}){
 const government=nationalGovernmentV1(game);
 if(!government)return null;
 const {years,days}=government.remaining;
 const remaining=[years?years+'년':null,days?days+'일':null].filter(Boolean).join(' ');
 return <section className="infoPanel" aria-label="중앙정부">
  <h3>중앙정부 · {government.party}</h3>
  <p>대통령 {government.president} · 지원 우선 분야 {government.policy}</p>
  <small>다음 대선까지 {remaining} 남음 · 해당 지역 사업 비용 25% 지원</small>
 </section>;
}

function signed(value){
 return value>0?'+'+value:String(value);
}

function campaignFactors(game){
 const status=electionDramaStatus(game);
 const factors=[['토론',status.debate],['공약 검증',status.pledge],['막판 보도',status.press]];
 return factors.map(([label,value])=>label+' '+(value==null?'예정':signed(value)+'%p')).join(' · ');
}

function RecoveryPlan({game,change}){
 const selected=recoveryPlans.find(plan=>plan.id===game.recoveryPlan?.id);
 return <section className="infoPanel careerPlan">
  <h3>재도전 전략</h3>
  {selected&&<p>{selected.name} · {game.recoveryPlan.done?'완료':'집중 활동: '+selected.activity} · {selected.benefit}</p>}
  {!game.recoveryPlan?.done&&<div className="careerPlanOptions">
   {recoveryPlans.map(plan=><button type="button" key={plan.id} aria-pressed={selected?.id===plan.id}
    disabled={!v07Ready(game)||!!game.recruitFeedbackV14}
    onClick={()=>change(g=>chooseRecoveryPlan(g,plan.id))}>{plan.name}</button>)}
  </div>}
 </section>;
}

function PresidentialAgenda({game,change}){
 const agenda=presidencyLegacy(game);
 const selected=presidentialAgendas.find(item=>item.id===game.presidentialAgenda?.id);
 return <section className="infoPanel careerPlan">
  <h3>핵심 국정 과제</h3>
  {agenda?<><strong>{agenda.name}</strong>
   <p>주요 사업 {agenda.projects}/2 · 위기 대응 {agenda.crises}/{selected.crises.length} · 법안 {agenda.passed?'통과':'심의 대기'}</p>
   <p><strong>활동 → 지역관리</strong>에서 아래 사업을 각각 한 번씩 실행하세요.</p>
   <ul>
    {selected.activities.map(index=>STAGE_ACTIVITIES_V30.president[index].name).map(name=>
     <li key={name}>{name} · {agenda.projectNames.includes(name)?'완료':'미완료'}</li>)}
   </ul>
   <p>임기 중 아래 주요 사건이 뜨면 <strong>국정 과제 위기 대응</strong> 표시가 붙은 선택지를 골라 확정하세요.</p>
   <ul>
    {selected.crises.map(id=><li key={id}>{getCurrentEvent({...game,event:id})?.title||id} · {agenda.crisisIds.includes(id)?'대응 완료':'미완료'}</li>)}
   </ul>
  </>:<div className="careerPlanOptions">
   {presidentialAgendas.map(item=><button type="button" key={item.id} disabled={!v07Ready(game)||!!game.recruitFeedbackV14}
    onClick={()=>change(g=>choosePresidentialAgenda(g,item.id))}>{item.name}</button>)}
  </div>}
 </section>;
}

function EventDialog({event,game,choices,order,selected,select,confirm}){
 const family=event.stage==='family'||event.id.startsWith('family_');
 const {personal}=eventChoiceCost(game,event,{});
 const category=family?'가족·인연':game.phase==='gap'?'낙선 후 사건':'주요 사건';
 const account=personal?'개인 재산':'정치자금';
 const available=personal?game.stats.privateMoney:game.stats.정치자금;
 const {summary,details}=eventIntroduction(event);
 const indexes=order.length===choices.length?order:choices.map((_,index)=>index);
 return <div className="overlay eventOverlay">
  <section className={`eventModal compactEvent${family||game.phase==='gap'?'':' priorityEvent'}`} role="dialog" aria-modal="true" aria-label={event.title}>
   <div className="eventFlag">{category} · 시간 정지</div>
   <h2>{event.title}</h2>
   <p className="eventBody">{summary}</p>
   {details&&<details className="eventBackground"><summary>상황 자세히</summary><p>{details}</p></details>}
   <div className="eventChoices">
    {indexes.map((index,position)=>{
     const choice=choices[index];
     const label=eventChoiceLabel(event,choice,index);
     const {cost}=eventChoiceCost(game,event,choice);
     const hint=choiceHint(choice,event.id,index).split(' · ').filter(item=>item!=='자금 지출').slice(0,3).join(' · ');
     return <button type="button" key={`${event.id}-${index}`} disabled={available<cost}
      aria-pressed={selected===index}
      onClick={()=>handleDoubleTapChoiceV35(index,selected,select,confirm)}>
      <span className="choiceNumber" aria-hidden="true">{String(position+1).padStart(2,'0')}</span>
      <span className="choiceText">{selected===index?<strong>{label}</strong>:label}
       <small>{isAgendaCrisisResponse(game,event.id,choice)?'국정 과제 위기 대응 · ':''}{hint}{cost>0&&<span className="choiceCost">{account} {formatMoney(cost)}</span>}</small>
      </span><span aria-hidden="true">›</span>
     </button>;
    })}
   </div>
   <div className="eventChoiceNote">
    <p>선택을 완료하기 전까지 게임 날짜가 진행되지 않습니다.</p>
    <p>이 사건에서 내린 선택과 그 결과는 마지막 명예의 전당에 반영됩니다.</p>
   </div>
  </section>
 </div>;
}

function VictorySpeechArchive({speeches=[]}){
 return speeches.map(speech=><details className="victorySpeech victorySpeechArchive" key={speech.id}>
  <summary>{speech.role} 당선 · {dateLabel(speech.date)} · {speech.pledgeName}</summary>
  <blockquote>{speech.opening} {speech.promise}</blockquote>
  {speech.assessment&&<p>약속 {speech.assessment.status}{speech.assessment.lastEvidence&&' · '+speech.assessment.lastEvidence}</p>}
 </details>);
}

function CorruptionRiskMeter({game}){
 const risk=corruptionRiskV15(game);
 return <div className="riskMeterPanel">
  <div className="riskMeterHead"><strong>누적 부정부패 위험도</strong><b>{risk} · 상한 없음</b></div>
  <div className="riskMeter"><span style={{width:`${Math.min(100,risk)}%`}}/></div>
  <small>위험도가 높을수록 부정행위가 발각될 가능성이 커집니다.</small>
 </div>;
}
