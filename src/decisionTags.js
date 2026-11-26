// Tags describe the selected approach within the game. Keep identifiers stable in saves.
const approaches = [
 ['fact_check','사실 검증',/검증|실사|감사|점검|조사|근거|자료|수치|증빙/],
 ['transparency','결정과 책임 공개',/공개|공시|브리핑|발표|보고회|투명/],
 ['listening','상대 관점 듣기',/경청|의견|간담회|설문|질문|공론|민원.*듣/],
 ['negotiation','이해관계 조율',/타협|합의|협상|조율|중재|분담/],
 ['coalition','협력망 구축',/협력|연대|공동|네트워크|추천|협의체/],
 ['urgency','신속한 개입',/즉시|긴급|전격|신속|바로|우선 투입/],
 ['harm_reduction','피해 최소화',/피해|대피|안전|응급|구호|복구|위험.*줄/],
 ['equity','취약한 쪽 우선',/취약|낙후|소외|저소득|어르신|접근성|영세/],
 ['pilot','작게 시험하고 검증',/시범|단계적|실험|소규모|시험/],
 ['long_view','장기 기반 마련',/장기|인프라|구조개혁|재발 방지|지속가능/],
 ['prudence','지출과 위험 통제',/예산.*아끼|절감|한도|회계|준칙|저축|채권/],
 ['risk_taking','불확실한 수익 감수',/코인|주식|고위험|과감|공격적|집중 투자/],
 ['delegation','전문가에게 위임',/전문가|전문 기관|위탁|위임|자문|참모/],
 ['authority','권한으로 질서 유지',/강행|단속|통제|명령|제재|강제/],
 ['accountability','규칙과 책임 준수',/준법|윤리|원칙|법적|사과|책임.*인정/],
 ['image','평판과 인지도 관리',/유세|홍보|광고|인터뷰|이미지|보도 대응/],
 ['self_interest','사적 이익 우선',/뇌물|비자금|리베이트|밀실|은폐|은밀|독점/],
 ['defer','결정과 개입 유보',/미루|보류|지켜본|기다리|넘긴|관망/],
 ['avoidance','관여를 줄임',/무시|외면|묵살|축소|최소 대응|대응하지/],
 ['repair','관계 회복 노력',/화해|오해|사과|다시.*대화/],
 ['care','직접 돌봄과 시간 내기',/동행|돌봄|안부|간병|가족.*시간|직접.*찾/],
 ['pace','상대의 속도에 맞춤',/결혼은 미루|천천히|몇 번 더|부담 없이/],
 ['commitment','관계에 대한 약속',/결혼하기|연인으로|함께 지킬|생활 계획/],
 ['boundary','관계의 경계 설정',/관계를.*정리|인사하고 돌아|거절|헤어/],
 ['curiosity','새로운 관계 탐색',/연락처|알아가|데이트|다시 만나/],
 ['recovery','몸과 마음 회복',/보약|휴식|도시락|보양|차단|수면|스트레스|운동/],
 ['resource','자원 확보와 재배치',/후원|재원|이체|회수|자금|수익|장비/],
 ['voluntary','자발적 참여 조직',/봉사|주민.*조직|스스로/],
 ['follow_through','약속을 실행 계획으로 옮김',/실행 시기|후속|이행|일정을.*정/],
 ['measured_reply','감정을 조절하며 대응',/감정적.*자제|차분|흥분|감정을 가라/],
 ['independence','정치적 자율성 선택',/무소속|독자적|독립적으로/],
 ['procedural','절차와 합법적 권한 존중',/군청에.*(요청|제출|전달)|교육청|수도사업소|의회.*상정/],
 ['learning','역량을 기르는 선택',/교육|연구|훈련|공부|연습/],
 ['recognition','정서적 지지와 인정',/격려|축하|선물|감사|기념일/]
];
export const tagLabels = Object.fromEntries(approaches.map(([id,label])=>[id,label]));
function makeTag(id,label=tagLabels[id]){return {id,label};}

export function classifyDecision(label, category, context=''){
 const source=String(label||'');
 const tags=approaches.filter(([, ,pattern])=>pattern.test(source)).slice(0,3).map(([id])=>makeTag(id));
 if(tags.length)return tags;
 const match=approaches.find(([, ,pattern])=>pattern.test(context));
 if(match)return [makeTag(match[0]),makeTag('context_response','사건의 구체적 여건을 반영')];
 const defaults={
  event:['direct_response','현안에 직접 대응'], family:['relationship_time','관계에 시간과 노력을 들임'],
  asset:['asset_allocation','재산을 계획적으로 배분'], purchase:['resource_use','필요에 맞는 자원 사용'],
  staff:['staff_allocation','조직에 역할과 책임 배분'], political:['political_commitment','정치적 행보 결정'],
  activity:['goal_action','목표를 위해 활동 선택']
 };
 return [makeTag(...(defaults[category]||defaults.activity))];
}

export function appearanceDecisions(player){
 const selected=player.appearance||{};
 return [
  ['hair',selected.hair??0,['단정한 연출','간결한 연출','가르마 스타일']],
  ['top',selected.top??0,['공식적인 정장 연출','차분한 남색 재킷','색을 활용한 캐주얼 연출']],
  ['bottom',selected.bottom??0,['검정 기본 조합','남색 조합','밝은 베이지 조합']],
  ['body',selected.body??0,['보통 체형 표현','슬림 체형 표현','건장 체형 표현']]
 ].map(([part,index,labels])=>({category:'appearance',id:`appearance:${part}:${index}`,label:labels[index]||'외형 선택',
  tags:[makeTag('appearance_'+part+'_'+index,labels[index]||'외형 표현')]}));
}

export function storeDecision(previous,next,decision){
 if(!next||next===previous)return next;
 const changes=(a,b)=>Object.fromEntries(Object.entries(b||{}).filter(([key,value])=>Number.isFinite(value)&&Number.isFinite(a?.[key])&&value!==a[key]).map(([key,value])=>[key,value-a[key]]));
 const records=previous?.decisionHistory||[];
 const tags=decision.tags||classifyDecision(decision.label,decision.category,decision.context);
 return {...next,decisionHistory:[...records,{...decision,tags,
  date:{...previous.date},phase:previous.phase,role:previous.role,
  result:{stats:changes(previous.stats,next.stats),portfolio:changes({...Object.fromEntries(Object.keys(next.portfolio||{}).map(k=>[k,0])),...previous.portfolio},next.portfolio),
   ...(previous.party!==next.party?{party:next.party}:{}),
   ...(previous.family?.relationship!==next.family?.relationship?{relationship:next.family?.relationship}:{}),
   ...(previous.event!==next.event?{nextEvent:next.event}:{}),
   ...(previous.phase!==next.phase?{phase:next.phase}:{}),
   ...(next.outcome&&next.outcome!==previous.outcome?{outcome:next.outcome.title}:{})}
 }]};
}
