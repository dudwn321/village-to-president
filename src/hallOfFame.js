import { pledgeAssessment } from './victorySpeech.js';
import {STAGE_ACTIVITIES_V30,presidencyLegacy,dateLabel,ageOf} from './game.js';

const BOARD_KEY='village-president-hall-board-v1';

export function readHallBoard(){
 const raw=localStorage.getItem(BOARD_KEY);
 if(!raw)return [];
 const records=JSON.parse(raw);
 if(!Array.isArray(records))throw new Error('게시판 기록 형식 오류');
 return records;
}

export function canPublishHallRecord(record){
 return record?.highest==='대통령';
}

export function isPublishedHallRecord(record){
 return canPublishHallRecord(record)&&Boolean(record.archiveTitle?.trim()&&record.author?.trim());
}

function writeHallBoard(records){
 localStorage.setItem(BOARD_KEY,JSON.stringify(records));
 return records;
}

export function postHallRecord(record){
 if(!isPublishedHallRecord(record))throw new Error('대통령 엔딩 기록만 게시할 수 있습니다.');
 const records=readHallBoard();
 return writeHallBoard([record,...records.filter(item=>item.id!==record.id)]);
}

const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');

async function hashDeletionPassword(password,salt){
 const encoder=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({
  name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:encoder.encode(salt)
 },key,256);
 return hex(new Uint8Array(bits));
}

export async function createHallDeletionCredential(password){
 if(password.trim().length<4||password.length>64)throw new Error('삭제 비밀번호는 4~64자로 입력하세요.');
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
 return {salt,hash:await hashDeletionPassword(password,salt)};
}

export async function deleteHallRecord(id,password){
 const target=readHallBoard().find(record=>record.id===id&&isPublishedHallRecord(record));
 if(!target)return readHallBoard();
 const credential=target.deletionCredential;
 if(!credential)throw new Error('먼저 삭제 비밀번호를 설정하세요.');
 if(await hashDeletionPassword(password,credential.salt)!==credential.hash){
  throw new Error('삭제 비밀번호가 일치하지 않습니다.');
 }
 const records=readHallBoard();
 return writeHallBoard(records.filter(record=>
  record.id!==id||!isPublishedHallRecord(record)||
  record.deletionCredential?.hash!==credential?.hash||
  record.deletionCredential?.salt!==credential?.salt
 ));
}

function updatePublishedRecord(id,update){
 const records=readHallBoard();
 return writeHallBoard(records.map(record=>
  record.id===id&&isPublishedHallRecord(record)?update(record):record
 ));
}

export async function setLegacyHallDeletionPassword(id,password){
 const credential=await createHallDeletionCredential(password);
 return updatePublishedRecord(id,record=>record.deletionCredential?record:{...record,deletionCredential:credential});
}

export function countHallRecordView(id){
 return updatePublishedRecord(id,record=>({...record,views:(record.views??0)+1}));
}

export function toggleHallRecordLike(id){
 return updatePublishedRecord(id,record=>({...record,liked:!record.liked}));
}

const politicalApproaches={
 fact_check:'결정을 서두르기보다 자료와 현장을 먼저 확인하곤 했다',
 transparency:'결정의 근거와 책임을 주민 앞에 공개하려 했다',
 listening:'민원과 공개 토론에서 주민 목소리를 먼저 들으려 했다',
 negotiation:'대립하는 쪽을 한자리에 불러 합의점을 찾곤 했다',
 coalition:'혼자 밀어붙이기보다 지역 단체와 동료의 힘을 모았다',
 urgency:'문제가 커지기 전에 먼저 움직이는 편이었다',
 harm_reduction:'재난과 분쟁에서 피해를 줄이는 데 힘을 쏟았다',
 equity:'지원이 절실한 곳부터 살피는 데 무게를 뒀다',
 pilot:'작은 규모로 시험한 뒤 무엇을 확대할지 가늠했다',
 long_view:'당장의 성과보다 오래 버틸 기반에 힘을 실었다',
 prudence:'새 사업을 벌이기 전에 지출과 위험을 따졌다',
 authority:'갈등이 깊어질 때는 행정 권한으로 질서를 잡으려 했다',
 accountability:'평판에 불리하더라도 절차와 책임을 지키려 했다',
 image:'정책을 만드는 만큼 그것을 알리는 일에도 힘을 실었다',
 self_interest:'공적 책임보다 사적인 이익을 앞세운 때도 있었다',
 defer:'의견이 엇갈릴 때 결론을 서두르지 않는 편이었다',
 avoidance:'논란이 커질수록 개입을 줄이는 편이었다',
 procedural:'내 권한을 넘어서는 일은 담당 기관과 절차를 밟으려 했다'
};
const crisisApproaches={...politicalApproaches,
 urgency:'시간을 지체하지 않고 대응에 나섰다',
 fact_check:'우선 자료를 모아 사실관계부터 확인했다',
 transparency:'대응 과정과 판단 근거를 공개했다',
 harm_reduction:'추가 피해를 막는 데 먼저 집중했다',
 negotiation:'이해관계자들과 만나 이견을 좁히려 했다',
 defer:'판단을 유보하고 상황을 지켜봤다',
 avoidance:'개입 범위를 좁히고 사태의 추이를 지켜봤다'
};

function familyMemoir(game,records){
 const family=game.family||{};
 const names=[...new Set(records.filter(r=>r.category==='family'&&r.partnerName).map(r=>r.partnerName))];
 const loggedPartners=(game.history||[]).flatMap(item=>{
  const match=item.text?.match(/^\[인연\]\s*(.+?)\s*·/);
  return match?[match[1]]:[];
 });
 const partner=family.partnerDetail?.name||family.partner||game.romancePartner?.name;
 const former=names.at(-1)||loggedPartners[0];
 const children=Math.max(family.children||0,family.childList?.length||0);
 const lines=[];
 if(partner){
  if(family.relationship==='기혼')lines.push('정치 일정 사이에서 '+partner+'님을 만났고, 우리는 부부가 됐다.');
  else lines.push(partner+'님과 인연을 맺고 서로의 일상에 자리를 내주었다.');
 }else if(former)lines.push(former+'님과 만났지만 그 인연은 끝까지 이어지지 않았다.');
 if(children>0)lines.push('자녀 '+children+'명을 두었다.');
 else if(family.relationship==='기혼')lines.push('우리 부부 사이에 자녀는 없었다.');
 const familyRecords=records.filter(r=>r.category==='family');
 if(familyRecords.some(r=>r.tags?.some(t=>['care','commitment','relationship_time'].includes(t.id)))){
  lines.push('바쁜 와중에도 가족을 돌보고 함께 시간을 보내려 했다.');
 }
 if(Number.isFinite(family.bond)){
  if(family.bond>=75)lines.push('정치 인생을 마칠 때도 가족과의 유대는 깊었다.');
  else if(family.bond<=35)lines.push('그 세월을 지나며 가족과의 거리가 멀어진 건 마음에 남는다.');
 }
 return lines.join(' ');
}

export function assessPresidency(game){
 const officialActions=new Set(STAGE_ACTIVITIES_V30.president.map(action=>'activity:'+action.name));
 const records=(game.decisionHistory||[]).filter(record=>record.phase==='president'&&
  (record.category==='event'||officialActions.has(record.id)||record.id?.startsWith('illicit:')||
   record.id?.startsWith('strategy:shadow_')||record.result?.outcome));
 const distinct=new Map(records.map(record=>[record.eventId||record.id,record]));
 const crises=[...distinct.values()].filter(record=>record.eventId&&
  (/재난|피해|위기|붕괴|수사|파업|전염병/.test(record.context||'')||record.eventId==='major_disaster'));
 const harmful=records.filter(record=>record.id?.startsWith('illicit:')||
  record.id?.startsWith('strategy:shadow_')||record.result?.outcome);
 const approved=[...distinct.values()].filter(record=>!record.id?.startsWith('illicit:')&&
  !record.id?.startsWith('strategy:shadow_')&&!record.result?.outcome&&
  ((record.result?.stats?.trust||0)>0||(record.result?.stats?.credibility||0)>0||
   (record.result?.stats?.development||0)>0||(record.result?.stats?.crisis||0)>0));
 const skipped=game.presidentialSkippedDays||0;
 const agenda=presidencyLegacy(game);
 const speech=game.victorySpeeches?.findLast(item=>item.phase==='president');
 const promise=speech&&pledgeAssessment(game,speech);
 const pledgeReport=promise?` 당선 약속 ‘${speech.pledgeName}’ ${promise.status} · 관련 활동 ${promise.evidence}건.`:'';
 const agendaReport=agenda?` 핵심 과제 ‘${agenda.name}’ · 주요 사업 ${agenda.projects}/2 · 위기 대응 ${agenda.crises}건 · 법안 ${agenda.passed?'통과':'미통과'}.`:'';
 const evidence=`재임 중 서로 다른 국정 활동·사건 대응 ${distinct.size}건, 주요 위기 대응 ${crises.length}건이 기록됐습니다.`+agendaReport+pledgeReport;
 if(skipped>=730)return {label:'국정 성과 평가 제한',description:evidence};
 if(!distinct.size)return {label:'국정 활동 기록 부족',description:evidence+' 저장된 재임 기록으로 국정 성과를 평가하기 어렵습니다.'};
 if(harmful.length>=2)return {label:'논란이 남은 임기',description:evidence+' 재임 중 부정부패와 논란 기록이 평가에 영향을 주었습니다.'};
 if(agenda?.recognition)return {label:agenda.recognition,description:evidence};
 if(promise?.status==='이행'&&approved.length>=3&&skipped<365)return {label:'당선 약속을 실천한 임기',description:evidence};
 if(approved.length>=5&&crises.length>=2&&skipped<365)return {label:'위기 대응과 국정 성과가 남은 임기',description:evidence};
 return {label:'국정을 수행한 임기',description:evidence+(skipped?` 퇴임까지 남은 ${skipped}일은 건너뛰었습니다.`:'')};
}

export function writeMemoir(game){
 const records=game.decisionHistory||[];
 const publicRecords=records.filter(r=>['event','activity','political','staff'].includes(r.category));
 const philosophy=game.player?.ideologies?.length?game.player.ideologies.join('·'):game.player?.ideology;
 const lines=['마을 이장으로 첫발을 내디뎠던 때가 아직도 기억난다.'];
 if(philosophy)lines.push('나는 '+philosophy+'에 뜻을 두고 정치를 시작했다.');
 const frequencies=new Map();
 for(const record of publicRecords)for(const {id} of record.tags||[]){
  if(politicalApproaches[id])frequencies.set(id,(frequencies.get(id)||0)+1);
 }
 const pattern=[...frequencies].sort((a,b)=>b[1]-a[1]).find(([,count])=>count>=2);
 if(pattern)lines.push('재임 중 나는 '+politicalApproaches[pattern[0]]+'.');
 const incidents=publicRecords.filter(r=>r.result?.outcome||r.eventId==='major_disaster'||
  /집중호우|산사태|대재난|수해|파업|위기|의혹|붕괴|전염병|수사/.test(r.context||''));
 const presidentialIncidents=incidents.filter(r=>r.phase==='president');
 const preferred=presidentialIncidents.length?presidentialIncidents:incidents;
 const crisis=[...preferred].reverse().find(r=>r.tags?.some(t=>crisisApproaches[t.id]))||preferred.at(-1);
 if(crisis){
  const response=crisis.tags?.map(t=>crisisApproaches[t.id]).find(Boolean);
  const context=crisis.context||crisis.result?.outcome;
  if(context&&response)lines.push('가장 기억에 남는 고비 중 하나는 ‘'+context+'’였다. 그때 나는 '+response+'.');
  else if(context)lines.push('‘'+context+'’는 내 정치 인생에서 큰 고비였다.');
  if(crisis.result?.outcome&&crisis.context&&crisis.result.outcome!==crisis.context){
   lines.push('뒤이어 ‘'+crisis.result.outcome+'’까지 겪어야 했다.');
  }else if(crisis.result?.stats?.trust<0)lines.push('그 일은 주민 지지에도 상처를 남겼다.');
  else if(crisis.result?.stats?.trust>0)lines.push('그 일을 지나며 주민의 지지를 더 얻었다.');
  else if(crisis.result?.stats?.credibility<0)lines.push('수습 과정에서 신뢰를 잃기도 했다.');
 }
 const flood=game.politicalStory?.floodStatus;
 if(flood)lines.push(flood==='published'?'이장 때 약속한 수해 복구비 공개는 훗날 선거에서도 내 답변의 근거가 되었다.':'수해 복구비를 제때 공개하지 못한 일은 이후에도 해명해야 할 숙제로 남았다.');
 const agenda=presidencyLegacy(game);
 if(agenda)lines.push('대통령으로서 ‘'+agenda.name+'’를 핵심 과제로 삼았고, '+(agenda.passed?'국회 합의로 법안을 통과시켰다.':'끝내 국회 합의를 이끌어내지 못했다.'));
 const speech=game.victorySpeeches?.at(-1);
 if(speech){
  const promise=pledgeAssessment(game,speech);
  lines.push(speech.role+'에 당선되던 날, ‘'+speech.pledgeName+'’을 약속했다.');
  if(promise?.status==='이행')lines.push('관련 정책을 추진하고 진행 상황을 공개해 그 약속을 이행했다.');
  else if(promise?.status==='일부 이행')lines.push('일부는 실천에 옮겼지만 약속한 만큼 마무리하지 못했다.');
  else if(promise?.status==='미이행')lines.push('그 약속을 끝내 이행하지 못한 일이 마음에 남는다.');
 }
 const family=familyMemoir(game,records);
 if(family)lines.push(family);
 if(game.phase==='president'||game.endingReason==='presidential_term'){
  if((game.presidentialSkippedDays||0)>=730)lines.push('대통령으로 취임했지만 임기의 상당 부분을 건너뛰었고, 내 이름으로 남긴 국정 성과는 제한적이었다.');
  else lines.push('이제 대통령으로서 맡은 4년 임기를 마치고 물러난다.');
 }else lines.push('대통령에는 이르지 못했지만, 여든에 이르러 내가 걸어온 길을 돌아보며 정계를 떠났다.');
 return lines.join(' ');
}


const offices=['이장','군수','도지사','서울시장','대통령'];
const positive=record=>!record.result?.outcome&&['trust','credibility','development','crisis','admin'].some(key=>(record.result?.stats?.[key]||0)>0);
const negative=record=>record.result?.outcome||['trust','credibility','crisis'].some(key=>(record.result?.stats?.[key]||0)<0);
const tagged=(record,...ids)=>record.tags?.some(tag=>ids.includes(tag.id));

export function hallRetrospective(game){
 const history=game.history||[];
 const records=(game.decisionHistory||[]).filter(record=>record.date);
 const publicDecisions=records.filter(record=>record.category==='event'||record.category==='activity');
 const speeches=(game.victorySpeeches||[]).map(speech=>({...speech,assessment:pledgeAssessment(game,speech)}));
 const completed=speeches.filter(speech=>speech.assessment?.status==='이행');
 const elections=game.electionChronicle||[];
 const losses=elections.filter(result=>!result.won);
 const legacyWins=history.flatMap(entry=>{
  const match=/^\[선거 결과\].*?(군수|도지사|서울시장|대통령) 선거 당선/.exec(entry.text||'');
  return match?[match[1]]:[];
 });
 const comeback=elections.findLast((result,index)=>result.won&&elections.slice(0,index).some(other=>!other.won&&other.role===result.role));
 const highest=offices.reduce((best,role)=>[...elections.filter(r=>r.won).map(r=>r.role),...speeches.map(r=>r.role),
  ...records.map(r=>r.role),...legacyWins,game.role?.replace(/^전직 /,'')].includes(role)?role:best,'이장');
 const crises=publicDecisions.filter(r=>r.eventId&&/재난|위기|수해|붕괴|피해/.test(r.context||''));
 const successes=publicDecisions.filter(positive);
 const harmful=publicDecisions.filter(r=>/^(illicit:|strategy:shadow_)/.test(r.id||'')||r.result?.outcome);
 const count=(items,key)=>new Set(items.map(r=>r[key]||r.id)).size;
 const agenda=presidencyLegacy(game);
 const titles=[
  [agenda?.recognition,'공약을 제도로 남긴 대통령'],
  [harmful.length>=2&&count(successes,'eventId')>=3,'성과와 논란을 남긴 '+highest],
  [comeback,comeback?'다시 돌아온 '+comeback.role:''],
  [completed.length,'약속을 지킨 '+highest],
  [count(crises.filter(positive),'eventId')>=2,'위기 속에서 길을 연 '+highest],
  [count(successes.filter(r=>tagged(r,'prudence')&&/예산|재정/.test(r.label+' '+r.context)),'eventId')>=2,'살림을 바로잡은 '+highest],
  [count(successes.filter(r=>/돌봄|의료|주거|복지/.test(r.label+' '+r.context)),'eventId')>=2,'민생을 챙긴 '+highest],
  [count(successes.filter(r=>/교통|철도|균형 발전/.test(r.label+' '+r.context)),'eventId')>=2,'지역을 이은 '+highest],
  [count(successes.filter(r=>tagged(r,'negotiation','coalition')),'eventId')>=2,'합의를 이끈 '+highest],
  [count(successes.filter(r=>tagged(r,'transparency','fact_check')),'eventId')>=2,'기록을 공개한 '+highest],
  [highest==='이장'&&count(publicDecisions.filter(r=>r.phase==='village'&&r.eventId),'eventId')>=5,'마을에 뿌리내린 이장'],
  [losses.length>=2||losses.length&&records.some(r=>r.phase==='gap'&&r.category==='activity'),'끝까지 도전한 정치인'],
 ].filter(([earned])=>earned).map(([,title])=>title);
 const first=publicDecisions.find(r=>r.category==='event'&&r.phase==='village');
 const lastLoss=losses.at(-1);
 const crisis=[...crises].reverse().find(negative)||crises.at(-1);
 const success=successes.filter(r=>r!==first&&r!==crisis).at(-1);
 const scenes=[];
 const decisionScene=(record,heading)=>{
  const names={trust:'지지도',credibility:'신뢰도',development:'지역 발전',crisis:'위기대응력',admin:'행정력',morality:'도덕성'};
  const changes=Object.entries(record.result?.stats||{}).filter(([key,n])=>names[key]&&n).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,2);
  const result=record.result?.outcome||changes.map(([key,n])=>names[key]+' '+(n>0?'+':'')+n).join(' · ');
  return {heading,date:dateLabel(record.date),title:record.context||record.label,choice:record.label,result:result||record.result?.nextEvent&&'후속 사건으로 이어짐'||'선택 기록'};
 };
 if(first){
  const scene=decisionScene(first,'이장 시절의 선택');
  if(first.eventId==='flood'&&game.politicalStory?.floodStatus==='published'&&
    records.some(r=>r.eventId==='camp_pledge_factcheck_clash')){
   scene.result+=' · 수해 복구비 공개 기록이 재원 검증 자료로 이어짐';
  }
  scenes.push(scene);
 }
 if(lastLoss){
  const retry=elections.slice(elections.indexOf(lastLoss)+1).find(r=>r.role===lastLoss.role&&r.won);
  scenes.push({heading:'가장 큰 고비',date:dateLabel(lastLoss.date),title:lastLoss.role+' 선거 낙선',
   choice:lastLoss.role+' 선거에 출마',result:lastLoss.votes+'% 득표'+(retry?' · 재도전에서 당선':'')});
 }else if(crisis&&crisis!==first)scenes.push(decisionScene(crisis,'가장 큰 고비'));
 else{
  const setback=publicDecisions.findLast(record=>record!==first&&negative(record));
  if(setback)scenes.push(decisionScene(setback,'가장 큰 고비'));
 }
 if(completed.length){
  const speech=completed.at(-1);
  scenes.push({heading:'끝까지 남긴 성과',title:speech.pledgeName,choice:speech.promise,result:'이행 · '+speech.assessment.lastEvidence});
 }else if(success)scenes.push(decisionScene(success,'마지막 성과'));

 const voices=['thanks','criticism','family'].flatMap(kind=>{
  const found=game.hallVoices?.[kind]||history.find(entry=>kind==='family'?entry.voice?.kind==='family':entry.voice?.tone===(kind==='thanks'?'감사':'비판'));
  return found?.voice?[found]:[];
 });
 return {title:titles[0]||highest+'의 정치 인생',titles,highest,scenes,voices,speeches,fulfilled:completed.length};
}
export function createHallRecord(game){
 const name=game.player.name;
 const memoir=writeMemoir(game);
 const id=game.careerId||JSON.stringify([name,game.player.job,game.player.appearance,game.date,game.phase,game.elapsedDays,memoir]);
 const endLabel=game.phase==='president'?'대통령 임기 완수':game.role+' · 정계 은퇴';
 const {avatarId,gender,face,appearance}=game.player;
 const retrospective=hallRetrospective(game);
 if(game.phase==='president'||game.endingReason==='presidential_term')retrospective.highest='대통령';
 const secret=game.hiddenTraitSecret;
 const synergy=secret?{
  ...secret,
  background:[game.player.bloodType,game.player.job].filter(Boolean),
  ideologies:(game.player.ideologies?.length?game.player.ideologies:[game.player.ideology]).filter(Boolean)
 }:null;
 return {id,name,memoir,endLabel,age:ageOf(game),role:game.role,portrait:{avatarId,gender,face,appearance},
  ...retrospective,synergy,evaluation:canPublishHallRecord(retrospective)?assessPresidency(game):null,
  recognition:presidencyLegacy(game)?.recognition||null,snapshotVersion:1};
}
