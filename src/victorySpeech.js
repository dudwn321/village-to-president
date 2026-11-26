const pledges = {
  development: {
    name:'지역 개발',
    local:'교통과 생활 기반을 개선하고, 사업 진행 상황을 정기적으로 공개하겠습니다.',
    national:'지역 간 격차를 줄이는 교통·산업 투자부터 추진하고, 진행 상황을 공개하겠습니다.',
    subject:/교통|산업|개발|인프라|상권|일자리|기반시설/,
    action:/추진|개선|확충|지원|집행|정비|투자|유치|보수|복구|육성/,
    review:'사업 일정과 책임자 공개',
  },
  integrity: {
    name:'부정부패 척결',
    local:'예산과 계약을 투명하게 공개하고, 문제가 드러나면 책임을 묻겠습니다.',
    national:'공직 비위와 이해충돌을 점검하고, 감사 결과와 후속 조치를 공개하겠습니다.',
    subject:/예산|계약|감사|비위|비리|이해충돌|집행|청문회|국정 성과/,
    action:/공개|감사|검토|검증|독립|점검|조사|보고/,
    review:'예산·계약 자료와 시정 일정 공개',
  },
  unity: {
    name:'통합과 협력',
    local:'지지하지 않으셨던 분들의 말씀도 듣고, 지역 현안을 함께 풀겠습니다.',
    national:'여야와 현장의 목소리를 함께 듣고, 갈등 현안의 합의점을 찾겠습니다.',
    subject:/여야|주민|시민|시·군|갈등|지역|국민|서로|협의/,
    action:/간담회|협력|조율|협의|절충|합의|중재|경청/,
    review:'대표자 의견을 듣고 조정 일정 공개',
  },
  livelihood: {
    name:'민생과 돌봄',
    local:'교통·돌봄·주거에서 주민이 겪는 불편부터 줄이겠습니다.',
    national:'물가와 주거 부담을 줄이고, 돌봄과 의료가 필요한 분들부터 살피겠습니다.',
    subject:/돌봄|의료|복지|주거|물가|추경|민생|취약|저소득|생활/,
    action:/지원|확충|완화|개선|안정|집행|방문|공급|확대|복구/,
    review:'지원 대상과 실행 일정 공개',
  },
};

const openings = {
  close:[
    '끝까지 함께해 주신 한 분 한 분께 깊이 감사드립니다.',
    '마지막까지 마음을 모아 주신 분들께 감사드립니다. 이 한 표 한 표의 뜻을 잊지 않겠습니다.',
  ],
  integrity:[
    '주민 여러분의 믿음에 일로 보답하겠습니다.',
    '보내 주신 믿음만큼, 결정 과정과 결과를 분명히 보여 드리겠습니다.',
  ],
  livelihood:[
    '보내 주신 믿음에 일로 보답하겠습니다. 내일의 생활이 나아지는 데서 시작하겠습니다.',
    '평범한 하루가 조금 더 편해지도록, 현장부터 찾겠습니다.',
  ],
  decisive:[
    '이제 결과로 증명할 시간입니다.',
    '해야 할 일부터 정하고, 기한을 지키겠습니다.',
  ],
  unity:[
    '이번 선거에서는 서로 다른 선택을 했지만, 앞으로 풀어야 할 문제는 함께 안고 있습니다.',
    '저를 지지해 주신 분과 그렇지 않은 분의 목소리를 모두 듣겠습니다.',
  ],
};

const ordinal=date=>Date.UTC(date.year,date.month-1,date.day)/86400000;

export function createVictorySpeech(game,{role,phase,votes,survey,endDate,ideologies}){
 const ideology=ideologies.join(' ');
 const scores={development:0,integrity:0,unity:0,livelihood:0};
 if(/실용|자본|시장|자유경제|권위|군사|국가|보수/.test(ideology))scores.development+=4;
 if(/청렴|윤리|공화/.test(ideology))scores.integrity+=4;
 if(/민주주의|자유주의|공동체|온건/.test(ideology))scores.unity+=4;
 if(/진보|사회|마르크스|공산|복지|포퓰/.test(ideology))scores.livelihood+=5;
 for(const record of (game.decisionHistory||[]).filter(item=>item.category==='event'||item.category==='activity').slice(-12)){
  for(const {id} of record.tags||[]){
   if(['transparency','fact_check','accountability'].includes(id))scores.integrity+=1;
   if(['care','equity','harm_reduction'].includes(id))scores.livelihood+=1;
   if(['negotiation','coalition','listening'].includes(id))scores.unity+=1;
   if(['long_view','prudence','authority'].includes(id))scores.development+=1;
  }
 }
 const topic=Object.keys(pledges).sort((a,b)=>scores[b]-scores[a])[0];
 const tone=votes<=53||survey<=50?'close':topic==='development'?'decisive':topic;
 const variants=openings[tone];
 const variant=(game.date.year+game.date.month+game.date.day+(game.victorySpeeches||[]).length)%variants.length;
 const national=phase==='president';
 const opening=national?variants[variant].replace('주민 여러분','국민 여러분'):variants[variant];
 const pledge=pledges[topic];
 return {
  id:[phase,game.date.year,game.date.month,game.date.day].join('-'),
  role,phase,date:{...game.date},endDate:{...endDate},votes,tone,topic,opening,
  pledgeName:national&&topic==='development'?'지역 균형 발전':pledge.name,
  promise:national?pledge.national:pledge.local
 };
}

export function activeVictorySpeech(game){
 return (game.victorySpeeches||[]).findLast(speech=>speech.phase===game.phase&&
  ordinal(game.date)>=ordinal(speech.date)&&ordinal(game.date)<ordinal(speech.endDate));
}

export function pledgeAssessment(game,speech){
 const pledge=pledges[speech.topic];
 if(!pledge)return null;
 const since=ordinal(speech.date);
 const end=ordinal(speech.endDate);
 const records=(game.decisionHistory||[]).filter(record=>{
  if(!record.date||record.phase!==speech.phase||!['activity','event'].includes(record.category))return false;
  const day=ordinal(record.date);
  return day>=since&&day<end;
 });
 const review=records.find(record=>record.eventId==='career_story_victory_pledge');
 const reviewChoice=review?.id?.split(':').at(-1);
 const followThrough=records.filter(record=>{
  if(record.eventId==='career_story_victory_pledge'||record.result?.outcome||/^(illicit:|strategy:shadow_|media:lobby)/.test(record.id||''))return false;
  if(record.tags?.some(tag=>['avoidance','defer','self_interest'].includes(tag.id)))return false;
  const label=record.label||'';
  return pledge.subject.test(label+' '+(record.context||''))&&pledge.action.test(label)&&
   !['trust','credibility','development','morality'].some(key=>(record.result?.stats?.[key]||0)<0);
 });
 const evidence=new Set(followThrough.map(record=>record.eventId||record.id)).size;
 const lastEvidence=followThrough.at(-1)?.label;
 const fulfilled=reviewChoice==='1'&&!review.result?.outcome&&evidence>0;
 const closed=game.ended||ordinal(game.date)>=end||game.phase!==speech.phase;
 return {
  reviewed:Boolean(review),evidence,lastEvidence,
  status:fulfilled?'이행':closed?(reviewChoice==='3'||!evidence?'미이행':'일부 이행'):
   reviewChoice==='3'?'보류':review||evidence?'진행 중':'이행 기록 대기'
 };
}

export function victoryPledgeEvent(game,speech){
 const pledge=pledges[speech.topic];
 const report=pledgeAssessment(game,speech);
 return {
  id:'career_story_victory_pledge',stage:game.phase,title:'당선 약속 중간 점검',
  body:`당선 때 내건 ‘${speech.pledgeName}’ 약속을 점검합니다. ${report.evidence?'관련 활동이 '+report.evidence+'건 기록됐습니다.':'아직 관련 활동이 기록되지 않았습니다.'}`,
  choices:[
   {text:pledge.review,delta:{credibility:3,admin:2},record:'published'},
   {text:'관계자와 협의해 계획 보완',delta:{network:3,admin:1},record:'revised'},
   {text:'공개 점검을 다음으로 미룸',delta:{credibility:-3},record:'deferred'},
  ]
 };
}

export function shouldReviewVictoryPledge(game,speech){
 return Boolean(speech&&ordinal(game.date)-ordinal(speech.date)>=90&&!pledgeAssessment(game,speech)?.reviewed);
}
