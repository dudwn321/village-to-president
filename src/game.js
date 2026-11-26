import { familyVoice, publicVoices, seenCareerVoiceQuotes } from './careerVoices.js';
import { activeVictorySpeech, createVictorySpeech, pledgeAssessment, shouldReviewVictoryPledge, victoryPledgeEvent } from './victorySpeech.js';
import {adviserJobs,adviserJobDelta,adviserMonthlyStatLabel} from './adviserJobs.js';
import {appearanceDecisions,classifyDecision,storeDecision} from './decisionTags.js';
export const STORAGE_KEY = 'village-president-save-v1';
export const clamp = (value, min=0, max=100) => Math.max(min, Math.min(max, value));
export const fmt = n => new Intl.NumberFormat('ko-KR').format(Math.round(n));
export const dateLabel = d => `20XX년 ${d.month}월 ${d.day}일`;
const datePlus = (date, days) => {
  const dt = new Date(Date.UTC(date.year,date.month-1,date.day));
  dt.setUTCDate(dt.getUTCDate()+days);
  return {year:dt.getUTCFullYear(), month:dt.getUTCMonth()+1, day:dt.getUTCDate()};
};
export const districts = ['마을'];
export const jobDetails = [
 {id:'농업 종사자',desc:'지역 농업과 주민 생활에 익숙합니다.',benefit:'지역 발전 +5 · 인맥 +3',bonus:{development:5,network:3}},
 {id:'자영업자',desc:'상권 운영 경험과 지역 네트워크를 활용합니다.',benefit:'인맥 +8 · 개인 재산 +200만 원',bonus:{network:8,privateMoney:200}},
 {id:'회사원',desc:'실무 경험을 바탕으로 업무를 체계적으로 처리합니다.',benefit:'행정 능력 +6 · 조직력 +3',bonus:{admin:6,organization:3}},
 {id:'기업가',desc:'사업 경험과 자본을 정치 활동의 기반으로 활용합니다.',benefit:'개인 재산 +1,500만 원 · 인지도 +3',bonus:{privateMoney:1500,recognition:3}},
 {id:'군인',desc:'조직 지휘 경험으로 리더십을 발휘합니다.',benefit:'리더십 +12 · 조직력 +5',bonus:{leadership:12,organization:5}},
 {id:'공무원',desc:'행정 절차와 정책 집행에 익숙합니다. 이장 취임 시 전직으로 설정됩니다.',benefit:'행정 능력 +12',bonus:{admin:12}},
 {id:'교육가',desc:'교육 경험과 주민 소통 능력을 갖췄습니다.',benefit:'지지도 +6 · 인지도 +5',bonus:{trust:6,recognition:5}},
 {id:'전문직',desc:'전문 지식으로 지역 문제를 분석합니다.',benefit:'행정 능력 +8 · 개인 재산 +400만 원',bonus:{admin:8,privateMoney:400}},
 {id:'종교인',desc:'지역 공동체에서 상담과 봉사를 해온 경험이 있습니다.',benefit:'성품 +6 · 신뢰도 +5',bonus:{personality:6,credibility:5}},
 {id:'정치인',desc:'정책 토론과 선거 조직 경험을 갖췄습니다.',benefit:'리더십 +6 · 인지도 +5',bonus:{leadership:6,recognition:5}},
 {id:'예술인',desc:'창작과 표현 활동으로 대중과 소통합니다.',benefit:'매력 +7 · 센스 +5',bonus:{charm:7,sense:5}},
 {id:'언론인',desc:'지역 여론과 보도 자료를 분석하고 사실 전달에 익숙합니다.',benefit:'신뢰도 +6 · 인지도 +5',bonus:{credibility:6,recognition:5}},
 {id:'법률가',desc:'법률 해석과 행정 절차 및 권리 보호에 전문성을 가집니다.',benefit:'행정력 +7 · 위기대응력 +5',bonus:{admin:7,crisis:5}},
 {id:'학자',desc:'연구와 교육을 통해 사회 문제를 분석하고 지식을 축적했습니다.',benefit:'지력 +10 · 행정력 +5',bonus:{intelligence:10,admin:5}},
 {id:'독립운동가',desc:'공동체의 자립과 시민 참여를 위해 활동한 경험이 있습니다.',benefit:'도덕성 +8 · 리더십 +5',bonus:{morality:8,leadership:5}},
 {id:'무직 및 기타',desc:'기존 직업에 구애받지 않고 새로운 출발을 합니다.',benefit:'스트레스 -10 · 인맥 +2',bonus:{stress:-10,network:2}}
];
export const jobs = jobDetails.map(x=>x.id);
// 혈액형과 성격은 과학적 사실이 아닌 게임 속 가상 설정입니다.
export const bloodTypes = [
 {id:'A형',desc:'',benefit:'행정 능력 +5',bonus:{admin:5},dailyStressRecovery:0},
 {id:'B형',desc:'',benefit:'시간이 1일 지날 때마다 스트레스 -2',bonus:{},dailyStressRecovery:2},
 {id:'O형',desc:'',benefit:'리더십 +5',bonus:{leadership:5},dailyStressRecovery:0},
 {id:'AB형',desc:'',benefit:'인맥 +5',bonus:{network:5},dailyStressRecovery:0}
];
// 정치철학: 한 캐릭터에 서로 양립 가능한 최대 3개를 선택합니다.
// 과거 저장 데이터의 명칭은 normalizeIdeology()에서 통합된 명칭으로 해석합니다.
export const ideologyAliases = {
 '노동 현장의 실제 요구를 반영해 구조적 해법을 연다.':'마르크스주의',
 '독재주의':'권위주의',
 '군부주의':'군사독재주의',
 '녹색정치':'생태주의',
 '생태주의 (녹색정치)':'생태주의'
};
export const normalizeIdeology = id => ideologyAliases[id] || id;

export const ideologyDetails = [
 {id:'보수주의',desc:'전통과 사회적 안정을 중시합니다.',benefit:'조직력 +4',bonus:{organization:4}},
 {id:'진보주의',desc:'사회 개혁과 기회 확대를 중시합니다.',benefit:'성품 +3 · 신뢰도 +2',bonus:{personality:3,credibility:2}},
 {id:'자유주의',desc:'개인의 자유와 권리, 열린 토론을 중시합니다.',benefit:'인지도 +4',bonus:{recognition:4}},
 {id:'사회민주주의',desc:'시장경제와 복지의 균형을 중시합니다.',benefit:'행정 능력 +4',bonus:{admin:4}},
 {id:'마르크스주의',desc:'계급과 생산 구조의 변화를 강조합니다.',benefit:'조직력 +5',bonus:{organization:5}},
 {id:'자본주의',desc:'민간 투자와 시장 경쟁을 중시합니다.',benefit:'정치자금 +700만 원',bonus:{정치자금:70}},
 {id:'자유경제체제',desc:'경제 활동에 대한 국가 개입 최소화를 지향합니다.',benefit:'지역 발전 +4',bonus:{development:4}},
 {id:'국가주의',desc:'국가의 통합과 공동 목표를 강조합니다.',benefit:'조직력 +5',bonus:{organization:5}},
 {id:'민족주의',desc:'공동체 정체성과 문화적 자긍심을 강조합니다.',benefit:'인지도 +4',bonus:{recognition:4}},
 {id:'사회주의',desc:'공공 소유와 분배의 평등을 강조합니다.',benefit:'조직력 +3 · 성품 +2',bonus:{organization:3,personality:2}},
 {id:'공산주의',desc:'계급 없는 공동체와 공유 경제를 지향합니다.',benefit:'조직력 +5',bonus:{organization:5}},
 {id:'권위주의',desc:'독재주의와 통합 · 강한 권력 집중과 위계적 통치를 중시합니다.',benefit:'행정 능력 +4',bonus:{admin:4}},
 {id:'군사독재주의',desc:'군부주의와 통합 · 군 중심의 권위적 정치·행정 구조를 지향합니다.',benefit:'조직력 +6',bonus:{organization:6}},
 {id:'전체주의',desc:'국가가 사회 전반을 강하게 통제합니다.',benefit:'조직력 +5',bonus:{organization:5}},
 {id:'민주주의',desc:'국민 주권과 선거를 통한 정당성을 중시합니다.',benefit:'지지도 +4 · 인지도 +2',bonus:{trust:4,recognition:2}},
 {id:'공화주의',desc:'법의 지배와 시민적 덕성, 권력 분립을 강조합니다.',benefit:'행정 능력 +4',bonus:{admin:4}},
 {id:'포퓰리즘',desc:'기득권에 맞서 일반 대중의 즉각적인 요구와 지지를 최우선합니다.',benefit:'지지도 +6 · 조직력 -2',bonus:{trust:6,organization:-2}},
 {id:'실용주의',desc:'이념적 교조에서 벗어나 현실적인 문제 해결과 타협을 중시합니다.',benefit:'행정 능력 +3 · 지지도 +2',bonus:{admin:3,trust:2}},
 {id:'파시즘',desc:'국가주의, 민족주의, 전체주의가 결합해 배타적 우월성과 영토 확장을 추구합니다.',benefit:'조직력 +6 · 인지도 -2',bonus:{organization:6,recognition:-2}},
 {id:'무정부주의',desc:'모든 형태의 강제적 권위와 국가 권력을 부정하고 자발적 연대를 지향합니다.',benefit:'지지도 +4 · 조직력 -3',bonus:{trust:4,organization:-3}},
 {id:'신정주의',desc:'종교적 교리와 율법을 국가 통치의 최고 원리로 삼습니다.',benefit:'조직력 +5 · 지역 발전 -2',bonus:{organization:5,development:-2}},
 {id:'생태주의',desc:'환경 보호와 지속 가능한 발전을 최우선 가치로 삼습니다. (녹색정치)',benefit:'정치자금 +1,000만 원 · 지지도 +2',bonus:{정치자금:1000,trust:2},fundsAlreadyScaled:true}
];
export const ideologies = ideologyDetails.map(x=>x.id);

// 실제 정치사상에는 다양한 분파가 있습니다. 아래의 상충 여부는 게임의 조합 규칙입니다.
// 명확히 상충하는 조합만 제한하고, 따로 충돌 규칙이 없는 조합은 허용합니다.
const conflictPairs = [
 ['보수주의','진보주의'],['보수주의','사회민주주의'],
 ['보수주의','마르크스주의'],['보수주의','사회주의'],['보수주의','공산주의'],
 ['진보주의','권위주의'],['진보주의','군사독재주의'],['진보주의','전체주의'],['진보주의','파시즘'],
 ['자유주의','권위주의'],['자유주의','군사독재주의'],['자유주의','전체주의'],['자유주의','파시즘'],['자유주의','신정주의'],
 ['사회민주주의','권위주의'],['사회민주주의','군사독재주의'],['사회민주주의','전체주의'],['사회민주주의','공산주의'],['사회민주주의','파시즘'],
 ['자본주의','사회주의'],['자본주의','마르크스주의'],['자본주의','공산주의'],
 ['자유경제체제','사회주의'],['자유경제체제','마르크스주의'],['자유경제체제','공산주의'],['자유경제체제','전체주의'],['자유경제체제','군사독재주의'],
 ['공산주의','민족주의'],['공산주의','파시즘'],
 ['민주주의','권위주의'],['민주주의','군사독재주의'],['민주주의','전체주의'],['민주주의','파시즘'],['민주주의','신정주의'],
 ['공화주의','권위주의'],['공화주의','군사독재주의'],['공화주의','전체주의'],['공화주의','파시즘'],['공화주의','신정주의'],
 ['포퓰리즘','전체주의'],
 ['파시즘','무정부주의'],['파시즘','생태주의'],['파시즘','사회주의'],['파시즘','마르크스주의'],
 ['무정부주의','국가주의'],['무정부주의','권위주의'],['무정부주의','군사독재주의'],['무정부주의','전체주의'],['무정부주의','신정주의'],['무정부주의','공화주의'],
 ['신정주의','전체주의'],['신정주의','무정부주의']
];
export function ideologyConflict(a,b){
 const x=normalizeIdeology(a),y=normalizeIdeology(b);
 return x!==y && conflictPairs.some(([u,v])=>(x===u&&y===v)||(x===v&&y===u));
}

export const EVENTS = [
 {id:'first_duty',title:'이장 취임 첫 임무',body:'마을에 첫 출근을 했습니다. 어떤 문제를 먼저 해결할까요?',choices:[
 {text:'마을회관 안전 점검',delta:{trust:5,admin:2}},
 {text:'홀로 사는 어르신 방문',delta:{trust:6,network:2}},
 {text:'농로와 배수로 현장 점검',delta:{development:4,admin:3}},
 {text:'청년 일자리 간담회',delta:{recognition:5,trust:2}},
 {text:'마을 예산 검토',delta:{admin:5,credibility:3}}
 ]},
 {id:'road',title:'진흙길 민원',body:'폭우가 내리자 마을 진입로가 진흙탕이 됐습니다. 주민들이 대책을 요구합니다.', choices:[
  {text:'마을기금으로 진입로에 자갈을 깔아 통행부터 복구한다.',cost:110,delta:{trust:8,development:4,admin:3},days:14,flag:'road_fixed'},
  {text:'군청에 예산 지원을 요청한다.',delta:{network:7,trust:3,admin:3},days:21},
  {text:'주민들과 자원봉사를 조직한다.',delta:{trust:6,organization:6},days:10},
  {text:'침수 원인을 확인해 군청에 배수로와 포장 개선안을 함께 제출한다.',cost:35,delta:{admin:8,development:3,trust:-2},days:25},
  {text:'통행 위험 구간에 표지를 세우고 보수비는 다음 회의까지 보류한다.',delta:{trust:-9,정치자금:30},days:7}
 ]},
 {id:'elder',title:'독거 어르신 지원',body:'마을의 독거 어르신 돌봄이 부족하다는 의견이 나왔습니다.',choices:[
  {text:'방문 돌봄 인력을 지원한다.',cost:90,delta:{trust:9,development:3},days:14,flag:'elder_care'},
  {text:'자원봉사 돌봄조를 만든다.',delta:{trust:6,organization:5},days:14},
  {text:'인근 보건소와 협력한다.',delta:{trust:5,network:7,admin:3},days:21},
  {text:'주민 설문조사를 먼저 한다.',cost:20,delta:{admin:5,trust:2},days:10},
  {text:'기존 제도 안내만 강화한다.',delta:{trust:-4,admin:2},days:7}
 ]},
 {id:'festival',title:'마을 축제 논쟁',body:'지역 상인들은 큰 축제를 원하지만 일부 주민들은 낭비를 걱정합니다.',choices:[
  {text:'대규모 축제를 열어 관광객을 모은다.',cost:140,delta:{trust:5,development:8,recognition:5},days:25},
  {text:'작은 주민 중심 축제를 연다.',cost:60,delta:{trust:7,development:2},days:14},
  {text:'상인회 후원으로 축제를 추진한다.',delta:{network:6,recognition:5,trust:1},days:21},
  {text:'축제 대신 상가 개선에 투자한다.',cost:100,delta:{development:7,admin:3,trust:-2},days:20},
  {text:'올해 축제는 취소한다.',delta:{trust:-6,정치자금:35},days:7}
 ]},
 {id:'water',title:'노후 수도관 문제',body:'마을 일부 가구에서 수돗물 수압 저하가 발생했습니다.',choices:[
  {text:'마을 공동 급수로를 확보하고 수도사업소에 긴급 복구를 요청한다.',cost:125,delta:{trust:9,admin:3,development:4},days:12,flag:'water_fixed'},
  {text:'전문가에게 원인을 진단받는다.',cost:35,delta:{admin:8,trust:2},days:12},
  {text:'군청의 협력을 이끌어 낸다.',delta:{network:8,trust:4},days:18},
  {text:'주민들과 단계별 복구안을 마련한다.',cost:60,delta:{trust:5,organization:4,development:2},days:20},
  {text:'급수차가 필요한 집을 파악해 임시 급수부터 지원한다.',cost:20,delta:{trust:-3},days:6}
 ]},
 {id:'school',title:'통학버스 요구',body:'학생 수가 적어 통학버스가 줄어들 위기에 처했습니다.',choices:[
  {text:'마을 기금으로 교통을 지원한다.',cost:90,delta:{trust:8,development:3},days:15,flag:'school_bus'},
  {text:'교육청과 공동 해결을 추진한다.',delta:{network:7,admin:5,trust:4},days:18},
  {text:'주민 차량 봉사팀을 조직한다.',delta:{organization:6,trust:5},days:12},
  {text:'정확한 수요 조사를 실시한다.',cost:20,delta:{admin:6,trust:2},days:14},
  {text:'감차 결정을 마을에서 바꾸기 어렵다고 알리고 군청에 민원을 전달한다.',delta:{trust:-7},days:7}
 ]},
 {id:'farms',title:'농산물 가격 폭락',body:'지역 특산물 가격이 하락해 농가가 어려움을 겪습니다.',choices:[
  {text:'직거래 장터를 개설한다.',cost:85,delta:{trust:6,development:6,recognition:4},days:20,flag:'farm_market'},
  {text:'농협과 판로 협상을 추진한다.',delta:{network:7,admin:4,trust:3},days:15},
  {text:'농가 홍보 캠페인을 진행한다.',cost:45,delta:{recognition:7,trust:3},days:12},
  {text:'장기 유통 개선 계획을 세운다.',cost:35,delta:{admin:7,development:4},days:24},
  {text:'시장 가격 회복을 기다린다.',delta:{trust:-8},days:10}
 ]},
 {id:'rumor',title:'라이벌의 공개 비판',body:'차기 군수 선거를 준비하는 강태산이 마을 운영 성과를 공개적으로 비판했습니다.',choices:[
  {text:'사업 성과와 예산 내역을 공개한다.',delta:{trust:7,recognition:4,admin:3},days:7,flag:'transparent'},
  {text:'공개 토론을 제안한다.',delta:{recognition:8,network:2,trust:2},days:10},
  {text:'직접 주민 간담회를 연다.',delta:{trust:6,organization:3},days:9},
  {text:'참모와 사실관계부터 검증한다.',delta:{admin:7,trust:1},days:9},
  {text:'비판에 대응하지 않는다.',delta:{recognition:-4,trust:-4},days:4}
 ]},
 {id:'volunteer',title:'청년 활동가의 제안',body:'청년 활동가가 마을 문제를 함께 해결할 작은 조직을 만들자고 제안합니다.',choices:[
  {text:'정식 마을 협력팀을 만든다.',cost:75,delta:{organization:10,trust:4},days:14,flag:'youth_team'},
  {text:'청년 대표를 정책 자문으로 위촉한다.',delta:{admin:5,organization:6},days:12},
  {text:'군 단위 주민 네트워크를 연결한다.',delta:{network:8,organization:3},days:15},
  {text:'소규모 시범 프로젝트로 시작한다.',cost:30,delta:{trust:3,organization:5},days:10},
  {text:'현 조직만 유지한다.',delta:{organization:-4},days:5}
 ]},
 {id:'clinic',title:'보건 진료소 이전 계획',body:'군청이 마을 보건 진료소를 다른 곳으로 이전하는 방안을 검토 중입니다.',choices:[
  {text:'이전 반대 주민 서명운동을 시작한다.',delta:{trust:7,organization:5,network:-3},days:14},
  {text:'군청과 공동 운영안을 협의한다.',delta:{network:8,admin:6,trust:3},days:20,flag:'clinic_deal'},
  {text:'이동 진료 서비스 예산을 편성한다.',cost:95,delta:{trust:8,development:4},days:16},
  {text:'진료 이용 실태를 조사한다.',cost:15,delta:{admin:5,trust:2},days:12},
  {text:'군청의 결정을 따른다.',delta:{trust:-9,network:3},days:6}
 ]},
 {id:'flood',title:'집중호우 피해',body:'집중호우로 농로와 창고 일부가 손상됐습니다. 복구 순서를 결정해야 합니다.',choices:[
  {text:'취약 가구의 피해부터 복구한다.',cost:115,delta:{trust:9,admin:3},days:16,flag:'flood_help'},
  {text:'군청 재난 예산을 신속히 요청한다.',delta:{network:9,trust:3},days:19},
  {text:'복구 자원봉사단을 운영한다.',delta:{organization:9,trust:5},days:14},
  {text:'안전 점검 및 복구 우선순위를 정한다.',cost:30,delta:{admin:8,development:2},days:13},
  {text:'피해를 개별적으로 해결하도록 한다.',delta:{trust:-11},days:5}
 ]}
 ,{id:'company',title:'기업 유치 제안',body:'새 기업이 마을에 생산시설을 만들겠다고 제안합니다. 일자리 기대가 크지만 기업의 실체는 아직 충분히 검증되지 않았습니다.',choices:[
  {text:'빠른 기업 유치에 투자한다.',cost:170,delta:{trust:8,development:10,recognition:4}},
  {text:'기업 실사 후 단계적으로 지원한다.',cost:70,delta:{admin:7,development:5,trust:2}},
  {text:'군청과 공동으로 적격성 심사한다.',cost:35,delta:{network:6,admin:6}},
  {text:'주민 공청회를 먼저 개최한다.',cost:20,delta:{trust:4,admin:3}},
  {text:'당장은 기업 유치를 보류한다.',delta:{trust:-3,development:-2}}
 ]},
 {id:'poultry',title:'양계장 확대 지원',body:'지역 농가에서 양계장 확대를 위한 보조금을 요청합니다. 생산량은 늘겠지만 방역과 수익 위험도 검토해야 합니다.',choices:[
  {text:'신속히 대규모 지원금을 편성한다.',cost:150,delta:{trust:7,development:9}},
  {text:'방역 검토 후 소규모로 지원한다.',cost:65,delta:{admin:6,development:4,trust:2}},
  {text:'수의 전문가에게 위험 평가를 맡긴다.',cost:35,delta:{admin:7,trust:2}},
  {text:'농가 협동조합을 조직해 지원한다.',cost:85,delta:{organization:5,development:5}},
  {text:'사업 확대를 일단 보류한다.',delta:{trust:-4}}
 ]}
 ,{id:'solar_panel',title:'마을회관 태양광 설치 논란',body:'전기요금 절감을 위해 마을회관 지붕에 태양광 패널을 설치하자는 의견과 경관·소음 우려가 맞섭니다.',choices:[
  {text:'주민 협동 방식으로 소형 설비를 먼저 시범 설치한다.',cost:85,delta:{development:5,trust:5,admin:3},days:16},
  {text:'보조금 공모에 지원해 예산을 아낀다.',delta:{network:6,admin:5,trust:2},days:20},
  {text:'반대 주민과 현장 설명회를 열어 절충안을 찾는다.',cost:25,delta:{trust:6,organization:4},days:12},
  {text:'초기 비용이 크니 전등 LED 교체부터 진행한다.',cost:45,delta:{admin:5,development:3,trust:3},days:14},
  {text:'주민 갈등을 피하기 위해 안건을 접는다.',delta:{trust:-5,organization:-2},days:6}
 ]},
 {id:'wild_boar',title:'멧돼지 출몰과 농작물 피해',body:'산기슭 농가에 멧돼지가 내려와 밭을 헤집어 놓으면서 농민들의 불안과 분노가 커지고 있습니다.',choices:[
  {text:'유해야생동물 포획단과 합동 야간 순찰을 편성한다.',cost:55,delta:{crisis:6,trust:6,organization:3},days:12},
  {text:'피해 농가 경계에 전기·철선 울타리 자재를 지원한다.',cost:110,delta:{trust:8,development:5},days:18},
  {text:'군청에 피해 조사와 보상 대책을 긴급 건의한다.',delta:{network:7,admin:4,trust:3},days:15},
  {text:'마을 방송과 순찰로 주민 안전 수칙을 집중 안내한다.',cost:15,delta:{admin:5,trust:3},days:8},
  {text:'개별 농가에서 알아서 방제하도록 안내한다.',delta:{trust:-8,network:-2},days:5}
 ]},
 {id:'parking_dispute',title:'경로당 앞 주차 갈등',body:'경로당과 마을회관 앞 공터 주차 문제를 두고 어르신들과 방문객·주민 사이에 실랑이가 잦아졌습니다.',choices:[
  {text:'어르신 우선 구역과 일반 구역을 명확히 구분해 정비한다.',cost:40,delta:{trust:6,admin:5},days:10},
  {text:'인근 공터 소유주와 협의해 임시 주차 공간을 확보한다.',delta:{network:6,development:3,trust:4},days:16},
  {text:'이장이 직접 중재해 주차 예절 약속을 이끌어낸다.',delta:{trust:5,organization:4},days:9},
  {text:'주차 단속 안내판을 세우고 질서 계도를 강화한다.',cost:25,delta:{admin:5,trust:1},days:8},
  {text:'당장 급한 불이 아니라며 개입을 미룬다.',delta:{trust:-5,organization:-2},days:5}
 ]},
 {id:'village_archive',title:'마을 역사 기록물 정리 제안',body:'오래된 마을 회계장부와 사진, 행사 기록이 창고에 쌓여 훼손될 우려가 있다는 제보가 들어왔습니다.',choices:[
  {text:'청년회·주민들과 함께 마을 기록물 정리팀을 꾸린다.',cost:45,delta:{organization:6,trust:5,recognition:3},days:15},
  {text:'디지털 스캔과 보관함 마련에 예산을 투입한다.',cost:80,delta:{admin:7,development:3,trust:4},days:18},
  {text:'향토사학자·문화원 자문을 받아 전시회를 연다.',cost:60,delta:{network:5,recognition:5,trust:4},days:16},
  {text:'주요 공문과 회계 자료만 우선 분류해 보관한다.',cost:20,delta:{admin:5,trust:2},days:9},
  {text:'당장 시급한 일이 아니라며 미룬다.',delta:{trust:-3},days:5}
 ]},
 {id:'bus_stop_shelter',title:'한파·폭염 버스정류장 쉼터 요청',body:'등하교 학생과 어르신들이 버스를 기다릴 때 바람과 햇볕을 피할 쉼터가 필요하다는 목소리가 높습니다.',choices:[
  {text:'단열·차양 기능을 갖춘 쉼터를 설치한다.',cost:120,delta:{trust:8,development:6,admin:3},days:20},
  {text:'지역 목수·주민 재능기부로 간이 쉼터를 만든다.',cost:50,delta:{organization:7,trust:6},days:14},
  {text:'군 교통과와 협의해 정류장 시설 개선을 추진한다.',delta:{network:7,admin:5,trust:3},days:18},
  {text:'우선 벤치 수리와 주변 환경 정비부터 진행한다.',cost:30,delta:{admin:4,trust:3},days:10},
  {text:'예산 부족을 이유로 다음 해로 넘긴다.',delta:{trust:-6},days:5}
 ]},
 {id:'folk_game_day',title:'주민 화합 윷놀이·체육대회 제안',body:'마을 공동체 분위기를 살리기 위해 계절 행사를 열어 주민들이 어울릴 자리를 만들자는 제안이 나왔습니다.',choices:[
  {text:'전 세대가 참여하는 마을 화합 행사를 연다.',cost:95,delta:{trust:7,organization:6,recognition:4},days:15},
  {text:'먹거리 부담을 줄인 알뜰 동네 잔치로 진행한다.',cost:45,delta:{trust:6,organization:4},days:11},
  {text:'새마을·부녀회·청년회와 역할을 나눠 공동 주관한다.',cost:55,delta:{organization:7,network:4,trust:4},days:14},
  {text:'어르신 건강 체조와 다과 자리로 소박하게 연다.',cost:35,delta:{trust:5,admin:2},days:9},
  {text:'올해 행사는 생략한다.',delta:{trust:-4,정치자금:20},days:5}
 ]}
 ,{id:'illegal_dumping',title:'외지 차량 쓰레기 불법 투기',body:'밤사이 외지 화물차가 마을 입구 공터에 폐기물을 무단 투기하고 달아나 악취와 민원이 빗발치고 있습니다.',choices:[
  {text:'CCTV 설치와 집중 감시 조를 편성해 재발을 막는다.',cost:90,delta:{admin:6,trust:6,development:3},days:14},
  {text:'주민들과 환경 정화 활동을 열고 투기 단속을 강화한다.',cost:35,delta:{organization:7,trust:6},days:10},
  {text:'군청 환경과에 수거 지원과 과태료 부과를 요청한다.',delta:{network:7,admin:4,trust:3},days:16},
  {text:'경고 현수막과 차단봉부터 신속히 설치한다.',cost:45,delta:{admin:5,trust:3},days:9},
  {text:'당장 치울 인력이 없다며 방치한다.',delta:{trust:-8,development:-3},days:5}
 ]},
 {id:'stray_dogs',title:'유기견 무리 출몰 민원',body:'주인을 잃은 유기견들이 무리를 지어 골목과 농가를 돌아다니면서 아이들과 어르신들의 불안이 커지고 있습니다.',choices:[
  {text:'동물보호센터와 연계해 포획 및 보호 조치를 진행한다.',cost:40,delta:{network:6,trust:6,admin:4},days:12},
  {text:'등하교 시간대 주민 순찰대를 운영해 안전을 지킨다.',cost:25,delta:{organization:6,trust:5,crisis:3},days:10},
  {text:'임시 보호 공간을 마련하고 입양 홍보를 돕는다.',cost:75,delta:{trust:7,personality:4},days:16},
  {text:'마을 방송으로 외출 시 주의사항을 집중 안내한다.',cost:10,delta:{admin:4,trust:2},days:7},
  {text:'민원을 대수롭지 않게 여기고 대응을 미룬다.',delta:{trust:-7,crisis:-3},days:5}
 ]},
 {id:'irrigation_conflict',title:'가뭄기 농업용수 배분 갈등',body:'비 소식이 끊기면서 저수지 용수 공급 순서를 두고 윗마을 논농가와 아랫마을 밭농가 사이에 언성이 높아졌습니다.',choices:[
  {text:'작물별 피해도를 조사해 공정한 순번 배수표를 만든다.',cost:30,delta:{admin:8,trust:6,leadership:4},days:12},
  {text:'양수기와 임시 관수 장비를 긴급 대여해 지원한다.',cost:125,delta:{trust:9,development:5,crisis:4},days:15},
  {text:'농어촌공사와 군청에 긴급 급수 지원을 요청한다.',delta:{network:8,trust:4,admin:3},days:18},
  {text:'농가 대표들을 모아 상생 물나눔 합의를 중재한다.',delta:{organization:6,trust:6},days:10},
  {text:'농가끼리 알아서 해결하라며 개입하지 않는다.',delta:{trust:-9,organization:-4},days:5}
 ]},
 {id:'empty_house_renovation',title:'빈집 정비 및 귀촌인 유치',body:'마을 곳곳의 방치된 빈집을 수리해 청년·귀촌 가구에게 임대하자는 제안이 들어왔습니다.',choices:[
  {text:'빈집 리모델링 시범 사업을 추진해 귀촌인을 맞이한다.',cost:135,delta:{development:8,trust:5,recognition:4},days:22},
  {text:'집주인과 귀촌 희망자를 연결하는 중개 창구를 연다.',cost:25,delta:{network:6,admin:5,trust:4},days:14},
  {text:'붕괴 위험이 있는 폐가 철거와 안전 정비부터 한다.',cost:80,delta:{admin:6,development:4,trust:5},days:16},
  {text:'주민 간담회를 열어 외지인 유입 기준을 먼저 정한다.',cost:20,delta:{organization:5,trust:3},days:11},
  {text:'사유재산 문제라며 마을 차원의 관여를 접는다.',delta:{development:-3,trust:-3},days:5}
 ]},
 {id:'direct_delivery_coop',title:'마을 공동 택배·장보기 서비스',body:'거동이 불편한 어르신들이 읍내까지 장을 보러 나가기 힘들어하자 마을 공동 배달망을 만들자는 의견이 나왔습니다.',choices:[
  {text:'청년회·부녀회와 연계한 주 2회 장보기 대행단을 운영한다.',cost:65,delta:{trust:8,organization:6},days:14},
  {text:'읍내 마트·약국과 협약해 마을 정기 배송을 유치한다.',cost:45,delta:{network:7,trust:6,development:3},days:16},
  {text:'마을회관에 공동 물품 보관함과 무인 접수대를 설치한다.',cost:95,delta:{development:6,admin:5,trust:4},days:18},
  {text:'독거 가구 중심으로 시범 운영한 뒤 대상을 넓힌다.',cost:35,delta:{admin:5,trust:4},days:12},
  {text:'운영 인력이 부족하다며 제안을 반려한다.',delta:{trust:-6},days:5}
 ]},
 {id:'night_streetlight',title:'어두운 골목길 가로등 증설 요구',body:'해가 지면 마을 안길이 너무 어두워 밤길 보행이 위험하고 방범이 걱정된다는 주민 민원이 접수됐습니다.',choices:[
  {text:'위험 구간을 전수조사해 LED 가로등을 일괄 증설한다.',cost:115,delta:{trust:8,development:6,admin:3},days:18},
  {text:'태양광 센서등을 주요 골목과 계단에 우선 부착한다.',cost:55,delta:{trust:6,development:4},days:12},
  {text:'군청 안전총괄과에 방범등 설치 예산을 신청한다.',delta:{network:7,admin:4,trust:3},days:17},
  {text:'야간 자율방범 순찰을 병행하며 취약 지점을 점검한다.',cost:25,delta:{organization:6,crisis:4,trust:4},days:10},
  {text:'전기요금 부담을 이유로 설치를 미룬다.',delta:{trust:-7},days:5}
 ]}
];
// v0.6 patch applied

// V07_PROFILE: 게임 설정용 가상 금융·가족·인물 시스템
export const investOptions=[
 {id:'savings',name:'정기 저축',risk:'낮음',detail:'원금 변동 없이 주마다 작은 이자',min:500},
 {id:'bonds',name:'채권 투자',risk:'낮음',detail:'수익이 작지만 가격 변동이 적음',min:1000},
 {id:'estate',name:'부동산 투자',risk:'중간',detail:'큰 수익 또는 가격 하락 가능',min:3000},
 {id:'stocks',name:'주식 투자',risk:'높음',detail:'주마다 수익률이 크게 달라짐',min:1000},
 {id:'crypto',name:'코인 투자',risk:'매우 높음',detail:'급등락이 발생할 수 있는 가상 자산',min:500},
 {id:'business',name:'사업 출자',risk:'높음',detail:'지역 경제 영향과 사업 손익 반영',min:2000}
];
export const CORE_POLITICAL_ROLES_V20=['비서실장','총무','행정담당관','기획담당관','정책담당관','재무담당관','홍보담당관','현장담당관'];
export const mayorRoles=CORE_POLITICAL_ROLES_V20;
export const villageRoles=CORE_POLITICAL_ROLES_V20;
const candidatePool={
 '총무':[['김민재',42,'남','군청 회계 보조 경력','세밀함'],['한유진',38,'여','마을회관 사무 담당','실무형'],['정세훈',51,'남','농협 총무팀 근무','책임감'],['최은별',34,'여','회계사무소 경력','꼼꼼함']],
 '새마을지도자':[['박춘배',58,'남','방역업체 직원','현장형'],['이동석',47,'남','농기계 수리 경력','추진력'],['장소연',45,'여','마을 환경개선 봉사자','협동심'],['최태수',62,'남','지역공동체 사업 참여','성실함']],
 '부녀회장':[['구명숙',70,'여','마을 급식 봉사 12년','적극적'],['윤혜자',56,'여','주민 모임 운영','친화력'],['서지연',44,'여','지역 돌봄 프로그램 담당','배려심'],['배은정',63,'여','생활개선회 활동','조정력']],
 '노인회장':[['오병수',73,'남','전직 교장','신망'],['홍영식',68,'남','농촌지도자 활동','경험'],['문정희',69,'여','경로당 운영위원','소통력'],['신기철',75,'남','전직 이장','연륜']],
 '청년회장':[['이준호',29,'남','청년 창업센터 운영','활력'],['강소민',31,'여','지역 축제 기획','기획력'],['나동현',36,'남','청년 농업인','실행력'],['정하린',27,'여','청년 봉사단 활동','친화력']],
 '마을감사':[['백승호',49,'남','전직 감사팀 직원','원칙적'],['송지혜',41,'여','세무 사무소 근무','분석력'],['유동필',57,'남','공공기관 회계 경력','신중함'],['임보라',46,'여','법률 사무직 경력','정직함']],
 '부군수':[['김도윤',57,'남','행정국장 경력','조정력']],
 '기획예산담당관':[['윤소영',48,'여','예산편성 경력','분석력']],
 '감사법무담당관':[['이한석',52,'남','공직감사 경력','원칙주의']],
 '비서실장':[['문서진',39,'여','정무보좌 경력','소통력']],
 '행정복지국장':[['차명진',55,'남','복지행정 경력','기획력']],
 '경제산업국장':[['박지우',46,'여','산업지원 경력','실행력']],
 '안전건설국장':[['조현태',51,'남','재난안전 경력','위기대응']],
 '보건소장':[['황유나',49,'여','공공보건 경력','전문성']],
 '농업기술센터소장':[['임상호',54,'남','농업기술 지도 경력','현장형']],
 '홍보담당관':[['김예린',37,'여','군정 홍보 경력','소통력']],
 '범죄조직':[['곽진호',54,'남','지역 범죄조직 두목(가상 인물)','위험'],['조태근',46,'남','폭력조직 핵심 인물(가상 인물)','야망']]
};
export function v07Ready(g){return !g.event&&!g.outcome&&!g.result&&!g.ended;}
export function v07Normalize(g){
 if(!g)return g;
 const mkey=`${g.date.year}-${g.date.month}`;
 return {...g,portfolio:g.portfolio||{},family:{relationship:'미혼',partner:null,partnerDetail:null,children:0,childList:[],parentHealth:'양호',bond:55,...(g.family||{})},roster:g.roster||{},candidates:g.candidates||{},recruitMonth:g.recruitMonth||mkey,recruitRefreshes:g.recruitMonth===mkey?(g.recruitRefreshes||0):0,risk:Math.max(0,g.risk||0)};
}
function v07Add(g,text,important=false){return [{date:dateLabel(g.date),text,important},...(g.history||[])].slice(0,200);}
function v07Candidate(role,index){
 const arr=candidatePool[role]||candidatePool['총무'];
 const x=[...arr[((index%arr.length)+arr.length)%arr.length]]; if(arr.length===1 && index>0)x[0]=["김유진","박민서","이정우","최하린"][index%4];
 return {id:`${role}-${index}`,role,name:x[0],age:x[1],gender:x[2],career:x[3],trait:x[4],skill:45+(index*13%35),loyalty:40+(index*17%42),portrait:null};
}
export function v07CandidateFor(g,role){
 const p=v07Normalize(g);const idx=p.candidates[role]??0;
 return v07Candidate(role,idx);
}
export function v07Refresh(g,role){
 if(!v07Ready(g))return g;
 const p=v07Normalize(g);const month=`${p.date.year}-${p.date.month}`;
 const count=p.recruitMonth===month?p.recruitRefreshes:0;
 if(count>=3)return {...p,notice:'이번 달 후보 교체 기회 3회를 모두 사용했습니다.'};
 if(p.roster[role])return {...p,notice:'이미 임명된 자리입니다.'};
 return {...p,candidates:{...p.candidates,[role]:(p.candidates[role]??0)+1},recruitMonth:month,recruitRefreshes:count+1,notice:`${role} 후보를 교체했습니다. 이번 달 남은 횟수 ${2-count}회`};
}
export function v07Recruit(g,role){
 if(!v07Ready(g))return g;
 const p=v07Normalize(g);if(p.roster[role])return {...p,notice:'이미 임명된 자리입니다.'};
 const candidate=v07CandidateFor(p,role);
 const cost=role==='범죄조직'?2000:400;
 if(p.stats.privateMoney<cost)return {...p,notice:'임명에 필요한 개인 재산이 부족합니다.'};
 const roster={...p.roster,[role]:candidate};
 const effects=role==='범죄조직'?{morality:-8,stress:6}:{organization:3,network:2};
 const n={...p,roster,stats:applyDelta(p.stats,{privateMoney:-cost,...effects}),risk:role==='범죄조직'?p.risk+25:p.risk};
 n.history=v07Add(n,`[조직] ${candidate.name}(${candidate.age}세)를 ${role} 직책에 임명 · 개인 재산 -${cost}만 원 · ${deltaSummary(effects)}`);
 return n;
}
export function v07Invest(g,id,amount){
 if(!v07Ready(g))return g;
 const opt=investOptions.find(x=>x.id===id);
 const cash=Number(amount);if(!opt||!Number.isFinite(cash)||cash<opt.min||!Number.isInteger(cash))return {...g,notice:'투자 금액을 확인하세요.'};
 const p=v07Normalize(g);if(p.stats.privateMoney<cash)return {...g,notice:'개인 재산이 부족합니다.'};
 const n={...p,portfolio:{...p.portfolio,[id]:Math.round(((p.portfolio||{})[id]||0)+cash)},stats:applyDelta(p.stats,{privateMoney:-cash})};
 n.history=v07Add(n,`[재산] ${opt.name} ${fmt(cash)}만 원 투자 · 현금 -${fmt(cash)}만 원`);
 return n;
}
export function v07Withdraw(g,id){
 if(!v07Ready(g))return g;
 const p=v07Normalize(g),amount=Math.round((p.portfolio||{})[id]||0);
 if(!amount)return {...g,notice:'회수할 투자 금액이 없습니다.'};
 const n={...p,portfolio:{...p.portfolio,[id]:0},stats:applyDelta(p.stats,{privateMoney:amount})};
 n.history=v07Add(n,`[재산] ${investOptions.find(x=>x.id===id)?.name} 회수 · 현금 +${fmt(amount)}만 원`);
 return n;
}
export function v07InvestWeek(g){
 const p=v07Normalize(g),portfolio={...p.portfolio};let major=null;
 for(const opt of investOptions){
  const value=portfolio[opt.id]||0;if(!value)continue;
  const spread={savings:[0.001,0.002],bonds:[-0.015,0.021],estate:[-0.055,0.06],stocks:[-0.095,0.105],crypto:[-0.22,0.24],business:[-0.12,0.13]}[opt.id];
  const pct=spread[0]+Math.random()*(spread[1]-spread[0]);
  portfolio[opt.id]=Math.max(0,Math.round(value*(1+pct)));
  if(Math.abs(pct)>.21&&value>=100&&((p.elapsedDays||0)-(p.lastMajorIncidentDayV13??-999)>=28))major=`[중대뉴스] ${opt.name} 가격 급변 · 투자 평가액 ${pct>=0?'+':''}${Math.round(pct*100)}%`; 
 }
 const n={...p,portfolio};if(major){n.history=v07Add(n,major,true);n.lastMajorIncidentDayV13=p.elapsedDays||0;}return n;
}
const familyActivityOptions=[
 ['함께 집안일 정리',0,'any'],
 ['배우자와 대화',0,'married',{personality:2}],
 ['자녀에게 책 읽어주기',0,'child'],
 ['부모님께 안부 전화',0,'parents'],
 ['연인과 동네 산책',0,'dating'],
 ['동네 산책과 차 한 잔',5,'any'],
 ['배우자와 시장 구경',5,'married'],
 ['가족 식사',10,'any',{health:2}],
 ['자녀와 시간 보내기',10,'child',{personality:3}],
 ['연인과 데이트',15,'dating',{charm:2}],
 ['자녀와 공원 나들이',18,'child',{charm:1,sense:2}],
 ['부모님 방문',20,'parents',{personality:2}],
 ['가족과 공연 관람',20,'any'],
 ['배우자와 저녁 외식',25,'married'],
 ['부모님과 근교 나들이',30,'parents'],
 ['연인과 당일치기 여행',30,'dating'],
 ['자녀 학습·취미 지원',30,'child',{intelligence:2,personality:2}],
 ['가족과 주말 근교 여행',45,'any'],
 ['자녀와 가족 여행',60,'child',{health:2,energy:2}]
];
function familyActivityEffects(cost){
 if(cost>=60)return {bond:18,stress:-28};
 if(cost>=45)return {bond:16,stress:-25};
 if(cost>=25)return {bond:13,stress:-21};
 if(cost>=15)return {bond:10,stress:-16};
 if(cost>=5)return {bond:8,stress:-12};
 return {bond:6,stress:-8};
}
export const familyActivities=familyActivityOptions.map(([name,cost,requires,delta={}])=>{
 const {bond,stress}=familyActivityEffects(cost);
 return {name,cost,requires,bond,delta:{...delta,stress}};
});
export function canUseFamilyActivity(g,activity){
 const family=g.family||{};
 switch(activity.requires){
  case 'parents': return !/사망|별세/.test(family.parentHealth||'');
  case 'dating': return ['연애','만남 중'].includes(family.relationship);
  case 'married': return family.relationship==='기혼';
  case 'child': return (family.children||0)>0||Boolean(family.childList?.length);
  default: return true;
 }
}
export function v07FamilyActivity(g,a){
 if(!v07Ready(g))return g;
 const p=v07Normalize(g);if(p.stats.privateMoney<a.cost)return {...p,notice:'개인 재산이 부족합니다.'};
 const n={...p,stats:applyDelta(p.stats,{...a.delta,privateMoney:-a.cost,pride:1,dignity:1,sense:1,credibility:1,morality:1,personality:1,charm:1}),family:{...p.family,bond:clamp(p.family.bond+(a.bond??10))}};
 n.history=v07Add(n,`[가족] ${a.name} · ${a.cost?'개인 재산 -'+a.cost+'만 원':'무료'} · 가족 유대 +${n.family.bond-p.family.bond} · 스트레스 ${n.stats.stress-p.stats.stress}`);return n;
}
export const mediaActions=[
 {id:'profile',name:'지역 홍보 광고',cost:700,delta:{recognition:4,charm:1},description:'지역 활동을 알리는 공개 홍보'},
 {id:'interview',name:'언론 인터뷰',cost:250,delta:{recognition:3,credibility:3},description:'기자와 정책을 설명하는 인터뷰'},
 {id:'briefing',name:'성과 브리핑',cost:300,delta:{credibility:3,admin:2},description:'정책 자료와 사업 성과 공개'},
];
function mediaBaseV13(g,action){
 if(!v07Ready(g))return g;
 if(g.stats.privateMoney<action.cost)return {...g,notice:'개인 재산이 부족합니다.'};
 let effects={...action.delta,privateMoney:-action.cost};let risk=g.risk||0,important=false;
 if(action.id==='lobby'){if(Math.random()<.35){effects={...effects,credibility:-10};important=true;}}
 const n={...g,stats:applyDelta(g.stats,effects),risk};
 n.history=v07Add(n,`${important?'[중대뉴스]':'[언론]'} ${action.name}${important?' 관련 의혹이 불거졌습니다.':''} · 개인 재산 -${action.cost}만 원 · ${deltaSummary(effects)}`,important);
 if(important)n.outcome={title:'언론 로비 논란',message:'언론사에 부적절한 영향력을 행사하려 했다는 의혹이 알려졌습니다.',special:true,extra:'신뢰도 -10'};
 return n;
}
export const corruptionActions=[
 {id:'bribe',name:'뇌물',description:'부정한 이익을 노리는 고위험 선택',cost:1000,delta:{morality:-10,stress:6},risk:20},
 {id:'slush',name:'비자금',description:'불투명한 자금과 관련된 정치적 위험',cost:800,delta:{morality:-8,stress:5},risk:15},
 {id:'gang',name:'범죄조직',description:'영입된 위험 인물과의 관계가 가져오는 후폭풍',cost:1200,delta:{morality:-12,stress:12},risk:25}
];
function corruptionBaseV13(g,a){
 if(!v07Ready(g))return g;
 const p=v07Normalize(g);
 if(a.id==='gang'&&!p.roster['범죄조직'])return {...p,notice:'범죄조직 관련 인물이 등용되지 않았습니다.'};
 if(p.stats.privateMoney<a.cost)return {...p,notice:'개인 재산이 부족합니다.'};
 const exposed=Math.random()<Math.min(.65,.18+((p.risk||0)+a.risk)/250);
 const delta={...a.delta,privateMoney:-a.cost,...(exposed?{credibility:-18,stress:15}:{})};
 const n={...p,risk:Math.max(0,p.risk+a.risk),stats:applyDelta(p.stats,delta)};
 n.history=v07Add(n,`[${exposed?'중대뉴스':'비밀 기록'}] ${a.name} 관련 선택 · 개인 재산 -${a.cost}만 원 · ${deltaSummary(delta)}`,exposed);
 if(exposed)n.outcome={title:`${a.name} 관련 의혹 폭로`,message:'불법·부정행위 의혹으로 정치적 파장이 커지고 있습니다.',special:true,extra:'신뢰도 -18 · 스트레스 +15'};
 return n;
}
const v07FamilyEvents=[
 {id:'family_meet',title:'새로운 인연',body:'지역 행사에서 마음이 통하는 사람을 만났습니다. 앞으로의 관계를 어떻게 할까요?',condition:g=>v07Normalize(g).family.relationship==='미혼',choices:[
  {text:'다시 만나 관계를 발전시킨다.',delta:{charm:3,stress:-3},family:{relationship:'연애',partner:'서하늘'}},
  {text:'친구로 천천히 알아간다.',delta:{personality:3},family:{relationship:'연애',partner:'서하늘'}},
  {text:'정치 활동에 집중한다.',delta:{intelligence:3}},
  {text:'만남을 정중히 미룬다.',delta:{stress:-2}},
  {text:'관계를 시작하지 않는다.',delta:{pride:2}}]},
 {id:'family_marriage',title:'결혼에 대한 고민',body:'연인과 미래에 관한 대화를 나눴습니다. 결혼을 생각해 볼 시기입니다.',condition:g=>v07Normalize(g).family.relationship==='연애',choices:[
  {text:'함께 결혼을 준비한다.',delta:{stress:-3,charm:2},family:{relationship:'기혼'}},
  {text:'소박한 결혼식을 계획한다.',delta:{personality:3},family:{relationship:'기혼'}},
  {text:'당분간 연애를 이어간다.',delta:{stress:-2}},
  {text:'서로의 목표를 먼저 조율한다.',delta:{sense:3}},
  {text:'결혼 결정을 미룬다.',delta:{pride:2}}]},
 {id:'family_child',title:'가족계획',body:'배우자와 자녀 및 가족의 미래에 대해 이야기를 나눴습니다.',condition:g=>v07Normalize(g).family.relationship==='기혼'&&v07Normalize(g).family.children<3,choices:[
  {text:'자녀를 맞이할 준비를 한다.',delta:{stress:4,personality:3},family:{addChild:true}},
  {text:'가족계획을 함께 세운다.',delta:{sense:4}},
  {text:'생활 기반을 먼저 다진다.',delta:{intelligence:3}},
  {text:'충분한 시간을 두고 이야기한다.',delta:{personality:2}},
  {text:'지금은 현재 가족에 집중한다.',delta:{stress:-2}}]},
 {id:'family_parent',title:'부모님의 건강 문제',body:'부모님의 건강이 나빠졌다는 연락을 받았습니다. 가족과 정치 일정 사이에서 결정을 내려야 합니다.',condition:g=>true,choices:[
  {text:'일정을 조정해 병원에 동행한다.',delta:{stress:3,personality:5},cost:30,family:{parentHealth:'회복 중'}},
  {text:'필요한 진료비를 지원한다.',delta:{morality:3},cost:65,family:{parentHealth:'회복 중'}},
  {text:'가족들과 돌봄 계획을 만든다.',delta:{sense:4,stress:-2},family:{parentHealth:'관리 중'}},
  {text:'안부를 자주 확인한다.',delta:{personality:2},family:{parentHealth:'관리 중'}},
  {text:'우선 정치 일정을 계속한다.',delta:{stress:6,personality:-4},family:{parentHealth:'악화'}}]}
];

export const MAJOR_DISASTER_V22={
 id:'major_disaster',title:'국가적 대재난',
 body:'초대형 자연재해와 대규모 참사가 연이어 발생했습니다. 주민의 안전과 지역 기반시설이 심각한 피해를 입었고, 행정·경제·민심 지표가 모두 흔들리고 있습니다. 지금부터의 대응이 회복의 방향을 결정합니다.',
 choices:[
  {text:'재난 대응본부를 구성하고 인력·예산을 총동원한다.',cost:900,delta:{trust:8,development:10,admin:9,crisis:10,organization:7,credibility:6,leadership:7,recognition:3,stress:5},days:35},
  {text:'취약계층 구조와 임시 주거 지원을 최우선으로 한다.',cost:600,delta:{trust:10,personality:7,morality:7,health:5,credibility:6,development:5,crisis:8},days:28},
  {text:'민관 합동 복구단과 자원봉사 체계를 구축한다.',cost:350,delta:{organization:10,network:8,trust:6,development:6,leadership:5,stamina:-2},days:30},
  {text:'전문가 조사 후 단계별 복구계획을 공개한다.',cost:220,delta:{admin:10,intelligence:7,sense:6,credibility:7,development:4,trust:3},days:24},
  {text:'복구를 외부에 맡기고 최소 대응만 한다.',cost:80,delta:{trust:-9,credibility:-8,development:-7,organization:-5,stress:8},days:12}
 ]
};

export function getCurrentEvent(g){return EVENTS.find(x=>x.id===g.event)||v07FamilyEvents.find(x=>x.id===g.event)||GAP_EVENTS_V15.find(x=>x.id===g.event)||(g.event==='major_disaster'?MAJOR_DISASTER_V22:null)||null;}
export function v07PickFamily(g){
 const relationship=g.family?.relationship;
 const extended=STAGE_EVENTS_V30.filter(e=>e.stage==='family' &&
  (e.id!=='fam_spouse_honest_talk'||['연애','기혼'].includes(relationship)) &&
  (e.id!=='fam_child_school_event'||g.family?.children>0));
 if(extended.length && (g.weeksElapsed||0)%2===0)return extended[Math.floor((g.weeksElapsed||0)/2)%extended.length].id;
 const eligible=v07FamilyEvents.filter(e=>e.condition(g));
 if(!eligible.length)return null;
 const family=v07Normalize(g).family;
 const preferred=family.relationship==='기혼'&&family.children<2?'family_child':'family_parent';
 return (eligible.find(e=>e.id===preferred)||eligible[eligible.length-1]).id;
}

export const initialGame = (player) => ({version:1,player,role:'이장',date:{year:2030,month:3,day:1},birthday:{month:3,day:1},stats:{stamina:65,intelligence:55,energy:65,pride:50,morality:55,dignity:50,personality:55,sense:50,charm:50,health:75,credibility:50,crisis:45,trust:48,development:30,organization:25,network:22,admin:30,recognition:18,leadership:30,stress:35,정치자금:4500,privateMoney:8000},history:[{date:'2030년 3월 1일',text:`${player.name} 님이 ${player.district} 이장으로 활동을 시작했습니다.`}],flags:[],handled:[],event:'first_duty',outcome:null,economyV09:true,economyV10:true,elapsedDays:0,weeksElapsed:0,phase:'village',campaignActions:0,opponent:{name:'강태산',support:45},result:null,party:null,dayProgress:0,eventsToday:2,eventsResolvedToday:0,scheduledToday:0,ended:false,risk:0});
export function getHiddenTrait(player){
 const ids=(player?.ideologies||[player?.ideology].filter(Boolean)).map(normalizeIdeology);
 const has=(...values)=>values.every(v=>ids.includes(normalizeIdeology(v)));
 const hasAny=(...sets)=>sets.some(set=>set.every(v=>ids.includes(normalizeIdeology(v))));
 const job=player?.job, blood=player?.bloodType;
 // 역사적 인물의 시대적 특징을 참고한 게임 속 비공개 시너지입니다.
 // 논란이 큰 권위주의 조합은 단기 조직 효과와 함께 신뢰·도덕성 비용을 동반합니다.
 const traits=[
  {id:'orator',blood:'A형',jobs:['예술인'],match:()=>has('전체주의','민족주의','국가주의')||has('인종주의','전체주의','군국주의'),name:'선동의 웅변가',motif:'아돌프 히틀러 모티브',context:'대중 선전과 연설을 앞세운 권위주의 정치의 역사적 사례를 참고했습니다.',effects:{recognition:22,charm:18,leadership:12,trust:12,credibility:-14,morality:-12,stress:8}},
  {id:'architect',blood:'O형',jobs:['언론인'],match:()=>has('국가주의','전체주의','군사독재주의')||has('국가주의','전체주의','군부주의'),name:'파시즘의 설계자',motif:'베니토 무솔리니 모티브',context:'국가 선전과 권력 집중을 활용한 정치 체제를 참고했습니다.',effects:{organization:24,leadership:16,admin:9,recognition:8,credibility:-12,trust:-8}},
  {id:'steel_secretary',blood:'A형',jobs:['종교인'],match:()=>has('공산주의','권위주의','전체주의'),name:'강철의 서기장',motif:'이오시프 스탈린 모티브',context:'중앙집권적 통제와 관료 조직의 역사적 사례를 참고했습니다.',effects:{organization:25,admin:20,leadership:12,credibility:-12,morality:-15,trust:-10}},
  {id:'liberation_pioneer',blood:'AB형',jobs:['법률가'],match:()=>has('자유주의','민주주의','진보주의'),name:'해방의 선구자',motif:'에이브러햄 링컨 모티브',context:'헌정 질서와 국가 통합, 위기 속 시민적 리더십을 참고했습니다.',effects:{trust:18,recognition:15,crisis:18,credibility:14,leadership:10}},
  {id:'national_hero',blood:'O형',jobs:['군인'],match:()=>has('군사독재주의','국가주의','보수주의')||has('군부주의','국가주의','보수주의'),name:'구국의 영웅',motif:'드와이트 D. 아이젠하워 모티브',context:'군 경력과 위기 관리, 전후 안정화 리더십을 참고했습니다.',effects:{leadership:18,crisis:20,organization:14,credibility:8,trust:8}},
  {id:'wall_street_player',blood:'B형',jobs:['기업가'],match:()=>has('자본주의','자유경제체제','보수주의'),name:'월가의 승부사',motif:'도널드 트럼프 모티브',context:'사업가형 대중 정치와 경제 메시지의 특징을 참고했습니다.',effects:{정치자금:2000,privateMoney:2000,development:15,recognition:12,charm:8,trust:4}},
  {id:'new_military_peak',blood:'O형',jobs:['군인'],match:()=>has('군사독재주의','권위주의','자본주의'),name:'신군부의 정점',motif:'전두환 모티브',context:'군부 권력 집중과 권위주의 통치의 역사적 사례를 참고했습니다.',effects:{organization:26,leadership:18,admin:12,trust:-18,morality:-18,credibility:-12}},
  {id:'founding_president',blood:'A형',jobs:['독립운동가','학자'],match:()=>has('자유주의','보수주의','권위주의'),name:'건국의 초대 대통령',motif:'이승만 모티브',context:'독립운동 경력과 건국 초기 국가 운영의 복합적 역사상을 참고했습니다.',effects:{recognition:18,leadership:14,admin:12,credibility:8,trust:5,morality:-5}}
 ];
 const found=traits.find(t=>t.blood===blood&&t.jobs.includes(job)&&t.match());
 return found?{...found,description:found.context}:null;
}
export function registerHallOfFameV20(g){
 if(!g||!g.ended)return {...g,notice:'정치 인생을 마친 뒤 명예의 전당에 등록할 수 있습니다.'};
 if(g.hallOfFameRegistered)return {...g,notice:'이미 명예의 전당에 등록된 기록입니다.'};
 const n={...g,hallOfFameRegistered:true,hallOfFameDate:dateLabel(g.date)};
 const secret=n.hiddenTraitSecret;
 n.history=historyAdd(n,secret?`[명예의 전당] 히든 시너지 발견 · ${secret.name} (${secret.motif})`:'[명예의 전당] 정치 인생 기록 등록 · 발견된 히든 시너지 없음',true);
 return n;
}

export function createGame(player){
 const n=initialGame(player);
 const hiddenTrait=getHiddenTrait(player);
 if(hiddenTrait){
  // 효과는 게임 시작부터 비공개로 적용하되, 이름·모티브·효과는 명예의 전당 등록 전까지 숨깁니다.
  n.hiddenTraitSecret=hiddenTrait;
  n.stats=applyDelta(n.stats,hiddenTrait.effects);
 }
 const baseJob=jobDetails.find(x=>x.id===player.job)?.bonus||{}; const jobBonus={...baseJob,...(baseJob.privateMoney?{privateMoney:baseJob.privateMoney*10}:{})};
 const bloodBonus=bloodTypes.find(x=>x.id===player.bloodType)?.bonus||{};
 n.stats=applyDelta(n.stats,jobBonus);
 n.stats=applyDelta(n.stats,bloodBonus);
 for(const id of (player.ideologies||[player.ideology])){
  const bonus=ideologyDetails.find(x=>x.id===normalizeIdeology(id))?.bonus||{};
  const detail=ideologyDetails.find(x=>x.id===normalizeIdeology(id));
   n.stats=applyDelta(n.stats,{...bonus,...(bonus.정치자금?{정치자금:detail?.fundsAlreadyScaled?bonus.정치자금:bonus.정치자금*10}:{})});
 }
 return n;
}
export const ageOf = g => 30 + g.date.year - 2030 - ((g.date.month < 3 || (g.date.month===3 && g.date.day<1)) ? 1 : 0);
const historyAdd = (g,text,important=false) => [{date:dateLabel(g.date),text,important:important||text.startsWith('[중대뉴스]')||text.startsWith('[선거 결과]')||text.startsWith('[명예의 전당]')},...g.history].slice(0,150);
export function deltaSummary(delta){
 const names={trust:'지지도',development:'지역 발전',morality:'도덕성',health:'건강',stamina:'체력',energy:'기력',intelligence:'지력',leadership:'리더십',organization:'조직력',network:'인맥',recognition:'인지도',admin:'행정력',stress:'스트레스',crisis:'위기대응력',pride:'자존심',dignity:'기품',personality:'성품',sense:'센스',charm:'매력',credibility:'신뢰도'};
 const parts=Object.entries(delta).filter(([key,value])=>names[key]&&value!==0).map(([key,value])=>`${names[key]} ${value>0?'+':''}${value}`);
 return parts.join(' · ')||'활동 내용 기록';
}
export function decidePartyOffer(g,join){
 if(g.event!=='party_offer')return g;
 const chosen=eligiblePartiesV10(g)[0];const n={...g,event:null,party:join&&chosen?chosen.id:null};
 if(join&&chosen)n.stats=applyDelta(n.stats,chosen.bonus);
 n.history=historyAdd(n,join&&chosen?'[정당] '+partyDisplayName(chosen.id)+' 가입':'[정당] 무소속 유지');
 return n;
}
export const shopItems=[
 // 기존 18개 품목은 유지하고 체력·기력·기품·자존심·건강·리더십 효과를 여러 품목에 분산했습니다.
 {name:'보양식',description:'든든한 식사로 건강과 체력, 기력을 함께 관리합니다.',cost:8,delta:{health:3,stamina:2,energy:1}},
 {name:'전통 보약',description:'건강과 기력을 보충하고 체력 회복을 돕습니다.',cost:15,delta:{health:4,energy:3,stamina:1}},
 {name:'휴식 허브차',description:'긴장과 스트레스를 완화하고 기력과 자존심을 회복합니다.',cost:1,delta:{stress:-3,energy:2,pride:1}},
 {name:'영양 도시락',description:'식사로 체력과 기력을 보충하고 건강을 관리합니다.',cost:2,delta:{stamina:3,energy:3,health:1}},
 {name:'휴식 여행권',description:'짧은 휴식 여행으로 스트레스를 낮추고 기력과 체력을 회복합니다.',cost:80,delta:{stress:-5,energy:3,stamina:1,health:1}},
 {name:'정책 전문 서적',description:'지력과 정책 분석 역량, 리더십을 높입니다.',cost:5,delta:{intelligence:2,leadership:1}},
 {name:'품격 있는 정장',description:'기품과 매력을 관리하고 자존심을 높입니다.',cost:20,delta:{dignity:3,charm:2,pride:1}},
 {name:'연설 교재',description:'리더십과 센스를 훈련하고 자신감을 높입니다.',cost:6,delta:{leadership:3,sense:1,pride:1}},
 {name:'인성 교육 강좌',description:'성품과 도덕성을 향상하고 품격을 다듬습니다.',cost:8,delta:{personality:2,morality:2,dignity:1}},
 {name:'위기관리 훈련',description:'돌발 상황에 대응하는 능력과 리더십을 높입니다.',cost:12,delta:{crisis:3,leadership:1}},
 {name:'대인관계 워크숍',description:'신뢰도와 매력, 품격을 향상합니다.',cost:10,delta:{credibility:2,charm:1,dignity:1}},
 {name:'자기계발 노트',description:'자존심과 자기관리 능력, 리더십을 높입니다.',cost:3,delta:{pride:3,leadership:1}},
 {name:'행정 실무 매뉴얼',description:'행정력과 업무 처리 능력, 리더십을 높입니다.',cost:12,delta:{admin:3,leadership:1}},
 {name:'조직 운영 교본',description:'조직력과 협업 역량, 현장 리더십을 높입니다.',cost:12,delta:{organization:3,leadership:1,stamina:1}},
 {name:'신뢰 회복 프로그램',description:'신뢰도와 대인관계 역량을 높이고 자존심을 회복합니다.',cost:12,delta:{credibility:3,pride:1}},
 {name:'어선',description:'어류, 고래류, 해초류 등 해양생물자원을 포획하는 선박 · 월 대여료 200만 원',cost:5000,delta:{},equipment:'fishingBoat',rent:200},
 {name:'포크레인',description:'토목·건설 현장에서 굴착 작업에 사용하는 중장비 · 월 대여료 150만 원',cost:3000,delta:{},equipment:'excavator',rent:150},
 {name:'지게차',description:'물류·창고 현장에서 화물을 운반하는 장비 · 월 대여료 60만 원',cost:2000,delta:{},equipment:'forklift',rent:60}
].map(item=>({...item,delta:Object.fromEntries(Object.entries(item.delta||{}).map(([key,value])=>[key,value*3]))}));

function buyItemBaseV13(g,item){
 if(g.event||g.outcome||g.result||g.ended)return g;
 if(g.stats.privateMoney<item.cost)return {...g,notice:'개인 재산이 부족합니다.'};
 const n={...g,stats:applyDelta(g.stats,{...item.delta,privateMoney:-item.cost})};
 n.history=historyAdd(n,`[상점] ${item.name} 구매 · 개인 재산 -${item.cost}만 원 · ${deltaSummary(item.delta)}`);
 n.notice=`${item.name} 구매 완료`;
 return n;
}
export const applyDelta = (stats, delta) => Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,k==='정치자금'||k==='privateMoney'?Math.max(0,v+(delta[k]||0)):clamp(v+(delta[k]||0))]));
// 하루 2.5초, 7일마다 한 번 이벤트. 타임라인은 작은 간격으로 부드럽게 이동한다.
function tickDayLegacyV11(g){
 if(!g || g.event || g.outcome || g.result || g.ended)return g;
 // 시각적 진행 막대 없이 하루씩 갱신합니다.
 const nextDate=datePlus(g.date,1);
 if(g.phase!=='president'&&ageOf({...g,date:nextDate})>=80){
  const n={...g,date:nextDate,ended:true,endingReason:'retirement',event:null,outcome:null,result:null,dayProgress:100};
  n.history=historyAdd(n,'80세에 도달하여 정치 인생이 종료됐습니다.');return n;
 }
 const recovery=bloodTypes.find(x=>x.id===g.player?.bloodType)?.dailyStressRecovery||0;
 const elapsed=(g.elapsedDays||0)+1;
 let n={...v07Normalize(g),date:nextDate,elapsedDays:elapsed,dayProgress:0,stats:applyDelta(g.stats,{stress:-recovery})};n=salaryV10(n,g.date);
 if(elapsed%4===0){
 const reports=[
  {title:'생활물가 동향',summary:'생필품 가격이 상승해 주민 부담이 커졌습니다.',delta:{development:-1}},
  {title:'농산물 거래 변화',summary:'직거래 주문이 늘어나 지역 농가의 판로가 개선됐습니다.',delta:{development:1}},
  {title:'군청 안전점검',summary:'안전 점검 결과 보완해야 할 시설이 발견됐습니다.',delta:{admin:1}},
  {title:'지역 상권 소식',summary:'상가 공동 판촉으로 지역 방문객이 늘어났습니다.',delta:{network:1}}
 ];
 const report=reports[Math.floor(elapsed/4)%reports.length];
 n={...n,stats:applyDelta(n.stats,report.delta)};
 n.history=historyAdd(n,`[지역뉴스] ${report.title} · ${report.summary} · ${deltaSummary(report.delta)}`);
 }
 if(elapsed%7===0){
  n.weeksElapsed=(g.weeksElapsed||0)+1;
  n=v07InvestWeek(n);
  // 마을 사건 10종 해결 + 지지도 40 이상일 때 선거 제안. 낙선 후 재도전은 지지도 40 이상.
  const disasterReady=(n.elapsedDays||0)-(n.lastMajorDisasterDayV22??-9999)>=365;
  const triggerDisaster=disasterReady&&Math.random()<0.003&&['village','mayor','governor','seoul','president'].includes(n.phase);
  if(triggerDisaster){
   const damage={stamina:-9,intelligence:-6,energy:-10,pride:-7,morality:-5,dignity:-5,personality:-6,sense:-6,charm:-5,health:-12,credibility:-10,crisis:-12,trust:-12,development:-14,organization:-10,network:-8,admin:-10,recognition:-7,leadership:-8,stress:14,정치자금:-250,privateMoney:-100};
   n.stats=applyDelta(n.stats,damage);
   n.event='major_disaster';
   n.lastMajorDisasterDayV22=n.elapsedDays||0;
   n.history=historyAdd(n,'[중대사건] 국가적 대재난 발생 · 주민 안전, 지역 기반시설, 민심과 행정·경제 지표가 큰 타격을 입었습니다. 신속하고 투명한 수습이 필요합니다.',true);
  }else if(n.phase==='village' && n.weeksElapsed>=3 && !n.flags.includes('party_contacted')){
   if(eligiblePartiesV10(n).length)n.event='party_offer';
   n.flags=[...n.flags,'party_contacted'];
  }else if(((n.phase==='village' && new Set(n.handled||[]).size>=10 && (n.stats.trust||0)>=40) || (n.phase==='gap' && electionCycleDueV17(n) && !electionTermSkipInfo(n)?.reason)) && n.weeksElapsed%4===2){
   n.event='election_offer';
  }else if(n.phase==='gap'){
   // 낙선 후엔 현직 행정 권한을 전제로 하는 마을 사건 대신 공백기·시민 활동 사건이 발생합니다.
   const gapPool=[...GAP_EVENTS_V15,...(Array.isArray(STAGE_EVENTS_V30)?STAGE_EVENTS_V30.filter(e=>e.stage==='gap'):[])];
   n.event=gapPool[(n.weeksElapsed||0)%gapPool.length].id;
  }else if(n.phase==='campaign' && electionRemainingV12(n)>0){
   n.event=electionRemainingV12(n)===2?'camp_final_48h_push':pickEvent(n);
  }else if(n.phase==='village'){
   n.event=n.weeksElapsed%9===0?'family_parent':(n.weeksElapsed%3===0?v07PickFamily(n):pickEvent(n));
  }
  // 실질적인 사건과 선택 결과만 뉴스에 기록합니다.
 }
 return n;
}
function pickEvent(g){
  const st = g.phase;
  const stagePool = STAGE_EVENTS_V30.filter(e => e.stage === st && e.id!=='camp_final_48h_push');
  const basePool = st === 'village' ? EVENTS.slice(1) : stagePool;
  if(!basePool.length)return null;
  const recent = new Set(g?.recentEventIdsV32 || []);
  const handled = new Set(g?.handled || []);
  const candidates = basePool.filter(e => !recent.has(e.id));
  const pool = candidates.length ? candidates : basePool;
  const fresh = pool.filter(e => !handled.has(e.id));
  const weighted = fresh.length ? [...fresh, ...fresh, ...pool] : pool;
  return (weighted[Math.floor(Math.random() * weighted.length)] || basePool[0]).id;
}
export function advance(g,days){
 let n={...g,date:datePlus(g.date,days)};
 const recovery=(bloodTypes.find(x=>x.id===g.player?.bloodType)?.dailyStressRecovery||0)*days;
 n.stats=applyDelta(g.stats,{stress:-recovery});
 if(n.phase!=='president'&&ageOf(n)>=80){n.ended=true;n.endingReason='retirement';n.history=historyAdd(n,'80세에 도달해 정치 인생을 마쳤습니다.');}
 return n;
}
// 낙선 후 다음 정기 선거는 4년 뒤에만 출마 제안을 표시합니다.
export function electionCycleDueV17(g){
 const d=g?.nextElectionDateV17;
 if(!d)return false;
 return ordinalV12(g.date)>=ordinalV12(d);
}

const shiftElectionYears = (date, years) => {
 const year = date.year + years;
 return {year, month:date.month, day:Math.min(date.day, new Date(Date.UTC(year,date.month,0)).getUTCDate())};
};
const fourYearsLaterV17 = date => shiftElectionYears(date, 4);

function remainingElectionTime(from,target){
 const totalDays=Math.max(0,ordinalV12(target)-ordinalV12(from));
 let years=Math.max(0,target.year-from.year);
 if(totalDays && ordinalV12(shiftElectionYears(from,years))>ordinalV12(target)) years--;
 const days=totalDays ? ordinalV12(target)-ordinalV12(shiftElectionYears(from,years)) : 0;
 return {totalDays,years,days};
}

// 정기 선거와 스킵은 같은 4년 일정을 사용합니다.
export function electionTermSkipInfo(g){
 if(!g || g.ended || !['gap','mayor','governor','seoul'].includes(g.phase)) return null;
 const target=g.nextElectionDateV17;
 if(!target) return null;
 const from=g.date;
 const {totalDays,years,days}=remainingElectionTime(from,target);
 const election=nextElectionTargetV30(g);
 const reached=totalDays===0;
 const destination=reached?from:target;
 const blocked=!!(g.event||g.outcome||g.result||g.recruitFeedbackV14);
 const reason=ageOf({...g,date:destination})>=80?'이동 시 만 80세 은퇴 연령에 도달합니다.'
  : (g.stats?.trust??0)<election.reqTrust?'지지도가 낮습니다. 현재 '+(g.stats?.trust??0)+' / 출마에 필요한 지지도 '+election.reqTrust+'. 준비 후 다시 시도하세요.'
  : election.targetPhase==='president'&&ageOf({...g,date:destination})<40?'대통령 선거는 만 40세부터 출마할 수 있습니다.'
  : '';
 return {destination,election,totalDays,years,days,blocked,reason};
}

export function skipFourYearsV18(g){
 const info=electionTermSkipInfo(g);
 if(!info || info.blocked) return g;
 if(info.reason) return {...g,notice:info.reason};
 const elapsed=g.elapsedDays||0;
 const elapsedDays=elapsed+info.totalDays;
 const n={...g,date:info.destination,elapsedDays,
  weeksElapsed:(g.weeksElapsed||0)+Math.floor(elapsedDays/7)-Math.floor(elapsed/7),
  dayProgress:0,eventsToday:0,eventsResolvedToday:0,scheduledToday:0,event:'election_offer'};
 n.history=historyAdd(n,`[선거] 준비를 마치고 ${info.totalDays}일 이동하여 ${ageOf(n)}세에 ${info.election.label} 출마 시점에 도달했습니다.`);
 const months=(info.destination.year-g.date.year)*12+info.destination.month-g.date.month;
 if(months>0) n.stats=applyDelta(n.stats,adviserJobDelta(g.roster,Math.min(months,12)));
 n.notice=info.election.label+' 출마 여부를 결정하세요.';
 return n;
}

export function decideElectionOffer(g,run){
 if(g.event!=='election_offer')return g;
 if(run && g.phase==='village' && (new Set(g.handled||[]).size<10 || (g.stats.trust||0)<40)) return {...g,event:null,notice:'군수 출마 조건: 서로 다른 마을 사건 10개 해결 및 지지도 40 이상'};
 let n={...g,event:null};
 if(!run && g.phase==='gap')n.nextElectionDateV17=fourYearsLaterV17(g.date);
 if(run){
  n.phase='campaign';
  n.role=g.phase==='village'?'전직 이장':(g.role||'지역 정치인');
  n.campaignActions=0;n.campaignDeadlineV12=datePlus(g.date,30);n.campaignCalendarV14=true;
 }
 const announcement=run?(g.phase==='village'?'[선거] 이장직을 사퇴하고 군수 선거 출마를 선언했습니다.':'[선거] 정기 선거 출마를 선언했습니다.'):'[선거] 이번 선거에는 출마하지 않고 다음 기회를 기다리기로 했습니다.';
 n.history=historyAdd(n,announcement);
 // 일반적인 출마 선택은 결과 팝업 없이 기록만 남깁니다.
 return n;
}
export function closeOutcome(g){return {...g,outcome:null};}
export const canRunForPresident=g=>ageOf(g)>=40 && !g.ended;
function doActivityLegacyV11(g,activity){
 if(g.event||g.outcome||g.result||g.ended)return g;
 if((activity.personalCost?g.stats.privateMoney:g.stats.정치자금)<(activity.cost||0))return {...g,notice:'활동 자금이 부족합니다.'};
 let n={...g,stats:applyDelta(g.stats,{...activity.delta,credibility:(activity.delta?.credibility||0)+Math.round((activity.delta?.trust||0)*.4),intelligence:(activity.delta?.intelligence||0)+Math.round((activity.delta?.admin||0)*.25),정치자금:activity.personalCost?0:-(activity.cost||0)+(activity.income||0),privateMoney:activity.personalCost?-(activity.cost||0):0}),dayProgress:Math.min(90,g.dayProgress+10)};
 n.history=historyAdd(n,`[활동] ${activity.name}: ${activity.description} · ${deltaSummary(activity.delta||{})}`);
 n.notice=`${activity.name} 완료`;
 if(activity.type==='campaign')n.campaignActions=g.campaignActions+1;
 return n;
}
export function choiceHint(choice,eventId=null,choiceIndex=0){
 if(choice.marry)return '결혼';
 if(choice.end)return '이번 만남 종료';
 if(choice.dating)return '연애를 이어감';
 if(choice.next)return '다음 만남으로 이어짐';
 const labels={credibility:'신뢰도',leadership:'리더십',crisis:'위기대응력',trust:'신뢰도 변환',development:'지역 발전',organization:'조직력',network:'인맥',admin:'행정 역량',recognition:'인지도',morality:'도덕성',stress:'스트레스'};
 const hints=Object.entries(choice.delta||{}).filter(([k,v])=>labels[k] && v!==0).slice(0,2).map(([k,v])=>`${labels[k]} ${v>0?'상승':'하락'}`);
 if(eventId&&!choice.contextual&&!choice.next&&!choice.end&&!choice.marry){const names={stamina:'체력',intelligence:'지력',energy:'기력',pride:'자존심',morality:'도덕성',dignity:'기품',personality:'성품',sense:'센스',charm:'매력',health:'건강',credibility:'신뢰도',crisis:'위기대응력',leadership:'리더십',admin:'행정력',organization:'조직력'};const extra=eventAbilityBonus(eventId,choiceIndex);for(const key of Object.keys(extra)){const text=(names[key]||key)+' 상승';if(!hints.includes(text))hints.push(text);}}
 if(choice.cost)hints.push('자금 지출');
 if(!hints.length)hints.push('상황에 따라 결과 변화');
 return hints.join(' · ');
}
// Choices affect diverse character abilities, not direct approval ratings.
function eventAbilityBonus(eventId,choiceIndex){
 const themes={
  first_duty:['admin','leadership','sense','crisis','intelligence'],
  road:['crisis','admin','stamina','sense','leadership'],
  elder:['personality','morality','charm','credibility','sense'],
  festival:['charm','sense','leadership','dignity','personality'],
  water:['crisis','intelligence','admin','sense','stamina'],
  school:['intelligence','personality','leadership','sense','morality'],
  farms:['sense','leadership','intelligence','crisis','pride'],
  rumor:['credibility','dignity','charm','intelligence','crisis'],
  volunteer:['leadership','personality','sense','charm','pride'],
  clinic:['morality','crisis','sense','intelligence','personality'],
  flood:['crisis','stamina','morality','leadership','sense'],
  company:['intelligence','crisis','sense','leadership','dignity'],
  poultry:['crisis','intelligence','morality','sense','admin'],
  campaign_issue:['charm','dignity','leadership','sense','intelligence'],
  family_meet:['charm','personality','sense','morality','pride'],
  family_marriage:['personality','dignity','charm','sense','morality'],
  family_child:['personality','sense','morality','stamina','pride'],
  family_parent:['morality','personality','sense','crisis','dignity']
 };
 const choices=themes[eventId]||['sense','intelligence','crisis','charm','leadership'];
 const main=choices[choiceIndex%choices.length];
 const secondary=choices[(choiceIndex+2)%choices.length];
 return {[main]:3,[secondary]:2};
}

export function eventChoiceCost(game,event,choice){
 const personal=event.stage==='family'||/^(family_|gap_)/.test(event.id);
 return {personal,cost:Math.round((choice.cost||0)*(personal?1:politicalCostMultiplier(game)))};
}
function resolveEventLegacyV11(g,choiceIndex){
 const ev=getCurrentEvent(g);
 if(!ev||g.ended)return g;
 const choice=(typeof getEventChoicesV33==="function"?getEventChoicesV33(g,ev):ev.choices)[choiceIndex];
 if(!choice)return g;
 const {cost,personal}=eventChoiceCost(g,ev,choice);
 if((personal?g.stats.privateMoney:g.stats.정치자금)<cost)return {...g,notice:'자금이 부족합니다. 다른 선택지를 선택하세요.'};
 // 긍정적으로 보이는 선택도 예상치 못한 민원이나 비용 손실이 날 수 있다.
 const surprise=!((ev.stage==='family'||ev.id.startsWith('family_'))||ev.id.startsWith('gap_'))&&((g.elapsedDays||0)-(g.lastMajorIncidentDayV13??-999)>=28)&&Math.random()<(choice.cost?0.05:0.02);
 const supportLoss=surprise?5+Math.floor(Math.random()*4):0;
 const adverse=surprise?{trust:-supportLoss,credibility:-5,privateMoney:-Math.min(g.stats.privateMoney,75),stress:7,development:-3}:{};
 const eventDelta={...(choice.delta||{})};
 const legacySupport=eventDelta.trust||0;
 delete eventDelta.trust;
 if(legacySupport>0){
  eventDelta.credibility=(eventDelta.credibility||0)+Math.ceil(legacySupport*.55);
  eventDelta.personality=(eventDelta.personality||0)+Math.floor(legacySupport*.25);
 }else if(legacySupport<0){
  eventDelta.morality=(eventDelta.morality||0)+Math.round(legacySupport*.5);
  eventDelta.stress=(eventDelta.stress||0)+Math.ceil(Math.abs(legacySupport)*.35);
 }
 const choiceAbilities=choice.contextual?{}:eventAbilityBonus(ev.id,choiceIndex);
 const effects={...eventDelta,credibility:(eventDelta.credibility||0),intelligence:(eventDelta.intelligence||0)+Math.round((eventDelta.admin||0)*.25),sense:(eventDelta.sense||0)+Math.round((eventDelta.recognition||0)*.2),정치자금:personal?0:-cost,privateMoney:personal?-cost:0};
 for(const [key,add] of Object.entries(choiceAbilities))effects[key]=(effects[key]||0)+add;
 const n={...g,stats:applyDelta(g.stats,effects),totalEvents:(g.totalEvents||0)+1,event:null,notice:null,...(surprise?{lastMajorIncidentDayV13:g.elapsedDays||0}:{})};
 n.stats=applyDelta(n.stats,adverse);
 n.handled=[...g.handled,ev.id];
 n.recentEventIdsV32=[...(g.recentEventIdsV32||[]).filter(id=>id!==ev.id),ev.id].slice(-6);
 n.flags=choice.flag?[...g.flags,choice.flag]:g.flags;
 if(choice.family){
       const f=v07Normalize(n).family;
       const list=[...(f.childList||[])];
       if(choice.family.addChild){
        const i=list.length;
        list.push({name:['도윤','서연','하준','지아'][i%4],
         gender:i%2?'여':'남',bornYear:n.date.year});
       }
       n.family={...f,...choice.family,childList:list,
        children:list.length,
        partnerDetail:choice.family.partner?
         {name:choice.family.partner,
          gender:n.player.gender==='남성'?'여':'남',
          age:28}:f.partnerDetail};
       delete n.family.addChild;
      }
 const normal=Object.entries(choice.delta||{}).filter(([k,v])=>v).map(([k,v])=>({trust:'신뢰도 변환',development:'지역 발전',network:'인맥',admin:'행정 역량',organization:'조직력',recognition:'인지도'}[k]||k)+` ${v>0?'상승':'하락'}`).slice(0,3).join(' · ');
 // 예상과 다른 중대 결과가 있을 때만 별도 팝업을 띄웁니다.
 if(surprise){
  const isFarm=ev.id==='poultry';
  const isCompany=ev.id==='company';
  const headline=isFarm?'양계장 사업에 조류 질병 확산':isCompany?'유치 업체가 유령회사로 드러나':'사업 진행 과정에서 계약 문제가 드러나';
  const detail=isFarm?'양계장 지원사업 이후 조류 질병이 발생해 경제적 손실이 커졌습니다.':isCompany?'계약업체가 실체 없는 회사로 확인돼 지역 재정과 지지도에 타격이 생겼습니다.':'추가 비용과 민원이 발생해 주민 반발이 커졌습니다.';
  n.outcome={title:'긴급 속보 · '+headline,message:detail,special:true,extra:'지지도 -'+supportLoss+' · 신뢰도 -5 · 지역 발전 -3 · 개인 재산 -'+Math.min(g.stats.privateMoney,75)+'만 원'};
  n.history=historyAdd(n,`[중대뉴스] ${headline}. ${detail} · 지지도 -${supportLoss}, 신뢰도 -5, 지역 발전 -3, 개인 재산 -${Math.min(g.stats.privateMoney,75)}만 원`);
 }
 n.history=historyAdd(n,`[선택] ${ev.title} — ${choice.text} · ${deltaSummary(Object.fromEntries(Object.entries(effects).filter(([key])=>!['정치자금','privateMoney'].includes(key))))}`);
 if(ev.id==='major_disaster'){
  const strong=(choice.delta?.trust??0)>=0;
  if(strong){
   const rebound={trust:choiceIndex===1?8:6,development:choiceIndex===0?8:5,credibility:5,crisis:6,organization:4,admin:4};
   n.stats=applyDelta(n.stats,rebound);
   n.history=historyAdd(n,'[대반전] 재난 수습 성과가 전국적으로 인정받았습니다. 주민 신뢰와 지역 회복 지표가 크게 반등했습니다.',true);
   n.notice='재난 수습 성공 · 대반전 발생! 주민 신뢰와 지역 회복 지표가 반등했습니다.';
  }else{
   n.history=historyAdd(n,'[중대사건] 재난 대응 미흡으로 복구가 지연되고 주민 불만이 커졌습니다.',true);
   n.notice='재난 수습 실패 · 복구 지연과 민심 악화가 발생했습니다.';
  }
 }
 return n;
}
export const villageActivities = [
 {name:'주민 간담회',description:'주민 의견을 경청해 공감과 소통 역량을 높였습니다.',days:10,cost:200,delta:{credibility:2,charm:1,recognition:1,trust:4}},
 {name:'행정 교육',description:'지방행정 이해도가 높아졌습니다.',days:21,cost:350,delta:{admin:7,trust:4}},
 {name:'지역 봉사 조직',description:'협력 인원이 늘고 조직 운영 경험을 쌓았습니다.',days:14,cost:600,delta:{organization:5,leadership:1,trust:5}},
 {name:'군청 인맥 구축',description:'지역 협력 관계가 확대되었습니다.',days:20,cost:450,delta:{network:7,trust:3}},
 {name:'지역 개발 사업',description:'생활환경을 개선하고 행정 성과를 축적했습니다.',days:30,cost:1450,delta:{development:6,admin:2,trust:8}},
 {name:'지역 후원 행사',description:'합법적 소액 후원을 모집하고 네트워크를 넓혔습니다.',days:14,cost:0,income:1000,delta:{network:2,recognition:1,trust:4}}
];
export const educationActivities=[
 {name:'인성 교육 강좌',description:'공감과 소통을 배웁니다.',cost:700,personalCost:true,delta:{personality:5,morality:4}},
 {name:'위기관리 훈련',description:'돌발사건 대응력을 배웁니다.',cost:1100,personalCost:true,delta:{crisis:9}},
 {name:'대인관계 워크숍',description:'소통 역량을 높입니다.',cost:900,personalCost:true,delta:{credibility:6,charm:4}},
 {name:'실무교육',description:'행정을 배웁니다.',cost:500,personalCost:true,delta:{admin:5}},
 {name:'컴퓨터 활용 자격증',description:'정보 처리 역량을 기릅니다.',cost:650,personalCost:true,delta:{intelligence:5,sense:3}},
 {name:'리더십 연수',description:'리더십을 강화합니다.',cost:950,personalCost:true,delta:{leadership:6}},
 {name:'행정학 석사과정',description:'심화 행정을 연구합니다.',cost:5000,personalCost:true,delta:{intelligence:10,admin:7}},
 {name:'정책학 박사과정',description:'정책 연구를 심화합니다.',cost:12000,personalCost:true,delta:{intelligence:13,crisis:6}}
 ];
export const personalActivities = [
 {name:'건강 검진',description:'건강 상태를 점검하고 몸과 마음의 활력을 회복합니다.',cost:800,personalCost:true,delta:{health:6,stamina:4,energy:4,stress:-3}},
 {name:'해외여행',description:'해외에서 휴식하며 재충전하고 새로운 감각을 얻습니다.',cost:1200,personalCost:true,delta:{stress:-12,energy:7,charm:3,sense:2}},
 {name:'취미 활동',description:'취미생활을 즐기며 기분 전환과 자신감을 얻습니다.',cost:450,personalCost:true,delta:{stress:-6,energy:3,sense:3,pride:2}}
];
export const postElectionActivities = [
 {name:'정책 연구 모임 운영',description:'전문가와 주민의 의견을 모아 평상시에도 활용할 수 있는 정책 대안을 연구합니다.',days:14,cost:120,personalCost:true,delta:{intelligence:3,admin:3,sense:2}},
 {name:'지역 봉사단 정기 활동',description:'지역사회 봉사 활동에 꾸준히 참여하며 공동체 신뢰를 쌓습니다.',days:12,cost:40,personalCost:true,delta:{organization:3,personality:2,credibility:2}},
 {name:'주민 생활 민원 해결',description:'일상 속 주민 민원을 듣고 관계 기관과 소통하며 해결 방안을 찾습니다.',days:10,cost:50,personalCost:true,delta:{network:3,crisis:2,credibility:2,trust:2}},
 {name:'지역 현안 자료 조사',description:'군정과 마을 현안의 통계를 정리하고 다음 도전을 위한 기초 자료를 축적합니다.',days:10,cost:60,personalCost:true,delta:{intelligence:3,admin:2,leadership:1}}
];
export const campaignActivities = [
 {name:'주민 직접 만나기',description:'직접 민원을 듣고 선거 의제에 반영합니다.',cost:0,delta:{trust:2,network:2},type:'campaign',independent:true},
 {name:'공개 질의에 직접 답변',description:'비용 없이 공개 질의에 답하며 공약의 이유를 설명합니다.',cost:0,delta:{credibility:2,recognition:2},type:'campaign',independent:true},
 {name:'정책 공약 발표',description:'공약집 제작과 공개 발표회를 진행합니다. 정책 신뢰와 인지도를 높입니다.',days:14,cost:900,delta:{trust:3,recognition:5,admin:1},type:'campaign'},
 {name:'지역 순회 유세',description:'군내 주요 지역을 방문하고 주민과 직접 소통합니다. 현장 지지와 인지도를 높입니다.',days:12,cost:850,delta:{trust:4,recognition:4,organization:2},type:'campaign'},
 {name:'자원봉사 선거 조직',description:'합법적인 자원봉사 인력을 모집하고 교육합니다. 조직 결집력을 높입니다.',days:18,cost:700,delta:{trust:2,organization:7},type:'campaign'},
 {name:'공개 정책 토론',description:'정책 토론회 장소와 자료를 준비해 정책 역량을 알립니다.',days:8,cost:500,delta:{trust:3,admin:3,recognition:3},type:'campaign'},
 {name:'선거 홍보물·온라인 광고',description:'선거 공보물과 온라인 정책 광고를 제작·배포합니다.',days:10,cost:1200,delta:{trust:5,recognition:6},type:'campaign'}
];
function pollLegacyV11(g){
 const s=g.stats||{};
 const ids=g.player?.ideologies||[g.player?.ideology].filter(Boolean);
 const conservative=['보수주의','국가주의','민족주의','자유경제체제'];
 const progressive=['진보주의','사회민주주의','사회주의','마르크스주의'];
 const ideologySide=ids.some(x=>conservative.includes(x))?'conservative':
  ids.some(x=>progressive.includes(x))?'progressive':'mixed';
 const conservativeShare=clamp(g.regionBias??54,10,90);
 const alignment=ideologySide==='conservative'?conservativeShare:
  ideologySide==='progressive'?100-conservativeShare:50;
 const core=(s.charm||0)*.15+(s.credibility||0)*.20+
  (s.leadership||0)*.16+(s.crisis||0)*.12+
  (s.dignity||0)*.10+(s.sense||0)*.10+
  (s.personality||0)*.08;
 const regional=alignment*.08;
 const supportImpact=((s.trust??48)-50)*.25; // 지지도 10 증가 -> 예상 여론조사 약 +2.5%p
 const developmentImpact=((s.development??30)-30)*.08; // 지역발전도 10 증가 -> 예상 여론조사 약 +0.8%p
 const campaignBonus=Math.min(5,(g.campaignActions||0)*.8);
 const fatigue=(s.stress||0)*.045;
 const opponent=(g.opponent?.support||45)*.22;
 return 5+core+regional+supportImpact+developmentImpact+campaignBonus-fatigue-opponent;
}

function runElectionLegacyV11(g){
 if(g.phase!=='campaign' || electionRemainingV12(g)>0 || g.event || g.outcome || g.ended || g.result) return {...g,notice:'선거일 D-DAY가 되어야 개표할 수 있습니다.'};
 const actions=Math.max(0,Math.min(3,g.campaignActions||0));
 const survey=poll(g);
 // 활동을 적게 했더라도 D-DAY에는 반드시 개표합니다. 미실시 활동은 선거운동 부족으로 반영됩니다.
 const campaignPenalty=(3-actions)*5;
 const votes=clamp(Math.round(survey-campaignPenalty+(Math.random()*10-5)),5,95);
 const won=votes>50;
 const promoted=won?promoteElectionTalentsV12(g):g;
 const n={...promoted,phase:won?'mayor':'gap',role:won?'군수':'지역 정치인',nextElectionDateV17:fourYearsLaterV17(g.date),roster:{...(promoted.roster||{})},result:{won,votes,opponent:100-votes,campaignActions:actions,campaignPenalty},event:null,outcome:null,campaignDeadlineV12:null,campaignCalendarV14:false};
 n.history=historyAdd(n,`[선거 결과] 군수 선거 ${won?'당선':'낙선'} · 선거운동 ${actions}/3회 · ${g.player.name} ${votes}% 대 ${g.opponent?.name||'강태산'} ${100-votes}% · ${won?'당선':'낙선'}`,true);
 return n;
}
export function retryElection(g){
 const n={...g};
 n.phase='campaign';n.role='지역 정치인';n.result=null;n.campaignActions=0;n.campaignDeadlineV12=datePlus(g.date,30);n.campaignCalendarV14=true;
 n.history=historyAdd(n,'정치 공백기를 거쳐 군수 선거에 재도전합니다.');
 return n;
}
export function startCampaign(g){
 if(g.phase!=='village') return g;
 if(new Set(g.handled||[]).size<10 || (g.stats.trust||0)<40) return {...g,notice:'군수 출마 조건: 서로 다른 마을 사건 10개 해결 및 지지도 40 이상'};
 const n={...g};
 n.phase='campaign';n.campaignActions=0;n.campaignDeadlineV12=datePlus(g.date,30);n.campaignCalendarV14=true;n.history=historyAdd(n,'이장직에서 자발적으로 사퇴하고 군수 선거에 출마했습니다.');
 return n;
}

// V09_DONE

export const V10_PATCH=true;

export const partiesV10=[
 {id:'국민미래당',side:'여당',scale:'거대정당',
 ideals:['보수주의','자본주의','자유경제체제','국가주의','민주주의','공화주의','실용주의'],
 description:'민간 투자와 안정적인 행정',
 bonus:{정치자금:800,organization:7,network:4}},
 {id:'새봄개혁당',side:'제1야당',scale:'거대정당',
 ideals:['진보주의','사회민주주의','자유주의','사회주의','민주주의','공화주의','실용주의','포퓰리즘'],
 description:'복지·교육과 제도 개혁',
 bonus:{trust:7,recognition:4,정치자금:350}},
 {id:'자유혁신당',side:'야당',scale:'소수정당',
 ideals:['자유주의','자본주의','자유경제체제','민주주의','공화주의','실용주의'],
 description:'규제 완화와 기술 혁신',
 bonus:{network:7,intelligence:3,정치자금:200}},
 {id:'녹색공동체당',side:'야당',scale:'소수정당',
 ideals:['진보주의','사회민주주의','사회주의','민주주의','생태주의'],
 description:'농촌 환경과 공동체 복지',
 bonus:{trust:5,development:5,정치자금:150}},
 {id:'국가질서당',side:'야당',scale:'소수정당',
 ideals:['국가주의','권위주의','군사독재주의','전체주의','민족주의','파시즘','신정주의'],
 description:'질서와 안보, 조직 중심 정치',
 bonus:{organization:10,leadership:4,정치자금:250}}
];

export function eligiblePartiesV10(g){ /* [V39_SAFE_IDEOLOGIES] */
  if(g?.player && !Array.isArray(g.player.ideologies)){
    g.player.ideologies = String(g.player.ideology || "").split(/\s*[?+,]\s*/).filter(Boolean);
  }
  const ids = (g.player?.ideologies || [g.player?.ideology].filter(Boolean)).map(normalizeIdeology);
  return partiesV10.filter(p => {
    const ideals = Array.isArray(p?.ideals) ? p.ideals.map(normalizeIdeology) : [];
    if (!ideals.length) return false;
    return (
      ids.some(x => ideals.includes(x)) &&
      ids.every(x => ideals.some(y => x === y) || ideals.every(y => !ideologyConflict(x, y)))
    );
  });
}

export function joinPartyV10(g,id){
 if(!v07Ready(g)||g.party)return g;
 const p=eligiblePartiesV10(g).find(x=>x.id===id);
 if(!p)return {...g,notice:'정치 성향이 맞지 않습니다.'};
 const n={...g,party:id,stats:applyDelta(g.stats,p.bonus)};
 n.history=historyAdd(n,
  '[정당] '+partyDisplayName(id)+' 가입 · 정치자금 +'+(p.bonus.정치자금||0)+'만 원');
 return n;
}

export const gapRolesV10=[
 '총무','비서','서기','회계책임자','조직부장','홍보책임자'
];

export function activeRolesV10(g){
 // 이장·선거·군수·낙선 기간에 동일한 핵심 8개 직책을 유지합니다.
 return CORE_POLITICAL_ROLES_V20;
}

const extraStaffRolesV12=['측근 1','측근 2','측근 3','범죄조직'];
export const staffRolesV12=g=>[...activeRolesV10(g),...extraStaffRolesV12];

export function candidateListV10(g){
 const roles=activeRolesV10(g);
 const batch=g.candidateBatch||0;
 const selected=[
  roles[batch%roles.length],
  roles[(batch+1)%roles.length],
  roles[(batch+2)%roles.length],
  roles[(batch+3)%roles.length]
 ];
 const names=[
  '김민규','박소영','오정민','서준혁','한가영',
  '유다현','윤정호','백하린','최현우','정소희'
 ];
 return Array.from({length:10},(_,i)=>{
  const role=i===9&&batch%3===2?
   '범죄조직':selected[i<3?0:i<6?1:i<8?2:3];
  const idx=batch*10+i;
  const person=v07CandidateFor({
   ...g,candidates:{...(g.candidates||{}),[role]:idx}
  },role);
  return {...person,id:role+'-'+idx,
   name:idx<6?person.name:names[idx%10],
   role,portrait:null};
 });
}

export function refreshListV10(g){
 if(!v07Ready(g))return g;
 const month=g.date.year+'-'+g.date.month;
 const used=g.recruitMonth===month?(g.recruitRefreshes||0):0;
 if(used>=3)return {...g,notice:'이번 달 후보 교체 횟수를 모두 사용했습니다.'};
 return {...g,candidateBatch:(g.candidateBatch||0)+1,
  recruitMonth:month,recruitRefreshes:used+1};
}

export function recruitCandidateV10(g,p){
 if(!v07Ready(g))return g;
 if(g.stats.privateMoney<400)return {...g,notice:'등용 비용이 부족합니다.'};
 if(Object.values(g.roster||{}).some(x=>x?.id===p.id)||
    (g.waitingList||[]).some(x=>x.id===p.id))return g;

 const assigned=activeRolesV10(g).includes(p.role)&&!g.roster?.[p.role];
 const n={...g,
  roster:assigned?{...g.roster,[p.role]:p}:g.roster,
  waitingList:assigned?(g.waitingList||[]):[...(g.waitingList||[]),p],
  stats:applyDelta(g.stats,{privateMoney:-400,organization:2})
 };
 n.history=historyAdd(n,'[인재] '+p.name+' 등용 · '+(assigned?p.role:'대기명단'));
 return n;
}

function moveStaffV10LegacyV11(g,id,role){
 if(!v07Ready(g))return g;
 const roster={...(g.roster||{})};
 let waiting=[...(g.waitingList||[])];
 const old=Object.entries(roster).find(([k,v])=>v?.id===id);
 const person=old?old[1]:waiting.find(x=>x.id===id);
 if(!person)return g;

 if(old)delete roster[old[0]];
 else waiting=waiting.filter(x=>x.id!==id);

 if(role==='waiting')waiting.push({...person,assignedRole:'waiting'});
 else if(role!=='해임'){
  if(roster[role])waiting.push(roster[role]);
  roster[role]={...person,role,assignedRole:role};
 }
 const n={...g,roster,waitingList:waiting};
 n.history=historyAdd(n,'[인재] '+person.name+' · '+role);
 return n;
}

export const salariesV10={
 '이장':50,'군수':900,'군수':900,
 '도지사':1200,'서울시장':1300,
 '광역시장':1300,'대통령':2300
};

export function salaryV10(g,previous){
 if(g.date.month===previous.month&&g.date.year===previous.year)return g;
 const amount=salariesV10[g.role]||0;
 if(!amount)return g;
 const n={...g,stats:applyDelta(g.stats,{privateMoney:amount})};
 n.history=historyAdd(n,'[급여] '+g.role+' 월급 +'+amount+'만 원');
 return n;
}

function shadowSynergyFactorV28(g){
 const ids=(g?.player?.ideologies||[g?.player?.ideology].filter(Boolean)).map(normalizeIdeology);
 const hasAuth=ids.includes('권위주의')||ids.includes('군사독재주의');
 const hasCap=ids.includes('자본주의');
 const secretName=g?.hiddenTraitSecret?.name||'';
 const secretId=g?.hiddenTraitSecret?.id||'';
 const hasHidden=secretName==='신군부의 정점'||secretName==='그림자 실세'||secretId==='new_military_peak'||secretId==='shadow_mastermind';
 let riskReduction=0;
 let detectReduction=0;
 if(hasAuth){riskReduction+=5;detectReduction+=0.05;}
 if(hasCap){riskReduction+=3;detectReduction+=0.03;}
 if(hasHidden){riskReduction+=8;detectReduction+=0.08;}
 return {
  riskAdd:Math.max(5,20-riskReduction),
  detectReduction:Math.min(0.18,detectReduction),
  synergyActive:hasAuth||hasCap||hasHidden
 };
}

export function formatMoney(value){
 const amount=Number(value);
 if(!Number.isFinite(amount))return '—';
 return Math.abs(amount)>=10000
  ? new Intl.NumberFormat('ko-KR',{maximumFractionDigits:4}).format(amount/10000)+'억 원'
  : fmt(amount)+'만 원';
}

export function corruptionReward(game,kind){
 const pay={
  뇌물:[3800,7600,19000,38000,400000],
  비자금:[6200,12400,31000,62000,600000],
  범죄조직:[2800,5600,14000,28000,300000]
 };
 const stage={mayor:1,governor:2,seoul:3,president:4}[game.phase]??0;
 return {
  뇌물:{privateMoney:pay.뇌물[stage],organization:8,credibility:3},
  비자금:{privateMoney:pay.비자금[stage]},
  범죄조직:{privateMoney:pay.범죄조직[stage],leadership:10,pride:8},
  로비:{admin:16,credibility:6,recognition:12}
 }[kind]||{};
}

function illicitBaseV13(g,kind){
 if(!v07Ready(g))return g;
 if(kind==='범죄조직'&&!g.roster?.['범죄조직'])
  return {...g,notice:'관련 인재가 필요합니다.'};

 const syn=kind==='범죄조직'?shadowSynergyFactorV28(g):{riskAdd:20,detectReduction:0,synergyActive:false};
 const baseChance=Math.min(.7,.2+(g.risk||0)/170);
 const detected=Math.random()<Math.max(0.05,baseChance-syn.detectReduction);
 const effect=detected?
  {credibility:-22,privateMoney:-800,stress:15}:
  corruptionReward(g,kind);
 const n={...g,risk:Math.max(0,(g.risk||0)+syn.riskAdd),
  stats:applyDelta(g.stats,{...effect,morality:-8})};
 n.history=historyAdd(n,
  (detected?'[중대뉴스] ':'[비밀 기록] ')+kind+
  ''+
  ' · '+deltaSummary(effect)+
  (effect.privateMoney?' · 개인 재산 '+formatMoney(effect.privateMoney):''),
  detected);
 if(detected)n.outcome={
  title:kind+' 의혹 폭로',
  message:'부적절한 거래 의혹으로 정치적 후폭풍이 발생했습니다.',
  special:true,
  extra:'신뢰도 -22 · 개인 재산 -800만 원 · 스트레스 +15'
 };
 return n;
}

// V13_SHOP

export function ownsDrumV13(g){
 return Boolean(g.inventory?.fishingBoat || g.inventory?.drum);
}
export const ownsFishingBoat = ownsDrumV13;

export const equipmentOwnedV16=(g,key)=>Boolean(g?.inventory?.[key]);
export function buyItem(g,item){
 if(!g||g.event||g.outcome||g.result||g.ended)return g;
 const equipment=item.equipment||null;
 const month=`${g.date.year}-${g.date.month}`;
 if((equipment&&equipmentOwnedV16(g,equipment))||(equipment==='fishingBoat'&&ownsFishingBoat(g)))return {...g,notice:`${item.name}을(를) 이미 보유 중입니다.`};
 if(g.shopPurchaseMonths?.[item.name]===month)return {...g,notice:'이번 달 이미 구매한 품목입니다. 다음 달에 다시 구매할 수 있습니다.'};
 const n=buyItemBaseV13(g,item);
 if(n===g || n.history===g.history)return n;
 const inventory={...(g.inventory||{})};
 if(equipment)inventory[equipment]=1;
 if(equipment==='fishingBoat')inventory.drum=0;
 return {...n,inventory,
  shopPurchaseMonths:{...g.shopPurchaseMonths,[item.name]:month},
  lastPurchase:{name:item.name,number:(g.lastPurchase?.number||0)+1},
  notice:`✓ ${item.name} 구매 완료 · 개인 재산 -${fmt(item.cost)}만 원${item.rent?` · 월 대여료 ${item.rent}만 원 수입`:''}`
 };
}

// 특별 사건에서 어선을 소비할 때 호출할 수 있습니다.
export function consumeFishingBoat(g){
 if(!ownsFishingBoat(g))return g;
 return {...g,inventory:{...g.inventory,fishingBoat:0,drum:0},
  // 아이템 상점의 월 1회 구매 제한은 유지됩니다.
  shopPurchaseMonths:{...g.shopPurchaseMonths,'어선':g.shopPurchaseMonths?.['어선']||`${g.date.year}-${g.date.month}`}};
}

export const decorationItems=[
 {id:'royal',name:'황금 테두리',emoji:'👑',description:'캐릭터 패널에 금빛 강조 테두리',cost:350},
 {id:'ocean',name:'바다 배경',emoji:'🌊',description:'캐릭터 패널의 바다색 배경',cost:480},
 {id:'forest',name:'숲 배경',emoji:'🌲',description:'캐릭터 패널의 녹색 배경',cost:480},
 {id:'stars',name:'별빛 배경',emoji:'✨',description:'캐릭터 패널의 밤하늘 효과',cost:520}
];
export function buyDecoration(g,id){
 if(!v07Ready(g))return g;
 const item=decorationItems.find(x=>x.id===id);
 if(!item)return g;
 if(g.decorations?.[id])return {...g,decoration:id,notice:`${item.name} 적용 완료`};
 if(g.stats.privateMoney<item.cost)return {...g,notice:'개인 재산이 부족합니다.'};
 const n={...g,stats:applyDelta(g.stats,{privateMoney:-item.cost}),
  decorations:{...g.decorations,[id]:true},decoration:id};
 n.history=historyAdd(n,`[상점] ${item.name} 구매 및 적용 · 개인 재산 -${item.cost}만 원`);
 n.notice=`✓ ${item.name} 구매 및 적용 완료`;
 return n;
}

export function corruptionUsedV13(g,kind){
 return g.corruptionYears?.[kind]===g.date.year;
}

function recordCorruptionV13(g,n,kind){
 if(n===g || (n.risk===g.risk && n.stats===g.stats))
  return n;

 return {
  ...n,
  corruptionYears:{
   ...g.corruptionYears,
   [kind]:g.date.year
  }
 };
}

function illicitV10LegacyV11(g,kind){
 if(corruptionUsedV13(g,kind))
  return {...g,notice:`${kind}: 올해는 이미 실행했습니다.`};

 return recordCorruptionV13(
  g,illicitBaseV13(g,kind),kind
 );
}

export function v07CorruptionAction(g,a){
 const kind=a.name;
 if(kind==='로비')return {...g,notice:'부정부패 → 로비에서 분야를 선택하세요.'};

 if(corruptionUsedV13(g,kind))
  return {...g,notice:`${kind}: 올해는 이미 실행했습니다.`};

 return recordCorruptionV13(
  g,corruptionBaseV13(g,a),kind
 );
}

// V14_CANDIDATES

const candidateMonthV14=g=>`${g.date.year}-${g.date.month}`;

function candidateListV14LegacyV11(g){
 const month=candidateMonthV14(g);
 const roles=activeRolesV10(g);
 const offset=g.date.year*12+g.date.month;

 const selected=[0,1,2,3].map(i=>
  roles[(offset+i)%roles.length]
 );

 const assigned=[
  selected[0],selected[0],selected[0],
  selected[1],selected[1],
  selected[2],selected[2],
  selected[3],selected[3],
  '범죄조직'
 ];

 const overrides=g.recruitCandidateMonth===month?
  (g.recruitCandidateOverrides||{}):{};

 const hired=new Set(g.recruitedIdsV14||[]);

 return assigned.map((role,slot)=>{
  let increment=overrides[slot]||0;
  let person;

  for(let i=0;i<60;i++){
   const seed=offset*7+slot*3+increment;
   const base=v07CandidateFor({
    ...g,
    candidates:{...g.candidates,[role]:seed}
   },role);

   const id=`v14-${month}-${slot}-${increment}`;

   person={
    ...base,id,slot,role,month,
    portrait:base.portrait||null
   };

   if(!hired.has(id))break;
   increment++;
  }

  return person;
 });
}

export function refreshCandidateV14(g,slot){
 if(!v07Ready(g)||!Number.isInteger(slot))return g;

 const month=candidateMonthV14(g);
 const used=g.recruitMonth===month?
  (g.recruitRefreshes||0):0;

 if(used>=3)return {
  ...g,notice:'이번 달 인재 탐색 횟수를 모두 사용했습니다.'
 };

 const overrides=g.recruitCandidateMonth===month?
  {...(g.recruitCandidateOverrides||{})}:{};

 const current=candidateListV14(g).find(person=>person.slot===slot);
 if(!current)return g;
 overrides[slot]=current.id.startsWith('job-')?1:Number(current.id.split('-').at(-1))+1;

 return {
  ...g,
  recruitMonth:month,
  recruitRefreshes:used+1,
  recruitCandidateMonth:month,
  recruitCandidateOverrides:overrides,
  notice:`후보 교체 완료 · 남은 횟수 ${2-used}회`
 };
}

function recruitCandidateV14LegacyV11(g,person,role){
 if(!v07Ready(g)||!person)return g;

 const current=candidateListV14(g).find(p=>
  p.id===person.id&&p.slot===person.slot
 );

 if(!current)return {
  ...g,notice:'후보 명단이 변경됐습니다. 다시 선택하세요.'
 };

 if(role!=='waiting'&&!staffRolesV12(g).includes(role))
  return {...g,notice:'임명 직책을 확인하세요.'};
 if(role!=='waiting'&&g.roster?.[role])
  return {...g,notice:'이미 임명된 직책입니다. 다른 공석을 선택하세요.'};

 const roster={...(g.roster||{})};
 const waiting=[...(g.waitingList||[])];
 const hire={...current,assignedRole:role};

 if(role==='waiting'){
  waiting.push(hire);
 }else{
  if(roster[role])waiting.push(roster[role]);
  roster[role]=hire;
 }

 const overrides=g.recruitCandidateMonth===current.month?
  {...(g.recruitCandidateOverrides||{})}:{};

 overrides[current.slot]=(overrides[current.slot]||0)+1;

 const n={
  ...g,roster,
  risk:Math.max(0,(g.risk||0)+(current.role==='범죄조직'?10:0)),
  waitingList:waiting,
  recruitedIdsV14:[
   ...(g.recruitedIdsV14||[]),current.id
  ],
  recruitCandidateMonth:current.month,
  recruitCandidateOverrides:overrides,
  notice:`${current.name} 등용 완료 · ${role==='waiting'?'대기명단':role} 배치${current.role==='범죄조직'?' · 누적 위험도 +10':''}`
 };

 n.history=[
  {
   date:dateLabel(n.date),
   text:`[인재] ${current.name} 등용 · ${role} · 비용 없음`
  },
  ...(g.history||[])
 ].slice(0,200);

 return n;
}

export function familyPriceV14(a){
 return familyActivities.find(activity=>activity.name===a.name)?.cost??0;
}

export const familyUsedV14=g=>
 g.familyActivityMonthV14===candidateMonthV14(g);

export function familyActivityV14(g,a){
 if(!v07Ready(g)||familyUsedV14(g))
  return {...g,notice:'이번 달 가족 활동을 이미 완료했습니다.'};

 const action=familyActivities.find(activity=>activity.name===a.name);
 if(!action||!canUseFamilyActivity(g,action))return {...g,notice:'이 가족 활동은 현재 이용할 수 없습니다.'};

 if(g.stats.privateMoney<action.cost)
  return {...g,notice:'개인 재산이 부족합니다.'};

 const n=v07FamilyActivity(g,action);

 if(n===g)return n;

 return {
  ...n,
  familyActivityMonthV14:candidateMonthV14(g),
  notice:`${a.name} 완료 · 다음 달 다시 이용 가능`
 };
}

export const corruptionRiskV15 = g => Math.max(0,Math.round(g?.risk||0));

export function canUsePostElectionActivities(g){
 return Boolean(g && g.phase==='gap' && !g.event && !g.outcome && !g.result && !g.ended);
}


// V11_TALENT_SYSTEM — eight families, five grades, loyalty and unlocks
export const TALENT_FAMILIES = [
 {id:'media',name:'언론·홍보',icon:'📰',titles:['동네 소식통','지역신문 기자','언론 홍보실장','방송 전략가','국가 홍보수석'],passive:'여론 방어 · 홍보 효율'},
 {id:'policy',name:'정책·기획',icon:'📜',titles:['마을 총무','군청 기획팀장','정책 연구위원','국책 전략가','국정 정책총괄'],passive:'행정 성과 · 정책 효율'},
 {id:'shadow',name:'뒷거래·흑막',icon:'♠️',titles:['동네 브로커','지역 토호','정치 브로커','비선 실세','전설적 흑막'],passive:'위험 활동 해금 · 적발 방어'},
 {id:'network',name:'친목·인맥',icon:'🤝',titles:['마을 마당발','지역 산악회장','광역 향우회장','전국 인맥 거물','정·재계 킹메이커'],passive:'후보 교체 · 인맥 결집'},
 {id:'finance',name:'재정·후원',icon:'💰',titles:['마을 계주','농협 조합장','향토기업 사장','대기업 대관 임원','재계 후원회장'],passive:'정치자금 · 활동비 절감'},
 {id:'organize',name:'조직·동원',icon:'📣',titles:['청년회 간부','지역 연락책','캠프 조직본부장','정당 사무총장','전국 조직총책'],passive:'유세 조직 · 인재 유지'},
 {id:'intel',name:'정보·공작',icon:'🔎',titles:['지역 소식통','지역 조사원','여론 분석가','정보 전략 고문','전설적 판세분석가'],passive:'판세 분석 · 정적 대응'},
 {id:'law',name:'법률·방패',icon:'⚖️',titles:['법무 사무원','지역 변호사','선거법 전문변호사','법률 고문단장','국가 법률 원로'],passive:'법적 위험 방어 · 조직 보호'}
];
export const TALENT_GRADES=[
 {id:1,name:'일반',range:'30~50',rank:'동네 일꾼'},
 {id:2,name:'중급',range:'51~70',rank:'지역 실무자'},
 {id:3,name:'고급',range:'71~85',rank:'전문 참모'},
 {id:4,name:'최고급',range:'86~94',rank:'여의도 거물'},
 {id:5,name:'전설',range:'95~100',rank:'킹메이커 / 국사'}
];
const talentMonthV11=g=>`${g.date.year}-${g.date.month}`;
const talentHashV11=(...parts)=>{
 let h=2166136261;
 for(const ch of parts.join('|'))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
 return h>>>0;
};
const talentRoleFamilyV11=role=>{
 if(/홍보|언론|기자/.test(role))return 'media';
 if(/기획|총무|행정|정책|서기|경제|농업/.test(role))return 'policy';
 if(/범죄|뒷거래|브로커/.test(role))return 'shadow';
 if(/부녀|노인|인맥|비서/.test(role))return 'network';
 if(/예산|회계|재정/.test(role))return 'finance';
 if(/조직|청년|새마을/.test(role))return 'organize';
 if(/정보|감사|조사/.test(role))return 'intel';
 if(/법무|법률|보건|안전/.test(role))return 'law';
 return 'network';
};
export const talentFamilyV11=p=>p?.talentFamily||talentRoleFamilyV11(p?.role||p?.assignedRole||'');
export const talentGradeV11=p=>p?.talentGrade||((p?.skill||45)>=95?5:(p?.skill||45)>=86?4:(p?.skill||45)>=71?3:(p?.skill||45)>=51?2:1);
const SKILL_OPTIONS_V12={
 media:['동네 소식 확산','지역 보도 기획','위기 보도 대응','여론 반전 전략','국가 메시지 설계'],
 policy:['기초 행정 보좌','지역 정책 설계','정책 성과 가속','광역 예산 전략','국정 혁신 설계'],
 shadow:['비밀 인맥 동원','그림자 교섭','고위 로비 연결','정치적 거래 조율','비선 전략 총괄'],
 network:['동네 인맥 결집','지역 네트워크 구축','광역 연대 결성','전국 조직 연결','킹메이커 연대'],
 finance:['소액 후원 조직','지역 후원 확대','대형 기금 조성','후원 비용 절감','국가 재정 협상'],
 organize:['마을 봉사단 결집','지역 유세 동원','캠프 조직 보호','전국 유세 연계','대선 조직 총지휘'],
 intel:['지역 소문 확인','여론 데이터 수집','상대 공약 분석','정치 판세 예측','전국 판세 역전'],
 law:['기초 법률 검토','지역 법률 대응','선거법 전문 변호','대형 법적 위기 방어','국가 법률 자문']
};
const assignGradeSkillV12=(p,grade,seed)=>{
 const family=talentFamilyV11(p);
 const core=SKILL_OPTIONS_V12[family]?.[grade-1]||'전문 전략';
 const modifiers=['정확성 강화','판단력 강화','위기대응 특화','지원 효율 개선'];
 return `${core} · ${modifiers[seed%modifiers.length]}`;
};
export const talentSkillV11=p=>p?.gradeSkillsV12?.[talentGradeV11(p)]||
 assignGradeSkillV12(p,talentGradeV11(p),talentHashV11(p?.id||'',talentGradeV11(p)));
export function promoteElectionTalentsV12(g){
 const eligible=Object.entries(g.roster||{}).filter(([,person])=>person)
  .map(([role,person])=>[role,talentEnrichV11(person)])
  .filter(([,person])=>person.talentGrade<4)
  .sort(([,a],[,b])=>Math.min(b.skill,b.loyalty)-Math.min(a.skill,a.loyalty)||
   (b.skill+b.loyalty)-(a.skill+a.loyalty));
 const finalists=eligible.slice(0,Math.min(3,Math.ceil(eligible.length/2)));
 if(!finalists.length)return g;
 const [role,person]=finalists[Math.floor(Math.random()*finalists.length)];
 const grade=person.talentGrade+1;
 const seed=talentHashV11('elected',person.id,g.date.year,g.date.month,grade);
 const skill=Math.max([0,30,51,71,86][grade],Math.min([0,50,70,85,94][grade],
  [0,40,60,78,90][grade]+seed%5));
 const perk=assignGradeSkillV12(person,grade,seed);
 const upgraded={...person,talentGrade:grade,skill,xp:0,
  gradeSkillsV12:{...(person.gradeSkillsV12||{}),[grade]:perk}};
 return {...g,roster:{...g.roster,[role]:upgraded},
  history:historyAdd(g,`[인재] 선거 승리 · ${person.name} 한 등급 승급 · 새 계열 스킬 획득`,true)};
}
export const HIDDEN_STAFF_TRAITS_V21=[
 {id:'loyal',name:'충성스러운 책사',description:'매월 충성도가 추가로 상승하고 배신 가능성이 낮습니다.'},
 {id:'ambitious',name:'야심가',description:'성장 경험을 빠르게 얻지만 충성도 관리가 더 어렵습니다.'},
 {id:'traitor',name:'배신의 기질',description:'충성도가 낮아지면 이탈할 가능성이 크게 높아집니다.'},
 {id:'genius',name:'천재 전략가',description:'능력과 전략 실행 숙련도가 매월 조금씩 상승합니다.'}
];

// 인재 궁합과 정치 파벌을 함께 계산합니다. 파벌 간 충돌은 발생하지 않습니다.
export function getTalentDynamicsV24(g){
 const entries=Object.entries(g?.roster||{}).filter(([,p])=>p).map(([role,p])=>({role,...talentEnrichV11(p)}));
 const pairs=[];
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
  const a=entries[i],b=entries[j],traits=[a.hiddenStaffTrait,b.hiddenStaffTrait].sort();
  let pair=null;
  if(traits[0]==='genius'&&traits[1]==='loyal')pair={type:'synergy',title:'신뢰형 전략 파트너',description:'행정력 +1 · 신뢰도 +1 / 매월',effect:'loyal_genius'};
  else if(traits[0]==='genius'&&traits[1]==='genius')pair={type:'synergy',title:'쌍두 전략실',description:'지력 +1 · 행정력 +1 / 매월',effect:'genius_pair'};
  else if(traits[0]==='ambitious'&&traits[1]==='traitor')pair={type:'conflict',title:'권력 경쟁 관계',description:'두 인재의 충성도 -2 / 매월 · 내부 갈등 발생 가능',effect:'rivalry'};
  else if(traits[0]==='loyal'&&traits[1]==='loyal')pair={type:'synergy',title:'충성 결속',description:'두 인재의 충성도 +1 / 매월',effect:'loyal_pair'};
  else if(traits[0]==='traitor'&&traits[1]==='traitor')pair={type:'conflict',title:'불안정한 밀착 관계',description:'조직 위험도 +2 / 매월',effect:'dark_pair'};
  else if(traits[0]==='ambitious'&&traits[1]==='genius')pair={type:'synergy',title:'성장형 전략 동맹',description:'두 인재의 경험치 획득 +1 / 매월',effect:'growth_pair'};
  if(pair)pairs.push({...pair,names:[a.name,b.name],ids:[a.id,b.id],roles:[a.role,b.role]});
 }
 const factionDefs=[
  {id:'reform',name:'개혁·행정파',families:['policy','law','media'],familyText:'정책·법률·언론 계열',description:'매월 행정력 +1 · 신뢰도 +1',effect:'reform'},
  {id:'local',name:'지역·조직파',families:['network','organize','finance'],familyText:'친목·조직·재정 계열',description:'매월 조직력 +1 · 인맥 +1',effect:'local'},
  {id:'strategy',name:'정보·전략파',families:['intel','shadow'],familyText:'정보·뒷거래 계열',description:'매월 지력 +1 · 위기대응력 +1',effect:'strategy'}
 ];
 const factions=factionDefs.map(def=>{
  const members=entries.filter(person=>def.families.includes(talentFamilyV11(person)));
  return {...def,count:members.length,names:members.map(person=>person.name),active:members.length>=2,required:2};
 });
 return {pairs,factions};
}
const hiddenStaffTraitV21=p=>{
 if(p?.hiddenStaffTrait)return p.hiddenStaffTrait;
 const roll=talentHashV11('staff-secret',p?.id||p?.name||'unknown')%100;
 return roll<30?'loyal':roll<45?'ambitious':roll<70?'traitor':'genius';
};
const ADVISER_GIVEN_NAMES={
 '여':['현아','서연','지우','하은','서현','수빈','예진','민지','유진','지혜','은서','다은','주희','혜진','연주','나연','소희','지아','채원','가은','예은','수연','윤아','서영','유나','미정','혜원','보람','은영','정아'],
 '남':['현준','도윤','민준','지훈','정우','성현','준호','재현','민석','영호','정훈','재민','태영','경환','태준','현우','승호','동진','성민','진우','우진','재훈','상훈','건우','성진','정호','현수','민혁','철민','동현']
};
function normalizeAdviserGender(person){
 // Correct clear legacy mismatches. Ambiguous names retain their saved gender.
 const given=String(person.name||'').slice(-2);
 if(['현아','지아','윤아','미정','정아','은영','수연','예은','가은','채원','서연','은서','혜진'].includes(given))return '여';
 if(['현준','민준','준호','민석','영호','경환','동진','상훈','철민','정훈'].includes(given))return '남';
 return ['여','여성','female','f'].includes(person.gender)?'여':'남';
}

export const talentEnrichV11=p=>{
 if(!p)return p;
 const family=talentFamilyV11(p), grade=talentGradeV11(p);
 return {...p,gender:normalizeAdviserGender(p),talentFamily:family,talentGrade:grade,hiddenStaffTrait:hiddenStaffTraitV21(p),
  skill:p.talentGrade? p.skill : Math.max([0,30,51,71,86,95][grade],Math.min([0,50,70,85,94,100][grade],p.skill||40)),
  loyalty:Math.max(0,Math.min(100,p.loyalty??55)),xp:p.xp||0};
};
export const rosterTalentsV11=g=>Object.values(g.roster||{}).filter(Boolean).map(talentEnrichV11);
export const hasTalentV11=(g,family,minGrade=1)=>rosterTalentsV11(g).some(p=>talentFamilyV11(p)===family&&talentGradeV11(p)>=minGrade);
export const hasRecruitedTalent=(g,family)=>hasTalentV11(g,family)||
 (g.waitingList||[]).some(person=>person&&talentFamilyV11(person)===family);
export function showTalentRecruitNotice(g,requirements){
 return requirements.length>0 && !requirements.some(({family})=>hasRecruitedTalent(g,family));
}
export const talentNeedTextV11=(family,grade=1)=>`${TALENT_FAMILIES.find(f=>f.id===family)?.name||family} 계열 ${TALENT_GRADES[grade-1]?.name||'일반'} 이상 인재를 조직 → 인재등용에서 영입하고 조직도에 배치하세요.`;
const CAREER_STAGES={
 village:['마을신문 편집인','마을 장학회 교사','지역 브로커','부녀회장','농협 회계 담당자','청년회장','주민 민원 조사원','마을 법률상담 봉사자'],
 mayor:['지역방송 기자','군정 연구원','지역 사업 중개인','상공회의소 실무자','지역 기업 회계사','군 단위 시민단체 사무국장','전직 경찰서 형사','지역 법무법인 변호사'],
 governor:['광역방송 보도국장','행정학 교수','광역 사업 중개인','도내 기업협회 부회장','중견기업 재무이사','광역정책 추진단장','광역수사대 출신 수사관','고등법원 출신 변호사'],
 seoul:['전국지 편집국 부국장','도시계획 연구원장','도시개발 중개인','벤처기업 창업자','상장기업 재무총괄','광역 캠페인 조직본부장','경찰청 수사기획관 출신','대형 법무법인 파트너 변호사'],
 president:['전국방송 보도본부장','국책연구기관 원장','정재계 비공식 중개인','글로벌 기업 CEO','금융지주 최고재무책임자','전직 국무조정실 기획실장','전직 국가수사본부 수사국장','전직 대법관']
};
function hiringStage(g){
 if(g.phase==='campaign')return g.campaignTargetPhaseV30||v29InferStage(g);
 if(g.phase==='gap')return g.retryTargetV36?.targetPhase||'mayor';
 return g.phase;
}
function candidateCareer(stage,family){
 const careers=CAREER_STAGES[stage]||CAREER_STAGES.village;
 return careers[['media','policy','shadow','network','finance','organize','intel','law'].indexOf(family)];
}

export function candidateListV14(g){
 const month=talentMonthV11(g),phase=hiringStage(g);
 // 선거 운동과 낙선 후에는 도전 중인 직책의 등급을 미리 해금하지 않습니다.
 const electedStage=['campaign','gap'].includes(g.phase)
  ? {mayor:'village',governor:'mayor',seoul:'governor',president:'seoul'}[phase]
  : g.phase;
 const rankCap={village:1,mayor:2,governor:3,seoul:4,president:4}[electedStage]||1;
 const pool=['media','policy','shadow','network','finance','organize','intel','law','policy','shadow'];
 const surnames=['김','박','이','최','정','한','오','서','윤','백','송','권','유','문','임','장','안','조','남','류'];

 const overrides=g.recruitCandidateMonth===month?(g.recruitCandidateOverrides||{}):{};
 const hired=new Set(g.recruitedIdsV14||[]);
 const occupied=new Set([...(g.recruitedNamesV18||[]),...Object.values(g.roster||{}),...(g.waitingList||[])].filter(Boolean).map(x=>typeof x==='string'?x:x.name));
 const candidates=[];
 for(let slot=0;slot<10;slot++){
  let inc=overrides[slot]||0,person;
  for(let tries=0;tries<500;tries++,inc++){
   const id=`talent-${month}-${slot}-${inc}`;
   if(hired.has(id))continue;
   const seed=talentHashV11(month,slot,inc);
   const family=slot===9?'shadow':pool[(slot+inc)%pool.length];
   const roll=seed%100;
   const grade=Math.min(rankCap,(phase==='president'? (roll<48?2:roll<86?3:4):phase==='seoul'?(roll<38?1:roll<79?2:roll<96?3:4):roll<74?1:roll<97?2:3));
   const min=[0,30,51,71,86,95][grade],max=[0,50,70,85,94,100][grade];
   const role=family==='shadow'?'범죄조직':activeRolesV10(g)[slot%activeRolesV10(g).length];
   const gender=seed%2?'여':'남';
   const given=ADVISER_GIVEN_NAMES[gender];
   const name=surnames[seed%20]+given[((seed>>>7)+inc)%given.length];
   if(occupied.has(name)||candidates.some(x=>x.name===name))continue;
   person=talentEnrichV11({id,month,slot,role,talentFamily:family,talentGrade:grade,
     skill:min+seed%(max-min+1),loyalty:40+((seed>>>8)%45),xp:0,
     age:28+((seed>>>5)%45),gender,name,
     career:candidateCareer(phase,family),
     trait:family==='shadow'?'위험 성향':'전문 역량',portrait:null});
   break;
  }
  if(!person)throw new Error('Unable to generate unique candidate');
  candidates.push(person);
 }
 const roles=activeRolesV10(g);
 // 직업별 후보는 캠페인마다 한 명씩 등용할 수 있다.
 adviserJobs.filter(job=>job.family).forEach((job,index)=>{
  ['남','여'].forEach((gender,genderIndex)=>{
   const id='job-'+job.id+'-'+genderIndex;
   const slot=10+index*2+genderIndex;
   if(hired.has(id)||overrides[slot])return;
   const given=ADVISER_GIVEN_NAMES[gender];
   let name;
   for(let attempt=0;attempt<surnames.length*given.length;attempt++){
    const nameIndex=(index*23+genderIndex*7+attempt)%(surnames.length*given.length);
    name=surnames[nameIndex%surnames.length]+given[Math.floor(nameIndex/surnames.length)];
    if(!occupied.has(name)&&!candidates.some(candidate=>candidate.name===name)) break;
    name=null;
   }
   if(!name) return;
   candidates.push(talentEnrichV11({
    id,month,slot,role:roles[index%roles.length],
    name,gender,age:40+(index*3+genderIndex)%10,jobId:job.id,
    career:job.name,talentFamily:job.family,talentGrade:1,
    skill:38+(index+genderIndex)%13,loyalty:65,xp:0,trait:'전문 역량'
   }));
  });
 });
 // Keep the monthly draw stable while browsing, replacing, or hiring candidates.
 const seed=talentHashV11(month,g.player?.name,g.player?.district);
 const rank=person=>{
  const hash=talentHashV11(seed,person.slot);
  return Math.imul(hash^(hash>>>16),0x45d9f3b)>>>0;
 };
 return candidates.sort((a,b)=>rank(a)-rank(b)).slice(0,10);
}
export function recruitCandidateV14(g,p,role){
 if(!v07Ready(g)||!p)return g;
 const current=candidateListV14(g).find(x=>x.id===p.id);
 if(!current)return {...g,notice:'후보가 바뀌었습니다. 다시 선택하세요.'};
 if(role!=='waiting'&&!staffRolesV12(g).includes(role))return {...g,notice:'선택할 수 없는 직책입니다.'};
 if(role!=='waiting'&&g.roster?.[role])return {...g,notice:'이미 인재가 배치된 직책입니다.'};
 const hired=talentEnrichV11({...current,assignedRole:role});
 const overrides=g.recruitCandidateMonth===current.month?{...g.recruitCandidateOverrides}:{};
 overrides[current.slot]=(overrides[current.slot]||0)+1;
 const riskAdd=talentFamilyV11(hired)==='shadow'?10:0;
 const n={...g,roster:role==='waiting'?g.roster:{...g.roster,[role]:hired},
  waitingList:role==='waiting'?[...(g.waitingList||[]),hired]:(g.waitingList||[]),
  risk:(g.risk||0)+riskAdd,recruitedIdsV14:[...(g.recruitedIdsV14||[]),current.id],recruitedNamesV18:[...new Set([...(g.recruitedNamesV18||[]),current.name])],
  recruitCandidateMonth:current.month,recruitCandidateOverrides:overrides,
  notice:`${hired.name} · ${TALENT_GRADES[hired.talentGrade-1].name} 등용 완료${riskAdd?' · 위험도 +10':''}`};
 n.history=historyAdd(n,`[인재] ${hired.name} · ${TALENT_FAMILIES.find(f=>f.id===hired.talentFamily).name} / ${TALENT_GRADES[hired.talentGrade-1].name} 등용${riskAdd?' · 위험도 +10':''}`);
 return n;
}
export function moveStaffV10(g,id,role){
 if(!v07Ready(g))return g;
 if(role!=='waiting'&&role!=='해임'&&!staffRolesV12(g).includes(role))return g;
 if(role!=='waiting'&&role!=='해임'&&g.roster?.[role]?.id!==id&&g.roster?.[role])return {...g,notice:'이 직책에는 이미 인재가 있습니다.'};
 const n=moveStaffV10LegacyV11(g,id,role);
 if(n===g)return n;
 const entries=Object.entries(n.roster||{}),seen=new Set();
 const roster={};for(const [k,p] of entries){if(p&&!seen.has(p.id)){roster[k]=talentEnrichV11(p);seen.add(p.id);}}
 return {...n,roster,waitingList:(n.waitingList||[]).filter(p=>!seen.has(p.id)).map(talentEnrichV11)};
}
export function giveTalentGiftV11(g,id){
 if(!v07Ready(g))return g;
 const found=Object.entries(g.roster||{}).find(([k,p])=>p?.id===id);if(!found)return g;
 const year=g.date.year, old=found[1];
 if(old.lastGiftYear===year)return {...g,notice:'이 인재에게 올해 이미 선물을 전달했습니다.'};
 if(g.stats.privateMoney<100)return {...g,notice:'개인 재산 100만 원이 필요합니다.'};
 const person={...talentEnrichV11(old),loyalty:Math.min(100,(old.loyalty??55)+12),lastGiftYear:year};
 const n={...g,roster:{...g.roster,[found[0]]:person},stats:applyDelta(g.stats,{privateMoney:-100}),notice:`${person.name} 충성도 +12 · 개인 재산 -100만 원`};
 n.history=historyAdd(n,`[조직] ${person.name}에게 마음이 담긴 선물 · 충성도 ${person.loyalty}/100`);return n;
}
export function monthlyTalentV11(g){
 const roster={...(g.roster||{})},waiting=[...(g.waitingList||[])];let updates=[],notice=null,stats={...(g.stats||{})};
 const revealSeed=talentHashV11('hidden-trait-reveal',g.date.year,g.date.month);
 let revealedThisMonth=false;
 for(const [role,raw] of Object.entries(roster)){
  if(!raw)continue;
  let p=talentEnrichV11(raw);const trait=p.hiddenStaffTrait;
  const loyaltyGain=trait==='loyal'?2:trait==='ambitious'?0:trait==='traitor'?0:1;
  const previousLoyalty=p.loyalty??55;
  const loyalty=Math.min(100,Math.max(0,previousLoyalty+loyaltyGain-(trait==='ambitious'?1:trait==='traitor'?1:0)));
  if(previousLoyalty>40&&loyalty<=40)updates.push(`[인재 경고] ${p.name} 충성도 ${loyalty}/100 · 충성도가 위험 수준(40 이하)으로 떨어졌습니다.`);
  p={...p,loyalty,xp:(p.xp||0)+(trait==='ambitious'?2:1),skill:Math.min(100,(p.skill||40)+(trait==='genius'?1:0))};
  if(p.xp>=12&&p.talentGrade<4 && (g.phase==='president'||g.phase==='seoul'||g.phase==='governor'||g.phase==='mayor')){
   const cap={mayor:2,governor:3,seoul:4,president:4}[g.phase]||1;const level=p.talentGrade+1;if(level<=cap){p={...p,talentGrade:level,skill:[0,40,60,78,90][level],xp:0,gradeSkillsV12:{...(p.gradeSkillsV12||{}),[level]:assignGradeSkillV12(p,level,talentHashV11('xp',p.id,g.date.year,level))}};
    updates.push(`[인재 성장] ${p.name} ${TALENT_GRADES[level-1].name}으로 승급`);}
  }
  if(trait==='genius'){
   const key=talentFamilyV11(p)==='policy'?'admin':talentFamilyV11(p)==='finance'?'credibility':talentFamilyV11(p)==='media'?'recognition':'organization';
   stats[key]=Math.min(100,(stats[key]||0)+1);
  }
  const defended=Object.values(roster).some(x=>talentFamilyV11(x)==='organize');
  const lowThreshold=trait==='traitor'?45:30;
  let betrayChance=trait==='traitor'?32:(defended?9:18);
  if(trait==='loyal')betrayChance=Math.floor(betrayChance/2);
  const betray=p.loyalty<=lowThreshold&&talentHashV11(g.date.year,g.date.month,p.id)%100<betrayChance;
  if(betray){delete roster[role];p.hiddenStaffTraitRevealed=true;updates.push(`[중대뉴스] ${p.name} 이탈 · 숨겨진 특성 발견: ${HIDDEN_STAFF_TRAITS_V21.find(x=>x.id===trait)?.name||'미확인'}`);notice=`${p.name}이(가) 캠프를 떠났습니다.`;continue;}
  // A small monthly chance reveals one staff member's hidden trait; the passive effect was active even before discovery.
  const revealRoll=talentHashV11(revealSeed,p.id)%100;
  if(!p.hiddenStaffTraitRevealed&&!revealedThisMonth&&revealRoll<3){
   p.hiddenStaffTraitRevealed=true;revealedThisMonth=true;
   updates.push(`[인재 비밀] ${p.name}의 숨겨진 특성 발견 · ${HIDDEN_STAFF_TRAITS_V21.find(x=>x.id===trait)?.name||'미확인'}`);
  }
  roster[role]=p;
 }
 // Waiting-list talent traits also progress, but never trigger organizational actions.
 const nextWaiting=waiting.map(raw=>{const p=talentEnrichV11(raw);return {...p,loyalty:Math.min(100,p.loyalty+(p.hiddenStaffTrait==='loyal'?2:1)),xp:(p.xp||0)+(p.hiddenStaffTrait==='ambitious'?2:1)};});
 // 인재 궁합과 정치 파벌의 월간 효과를 적용합니다. 파벌 간 충돌은 없습니다.
 const dynamics=getTalentDynamicsV24({roster});
 const addStat=(key,value)=>{stats[key]=Math.max(0,Math.min(100,(stats[key]||0)+value));};
 for(const faction of dynamics.factions){
  if(!faction.active)continue;
  if(faction.effect==='reform'){addStat('admin',1);addStat('credibility',1);}
  if(faction.effect==='local'){addStat('organization',1);addStat('network',1);}
  if(faction.effect==='strategy'){addStat('intelligence',1);addStat('crisis',1);}
 }
 for(const pair of dynamics.pairs){
  if(pair.effect==='loyal_genius'){addStat('admin',1);addStat('credibility',1);}
  if(pair.effect==='genius_pair'){addStat('intelligence',1);addStat('admin',1);}
  if(pair.effect==='loyal_pair')for(const role of pair.roles){if(roster[role])roster[role]={...roster[role],loyalty:Math.min(100,(roster[role].loyalty||0)+1)};}
  if(pair.effect==='rivalry')for(const role of pair.roles){if(roster[role])roster[role]={...roster[role],loyalty:Math.max(0,(roster[role].loyalty||0)-2)};}
  if(pair.effect==='dark_pair')g={...g,risk:(g.risk||0)+2};
  if(pair.effect==='growth_pair')for(const role of pair.roles){if(roster[role])roster[role]={...roster[role],xp:(roster[role].xp||0)+1};}
 }
 const careerDelta=adviserJobDelta(roster);
 const nextStats=applyDelta(stats,careerDelta);
 const gains=Object.keys(careerDelta)
  .map(key=>[adviserMonthlyStatLabel(key),nextStats[key]-stats[key]])
  .filter(([,gain])=>gain>0);
 if(gains.length) updates.push('[인재 월간 효과] '+gains.map(([label,gain])=>label+' +'+gain).join(' · '));
 let n={...g,roster,waitingList:nextWaiting,stats:nextStats,notice:notice||g.notice};
 for(const u of updates)n.history=historyAdd(n,u,u.startsWith('[중대뉴스]')||u.startsWith('[인재 비밀]')||u.startsWith('[인재 경고]'));
 return n;
}

export function specialCandidateV11(g){
 if(!g)return null;
 // 이장 및 이장직 사퇴 후 첫 군수 선거 전에는 고급 특별 인재가 등장하지 않습니다.
 if(g.phase==='village'||(g.phase==='campaign'&&g.role==='전직 이장'))return null;
 const month=talentMonthV11(g);
 if(g.specialFinishedMonthV11===month)return null;
 const seed=talentHashV11('visit',month);
 // 약 25% 월간 등장 확률. 삼고초려는 희소한 특별 영입 기회입니다.
 if(seed%100>=25)return null;
 const legend=(g.stats?.recognition||0)>=85&&(g.handled||[]).length>=12&&((seed>>>5)%15===0);
 const grade=legend?5:((seed>>>5)%6===0?4:3),family=TALENT_FAMILIES[(seed>>>9)%8];
 const min=[0,30,51,71,86,95][grade], max=[0,50,70,85,94,100][grade];
 const specialPeople=[
  {name:'남궁진',gender:'남'},{name:'윤서진',gender:'여'},{name:'백정호',gender:'남'},{name:'송혜민',gender:'여'},
  {name:'차도현',gender:'남'},{name:'서정민',gender:'여'},{name:'문성혁',gender:'남'},{name:'배하진',gender:'여'}
 ];
 const already=new Set([...(g.recruitedNamesV18||[]),...Object.values(g.roster||{}),...(g.waitingList||[])].filter(Boolean).map(x=>typeof x==='string'?x:x.name));
 const start=(seed>>>12)%specialPeople.length;
 const person=specialPeople.map((_,i)=>specialPeople[(start+i)%specialPeople.length]).find(x=>!already.has(x.name));
 if(!person)return null;
 return talentEnrichV11({id:`special-${month}`,...person,
  age:41+((seed>>>8)%27),career:candidateCareer(hiringStage(g),family.id),
  role:family.name,talentFamily:family.id,talentGrade:grade,skill:min+seed%(max-min+1),
  loyalty:42+(seed%25),xp:0,portrait:null,trait:'특별 영입 조건',month});
}
export const specialAttemptCountV11=g=>g.specialAttemptMonthV11===talentMonthV11(g)?(g.specialAttemptsV11||0):0;
export function specialRecruitV11(g){
 if(!v07Ready(g)||g.recruitFeedbackV14)return g;
 const p=specialCandidateV11(g),month=talentMonthV11(g),tries=specialAttemptCountV11(g);
 if(!p||tries>=3)return {...g,notice:'이번 달 삼고초려 대상이 없거나 기회를 모두 사용했습니다.'};
 const attempt=tries+1;const success=(Math.random()<(.03+attempt*.03));
 const n={...g,specialAttemptMonthV11:month,specialAttemptsV11:attempt};
 if(success){
  n.waitingList=[...(g.waitingList||[]),{...p,assignedRole:'waiting'}];n.recruitedNamesV18=[...new Set([...(g.recruitedNamesV18||[]),p.name])];n.specialFinishedMonthV11=month;
  n.history=historyAdd(n,`[중대뉴스] 삼고초려 성공 · ${p.name} ${TALENT_GRADES[p.talentGrade-1].name} 등용`,true);
  n.notice=`삼고초려 성공! ${p.name}이(가) 대기명단에 합류했습니다.`;
  n.recruitFeedbackV14={success:true,name:p.name,message:`${p.name}님 설득 성공! 대기명단에 합류했습니다.`};
 }else{
  if(attempt>=3){n.specialFinishedMonthV11=month;n.history=historyAdd(n,`[인재] ${p.name} 삼고초려 3회 실패 · 후보 떠남`);}
  n.notice=attempt>=3?'삼고초려 실패 · 인재가 떠났습니다.':`설득에 실패했습니다. 남은 기회 ${3-attempt}/3`;
  n.recruitFeedbackV14={success:false,name:p.name,message:attempt>=3?'설득 3회 실패로 인재가 떠났습니다.':`설득에 실패했습니다. 남은 기회 ${3-attempt}회.`};
 }
 return n;
}
export const talentActionsV11=[
 {id:'media_cover',name:'여론 방어 브리핑',family:'media',grade:1,menu:'언론관리',cost:150,delta:{credibility:2,recognition:2},detail:'불리한 뉴스에 대한 공개 해명',cooldownMonths:3},
 {id:'media_owner',name:'언론사 사장 접촉·부정 청탁',family:'media',grade:3,menu:'언론관리',cost:900,delta:{recognition:5,morality:-6},detail:'고급 언론 참모 전용의 고위험 비공식 접촉'},
 {id:'media_reset',name:'긴급 여론 반전',family:'media',grade:3,menu:'언론관리',cost:550,delta:{trust:3,charm:2},detail:'고급 언론참모의 대응 전략'},
 {id:'policy_budget',name:'정책 백서 발간',family:'policy',grade:1,menu:'정책관리',cost:200,delta:{admin:3,development:2,trust:5},detail:'행정 자료를 체계적으로 분석',cooldownMonths:3},
 {id:'policy_master',name:'국비 사업 설계',family:'policy',grade:3,menu:'정책관리',cost:650,delta:{development:6,admin:4,trust:7},detail:'전문 참모가 장기 정책을 지원'},
 {id:'network_event',name:'지역 친목 간담회',family:'network',grade:1,menu:'지역관리',cost:120,delta:{network:4,recognition:2,trust:4},detail:'주민 간 만남을 조직',cooldownMonths:3},
 {id:'network_recruit',name:'인재 추천 네트워크',family:'network',grade:2,menu:'지역관리',cost:200,delta:{organization:3,network:4},detail:'재야 인재를 소개받음'},
 {id:'finance_small',name:'선거 회계·지출 점검',family:'finance',grade:1,menu:'선거관리',cost:180,delta:{credibility:2,admin:1},detail:'선거 자금 집행 내역과 증빙을 점검합니다. 정치자금을 지출하는 활동입니다.',cooldownMonths:3},
 {id:'finance_major',name:'집중 유세 운영비 집행',family:'finance',grade:3,menu:'선거관리',cost:650,delta:{recognition:3,organization:3},detail:'공개된 선거 계획에 따라 집중 유세 비용을 집행합니다. 정치자금을 지출하는 활동입니다.'},
 {id:'finance_mid_support',name:'후원 기반 다변화',family:'finance',grade:2,menu:'재정관리',cost:100,delta:{정치자금:450,network:3,credibility:2},detail:'중급 재정 참모가 공개 후원 채널을 다변화합니다. 정치자금 450만 원을 확보하고 인맥·신뢰도를 높입니다.'},
 {id:'finance_senior_match',name:'지역기업 공개 매칭 후원',family:'finance',grade:3,menu:'재정관리',cost:350,delta:{정치자금:1200,recognition:4,credibility:5},detail:'고급 재정 참모가 공개 기준에 따라 지역기업 매칭 후원 행사를 설계합니다. 정치자금 1,200만 원을 확보하고 인지도·신뢰도를 높입니다.'},
 {id:'finance_elite_network',name:'광역 후원 네트워크 구축',family:'finance',grade:4,menu:'재정관리',cost:700,delta:{정치자금:2500,recognition:6,credibility:6,network:5},detail:'최고급 재정 참모가 광역 단위의 합법 후원 네트워크를 구축합니다. 정치자금 2,500만 원과 인지도·신뢰도·인맥 상승 효과를 얻습니다.'},
 {id:'organize_rally',name:'핵심 지지자 간담회',family:'organize',grade:1,menu:'선거관리',cost:180,delta:{organization:4,recognition:2},detail:'선거 조직 결집',cooldownMonths:3},
 {id:'organize_guard',name:'조직 이탈 방어',family:'organize',grade:3,menu:'선거관리',cost:260,delta:{organization:5,credibility:2},detail:'조직 안정화'},
 {id:'intel_survey',name:'여론 추세 분석',family:'intel',grade:1,menu:'정적',cost:140,delta:{intelligence:3,sense:2},detail:'공개된 여론 자료를 분석',cooldownMonths:3},
 {id:'intel_advanced',name:'정적 공개자료 검증',family:'intel',grade:3,menu:'정적',cost:350,delta:{credibility:3,recognition:2},detail:'공개 기록의 사실관계 검증'},
 {id:'law_review',name:'선거법 사전 검토',family:'law',grade:1,menu:'선거관리',cost:120,delta:{credibility:3,admin:2},detail:'선거 준법 체계 점검',cooldownMonths:3},
 {id:'law_defense',name:'법적 위기 대응팀',family:'law',grade:3,menu:'정적',cost:380,delta:{credibility:4,crisis:3},detail:'분쟁 발생 시 법률 검토'},
 {id:'shadow_slush',name:'비밀 자금망 확충',family:'shadow',grade:1,menu:'비자금',cost:0,delta:{privateMoney:1000,morality:-4},detail:'불투명한 자금 운용 · 적발 위험',cooldownMonths:3},
 {id:'shadow_power',name:'고위험 밀실 거래',family:'shadow',grade:3,menu:'뇌물',cost:0,delta:{privateMoney:1800,morality:-8},detail:'부정한 거래에서 얻은 현금은 개인 재산으로만 반영됩니다. 정치적 스캔들 위험이 큰 행동'},
 {id:'shadow_rally_terror',name:'유세 방해 및 테러',family:'shadow',grade:2,menu:'범죄조직',cost:250,delta:{pride:3,leadership:2,morality:-6},detail:'상대 후보 유세 현장 방해 및 홍보물 훼손으로 상대 지지 기반을 약화합니다.',cooldownMonths:2},
 {id:'shadow_forced_redev',name:'알박기 철거 및 강제 재개발',family:'shadow',grade:2,menu:'범죄조직',cost:300,delta:{development:8,leadership:3,morality:-7},detail:'지연되던 개발·건설·산단 사업을 강제 추진해 지역 발전도를 급상승시킵니다.',cooldownMonths:2},
 {id:'shadow_paper_contract',name:'이권 사업 독점 및 리베이트',family:'shadow',grade:3,menu:'범죄조직',cost:200,delta:{privateMoney:4100,pride:4,morality:-8},detail:'페이퍼 컴퍼니 수의계약 리베이트로 개인 재산과 자존심을 확보합니다.',cooldownMonths:3},
 {id:'shadow_coverup_witness',name:'증거 인멸 및 증인 회유',family:'shadow',grade:3,menu:'범죄조직',cost:250,delta:{credibility:4,leadership:2,morality:-7},detail:'불리한 비리·수사 의혹의 핵심 증인과 증거를 무마하고 누적 위험도를 낮춥니다.',cooldownMonths:3}
];
export function talentActionDelta(g,action){
 const delta={...action.delta};
 const multiplier={mayor:2,governor:5,seoul:10,president:100}[hiringStage(g)]||1;
 if(action.family==='shadow'){
  if(delta.privateMoney>0)delta.privateMoney=Math.round(delta.privateMoney*multiplier*3);
  const effectsScale={mayor:1.15,governor:1.3,seoul:1.5,president:2}[hiringStage(g)]||1;
  for(const key of Object.keys(delta))if(key!=='privateMoney'&&delta[key]>0)delta[key]=Math.round(delta[key]*effectsScale);
 }
 return delta;
}
export function useTalentActionV11(g,id){
 if(!v07Ready(g))return g;
 const a=talentActionsV11.find(x=>x.id===id);if(!a)return g;
 if(a.menu==='선거관리'&&g.phase!=='campaign')return {...g,notice:'이 활동은 선거 기간에만 실행할 수 있습니다.'};
 if(a.menu==='재정관리'&&g.phase==='campaign')return {...g,notice:'선거 기간에는 재정관리 수입 전략을 실행할 수 없습니다.'};
 if(!hasTalentV11(g,a.family,Math.max(1,a.grade)))return {...g,notice:talentNeedTextV11(a.family,Math.max(1,a.grade))};
 const month=talentMonthV11(g);
 const last=g.talentActionMonthsV11?.[id];
 const nowIndex=(g.date.year||0)*12+(g.date.month||1);
 const lastIndex=last?(()=>{const m=String(last).match(/^(\d+)-(\d+)$/);return m?Number(m[1])*12+Number(m[2]):-99999;})():-99999;
 const cooldown=Math.max(1,a.cooldownMonths||1);
 if(last&&nowIndex-lastIndex<cooldown)return {...g,notice:`${a.name}: ${cooldown}개월에 한 번 사용할 수 있습니다.`};
 const payPersonal=a.menu==='범죄조직';
 if((payPersonal?g.stats.privateMoney:g.stats.정치자금)<a.cost)return {...g,notice:payPersonal?'개인 재산이 부족합니다.':'정치자금이 부족합니다.'};
 const delta=talentActionDelta(g,a);
 const effects={...delta,정치자금:(delta.정치자금||0)-(payPersonal?0:a.cost),
  privateMoney:(delta.privateMoney||0)-(payPersonal?a.cost:0)};
 const syn=a.family==='shadow'?shadowSynergyFactorV28(g):{riskAdd:20,detectReduction:0,synergyActive:false};
 let n={...g,stats:applyDelta(g.stats,effects),talentActionMonthsV11:{...g.talentActionMonthsV11,[id]:month}};
 if(a.id==='shadow_rally_terror'&&n.opponent){
  n.opponent={...n.opponent,support:Math.max(10,(n.opponent.support??45)-4)};
 }
 if(a.id==='shadow_coverup_witness'){
  n.risk=Math.max(0,Math.round((n.risk||0)*0.7));
 }
 if(a.family==='shadow'||a.id==='media_owner'){
  const addRisk=a.family==='shadow'?syn.riskAdd:20;
  n.risk=(n.risk||0)+addRisk;
  n.history=historyAdd(n,`[인재 전략] ${a.name} · ${deltaSummary(effects)}${a.id==='shadow_rally_terror'?' · 상대 후보 지지 기반 -4%':''}${a.id==='shadow_coverup_witness'?' · 누적 위험도 30% 감소':''} · 누적 위험 +${addRisk}${syn.synergyActive?' (시너지 감면 적용)':''}`);
 }else{
  n.history=historyAdd(n,`[인재 전략] ${a.name} · ${deltaSummary(effects)}`);
 }
 n.notice=`${a.name} 실행 완료`;
 return n;
}
const disasterEvents=new Set(['major_disaster','flood','gap_flood','pres_national_disaster_command']);
export function resolveEvent(g,choiceIndex){
 const event=g&&getCurrentEvent(g);
 const choice=event&&getEventChoicesV33(g,event)[choiceIndex];
 const n=resolveEventLegacyV11(g,choiceIndex);
 if(n===g||!n||!n.stats||!g?.stats)return n;
 // When an unexpected crisis erupts, media staff dampens negative coverage.
 const loss=(g.stats.trust||0)-(n.stats.trust||0);
 if(!n.event&&!n.outcome&&choice&&disasterEvents.has(event.id)&&
  ['trust','development','crisis','morality','credibility'].some(stat=>choice.delta?.[stat]<0)){
  n.outcome={title:'재난 대응 결과',message:n.notice||'대응이 늦어져 피해 복구가 지연되고 주민들의 불만이 커졌습니다.',reaction:'anger'};
 }
 if(loss>0&&n.outcome&&hasTalentV11(g,'media',2)){
  const recovery=Math.min(loss,Math.max(1,Math.floor(loss*.35)));
  n.stats=applyDelta(n.stats,{trust:recovery});
  n.history=historyAdd(n,`[언론 방어] 참모의 위기 대응으로 지지도 손실 ${recovery} 감소`);
 }
 return n;
}

// Compatibility migration is non-destructive; existing recruits gain a track/grade.
export function normalizeTalentSaveV11(g){
 if(!g)return g;
 const roster={},seen=new Set(),waiting=[];
 const roleMap={
  '비서실장':'비서실장','총무':'총무','행정담당관':'행정담당관','행정복지국장':'행정담당관','서기':'행정담당관','기획담당관':'기획담당관','기획예산담당관':'기획담당관','정책담당관':'정책담당관','감사법무담당관':'정책담당관','재무담당관':'재무담당관','회계책임자':'재무담당관','마을감사':'재무담당관','홍보담당관':'홍보담당관','홍보책임자':'홍보담당관','현장담당관':'현장담당관','새마을지도자':'현장담당관','부녀회장':'현장담당관','노인회장':'현장담당관','청년회장':'현장담당관','조직부장':'현장담당관','부군수':'비서실장','경제산업국장':'기획담당관','안전건설국장':'현장담당관','보건소장':'정책담당관','농업기술센터소장':'현장담당관','비서':'비서실장','조직부장':'현장담당관'
 };
 const core=CORE_POLITICAL_ROLES_V20;
 for(const [oldRole,raw] of Object.entries(g.roster||{})){
  if(!raw)continue;
  const person=talentEnrichV11(raw);
  if(seen.has(person.id))continue;
  seen.add(person.id);
  let role=roleMap[oldRole]||roleMap[raw.role]||roleMap[raw.assignedRole]||null;
  if(extraStaffRolesV12.includes(oldRole))role=oldRole;
  if(oldRole==='측근 4')role=g.roster['범죄조직']?null:'범죄조직';
  if(role&&!roster[role])roster[role]={...person,role,assignedRole:role};
  else waiting.push({...person,assignedRole:'waiting'});
 }
 for(const raw of (g.waitingList||[])){
  if(!raw)continue;
  const person=talentEnrichV11(raw);
  if(!seen.has(person.id)){waiting.push(person);seen.add(person.id);}
 }
 for(const role of core)if(!Object.prototype.hasOwnProperty.call(roster,role))roster[role]=null;
 const secret=g.hiddenTraitSecret||g.hiddenTrait||g.player?.hiddenTrait||null;
 const player={...(g.player||{})};delete player.hiddenTrait;
 const history=(g.history||[]).filter(h=>!String(h.text||'').startsWith('[히든 특성]'));
 return {...g,player,roster,waitingList:waiting,hiddenTraitSecret:secret,hiddenTrait:null,history};
}
export function tickDay(g){
 const n=tickDayLegacyV11(g);if(n===g||!g||n.elapsedDays===g.elapsedDays)return n;
 let out=n;
 // 능력치 관리 필요 사항은 위험 구간에 처음 진입했을 때 기록창에 남깁니다.
 const watch={stamina:'체력',intelligence:'지력',energy:'기력',pride:'자존심',morality:'도덕성',dignity:'기품',personality:'성품',sense:'센스',charm:'매력',health:'건강',credibility:'신뢰도',crisis:'위기대응력',leadership:'리더십',admin:'행정력',organization:'조직력',stress:'스트레스'};
 const warned={...(g.statCareWarningsV16||{})};
 for(const [key,label] of Object.entries(watch)){
  const value=out.stats?.[key]??0;
  const danger=key==='stress'?value>=80:value<=20;
  if(danger&&!warned[key]){
   out.history=historyAdd(out,`[능력치 관리] ${label} ${value} · 관리가 필요합니다. 아이템 상점에서 관련 물품을 확인하세요.`);
   warned[key]=true;
  }else if(!danger)warned[key]=false;
 }
 out.statCareWarningsV16=warned;
 const monthChanged=n.date.month!==g.date.month||n.date.year!==g.date.year;
 if(monthChanged){
  out=monthlyTalentV11(out);
  const rent=(out.inventory?.fishingBoat?200:0)+(out.inventory?.excavator?150:0)+(out.inventory?.forklift?60:0);
  if(rent){
   out.stats=applyDelta(out.stats,{privateMoney:rent});
   const assets=[out.inventory?.fishingBoat?'어선 200만 원':'',out.inventory?.excavator?'포크레인 150만 원':'',out.inventory?.forklift?'지게차 60만 원':''].filter(Boolean).join(' · ');
   out.history=historyAdd(out,`[임대 수입] 장비 월 대여료 수령 · ${assets} · 개인 재산 +${rent}만 원`);
  }
  // Administrative capacity and regional development contribute slowly to support.
  const change=Math.max(0,Math.min(2,Math.floor(((out.stats.admin||0)+(out.stats.development||0)-100)/45)));
  if(change)out={...out,stats:applyDelta(out.stats,{trust:change})};
  const offer=specialCandidateV11(out);
  if(offer){out.history=historyAdd(out,`[중대뉴스] 삼고초려 인재 등장 · ${offer.name} (${TALENT_GRADES[offer.talentGrade-1].name}, ${TALENT_FAMILIES.find(x=>x.id===offer.talentFamily).name})`,true);}
 }
 // D-DAY와 선거 활동 조건을 충족하면 자동으로 개표 결과를 표시합니다.
 if(out.phase==='campaign'&&electionRemainingV12(out)===0&&!out.event&&!out.outcome&&!out.result){
  out=runElection(out);
 }
 return out;
}
function surveyScore(g){
 let result=pollLegacyV11(g);
 const roster=rosterTalentsV11(g);
 const media=roster.find(p=>p.talentFamily==='media'),policy=roster.find(p=>p.talentFamily==='policy');
 if(media)result+=Math.min(3,media.talentGrade);
 if(policy)result+=Math.min(2,Math.max(0,(g.stats?.admin||0)+(g.stats?.development||0)-100)/35);
 return result;
}
export function electionDifficulty(g){
 if(g.phase==='president')return 0;
 const target=g.campaignTargetPhaseV30||g.retryTargetV36?.targetPhase||nextElectionTargetV30(g).targetPhase;
 return {mayor:0,governor:4,seoul:8,president:12}[target]||0;
}
export function poll(g){
 const score=surveyScore(g);
 const baseline=Number.isFinite(g.surveyBaseline)?50+score-g.surveyBaseline:score;
 return Math.round(Math.max(5,clamp(baseline,5,82)-electionDifficulty(g)));
}
export function doActivity(g,activity){
 const a={...activity};
 if(g.phase==='campaign'&&(g.campaignActions||0)>=3&&a.type==='campaign')return {...g,notice:'선거 활동 3회를 모두 사용했습니다.'};
 const isPersonalOrEducation=personalActivities.some(p=>p.name===a.name)||educationActivities.some(e=>e.name===a.name);
 if(g.phase==='campaign'&&isPersonalOrEducation)return {...g,notice:'선거 기간에는 선거에 집중하기 위해 개인 활동을 할 수 없습니다.'};
 const regionOrPolicy=villageActivities.some(v=>v.name===a.name)||isPersonalOrEducation||Object.values(STAGE_ACTIVITIES_V30).some(items=>items.some(item=>item.name===a.name));
 const month=`${g.date.year}-${g.date.month}`;
 if(regionOrPolicy&&g.localActionMonthsV15?.[a.name]===month)return {...g,notice:'이 활동은 이번 달 이미 진행했습니다.'};
 if(a.type==='campaign'&&g.campaignActivityNames?.includes(a.name))return {...g,notice:'이미 진행한 선거 활동입니다. 다른 활동을 선택하세요.'};
 if(a.type==='campaign'&&!a.independent&&!hasTalentV11(g,'organize'))return {...g,notice:talentNeedTextV11('organize')};
 if(a.name==='지역 개발 사업'&&!hasTalentV11(g,'policy'))return {...g,notice:talentNeedTextV11('policy')};
 const n=doActivityLegacyV11(g,a);
 if(n===g||n.stats===g.stats)return n;
 if(regionOrPolicy)n.localActionMonthsV15={...g.localActionMonthsV15,[a.name]:month};
 if(a.type==='campaign')n.campaignActivityNames=[...(g.campaignActivityNames||[]),a.name];
 if(hasTalentV11(g,'finance')){
  const benefit=Math.min(70,a.cost?Math.round(a.cost*.08):0);
  if(benefit)n.stats=applyDelta(n.stats,{정치자금:benefit});
 }
 return n;
}
export function runElection(g){
 return runElectionLegacyV11(g);
}
export function v07MediaAction(g,action){
 if(action.id==='lobby')return applyRiskLobby(g,'media');
 if(!hasTalentV11(g,'media'))return {...g,notice:talentNeedTextV11('media')};
 const n=mediaBaseV13(g,action);
 if(n===g||n.stats===g.stats)return n;
 if(hasTalentV11(g,'media',2))n.stats=applyDelta(n.stats,{recognition:2,credibility:1});
 const diff=Object.entries(action.delta||{}).filter(([,v])=>v).map(([k,v])=>`${({stamina:'체력',intelligence:'지력',energy:'기력',pride:'자존심',morality:'도덕성',dignity:'기품',personality:'성품',sense:'센스',charm:'매력',health:'건강',credibility:'신뢰도',crisis:'위기대응력',leadership:'리더십',admin:'행정력',organization:'조직력',network:'인맥',stress:'스트레스',trust:'지지도',development:'지역발전도',recognition:'인지도',정치자금:'정치자금',privateMoney:'개인 재산'}[k]||k)} ${v>0?'+':''}${v}`).join(' · ');
 n.notice=`✓ ${action.name} 실행 완료 · 개인 재산 -${action.cost}만 원 · 효과: ${diff}${hasTalentV11(g,'media',2)?' · 언론 인재 보너스: 인지도 +2 · 신뢰도 +1':''}`;
 return n;
}
export function illicitV10(g,kind){
 if(kind==='로비')return {...g,notice:'부정부패 → 로비에서 분야를 선택하세요.'};
 if(!hasTalentV11(g,'shadow',kind==='뇌물'?3:1))return {...g,notice:talentNeedTextV11('shadow',kind==='뇌물'?3:1)};
 const n=illicitV10LegacyV11(g,kind);
 if(n===g)return n;
 if(hasTalentV11(g,'law',2)&&n.risk>g.risk)n.risk=Math.max(g.risk, n.risk-5);
 return n;
}


// V12_CAREER_DDAY
export const careerStageV12=g=>({village:1,campaign:2,gap:1,mayor:2,governor:3,seoul:4,president:5})[g?.phase]||1;
export const rivalsV12=g=>{
 if(g.multiRivalsV31?.length) return g.multiRivalsV31.map((r,i)=>({
  ...r,support:i===0 && g.opponent?.name===r.name ? g.opponent.support : r.support,
  description:[r.title,r.party,r.bio,r.signature].filter(Boolean).join(' · ')
 }));
 const stage=careerStageV12(g);
 const names=['강태산','최성진','윤혜경','박현철','정서윤','오민석','백지훈','서연주'];
 const count=Math.max(2,Math.min(names.length,stage+1));
 return Array.from({length:count},(_,i)=>({
  id:`rival-${i}`,name:i===0?(g.opponent?.name||'강태산'):names[i],
  support:i===0?(g.opponent?.support||45):Math.max(10,42-i*4),
  description:RIVAL_LOCAL_BIOS[i]
 }));
};
const ordinalV12=d=>Date.UTC(d.year,d.month-1,d.day)/86400000;
export const electionRemainingV12=g=>g.campaignDeadlineV12?
 Math.max(0,ordinalV12(g.campaignDeadlineV12)-ordinalV12(g.date)):null;
export function withElectionDeadlineV12(g){
 if(['mayor','governor','seoul','president'].includes(g.phase) && !Number.isFinite(g.surveyBaseline)){
  g={...g,surveyBaseline:surveyScore(g)};
 }

 if(g.history?.some(item=>item.text?.startsWith('[대통령 취임]'))){
  g={...g,history:g.history.map(item=>item.text?.startsWith('[대통령 취임]')
   ? {...item,text:'[대통령 취임] 대한민국 대통령으로 취임했습니다. 임기는 4년입니다.'} : item)};
 }

 if(g.phase==='president'){
  const end=presidentialEndDate(g);
  g={...g,presidentTermEndDate:end};
  if(g.ended && !g.endingReason && ordinalV12(g.date)<ordinalV12(end)){
   g={...g,ended:false,hallOfFameRegistered:false};
  }
 }

 if(RELATION_EVENTS.includes(g.event)&&!relationshipEvent(g))g={...g,event:null};
 // 이전 판본에서 낙선 후 현직으로 돌아간 저장을 공백기로 복구합니다.
 if(g.retryTargetV36 && ['mayor','governor','seoul'].includes(g.phase)){
  g={...g,phase:'gap',role:'지역 정치인'};
 }

 if(['gap','mayor','governor','seoul'].includes(g.phase)){
  const legacyDate=g.nextElectionDateV17;
  // V36 저장에는 개표일 기준 4년 일정이 이미 별도로 보관되어 있습니다.
  const nextElection=g.electionTermEndV36 ?? (
   legacyDate && legacyDate.year-g.date.year>=2
    ? legacyDate
    : fourYearsLaterV17(legacyDate?shiftElectionYears(legacyDate,-1):g.date)
  );
  const earlyOffer=g.event==='election_offer' && ordinalV12(g.date)<ordinalV12(nextElection);
  return {...g,nextElectionDateV17:nextElection,electionTermEndV36:nextElection,event:earlyOffer?null:g.event};
 }
 if(g.phase!=='campaign')return g;
 if(g.campaignCalendarV14)return g;
 return {...g,campaignCalendarV14:true,campaignDeadlineV12:g.campaignDeadlineV12?datePlus(g.campaignDeadlineV12,27):datePlus(g.date,30)};
}

// V13: Player-controlled transfer between personal wealth and political 정치자금.
export function transferPersonalFundsV13(g,amount){
 if(!v07Ready(g))return {...g,notice:'사건 진행 중에는 이체할 수 없습니다.'};
 if(!Number.isSafeInteger(amount)||amount<=0)return {...g,notice:'이체 금액은 1만 원 이상의 정수여야 합니다.'};
 if(amount>(g.stats?.privateMoney||0))return {...g,notice:'개인 재산이 부족합니다.'};
 const n={...g,stats:{...g.stats,privateMoney:g.stats.privateMoney-amount,정치자금:g.stats.정치자금 +amount}};
 n.history=historyAdd(n,`[재산] 개인 재산에서 정치자금으로 ${fmt(amount)}만 원 이체`);
 n.notice=`정치자금 ${fmt(amount)}만 원 이체 완료`;
 return n;
}


// V15_GAMEPLAY: 재정, 낙선 전용 사건, 이벤트 효과 강화
export const GAP_EVENTS_V15=[
 {id:'gap_flood',title:'집중호우 피해 현장',body:'지역 정치인으로서 피해 주민을 도울 방법을 고민합니다. 행정 예산을 직접 집행할 권한은 없습니다.',choices:[
  {text:'이재민을 찾아 위로와 상담을 한다.',cost:15,delta:{personality:4,credibility:3,crisis:1}},
  {text:'자원봉사단에 합류한다.',cost:10,delta:{stamina:2,organization:4,morality:2}},
  {text:'공공기관에 필요한 지원을 건의한다.',delta:{network:3,admin:2,sense:2}},
  {text:'피해 상황을 정리해 공개한다.',delta:{intelligence:3,credibility:2}},
  {text:'개인 재산으로 생필품을 후원한다.',cost:60,delta:{morality:4,personality:3}}
 ]},
 {id:'gap_youth',title:'지역 청년의 고민',body:'청년 일자리 모임에서 지역 정치인의 참여를 요청했습니다.',choices:[
  {text:'청년들의 진로 상담을 돕는다.',delta:{charm:3,personality:3}},
  {text:'취업 정보 공유회를 연다.',cost:20,delta:{organization:2,network:4}},
  {text:'청년 창업 실패 사례를 조사한다.',delta:{intelligence:4,sense:2}},
  {text:'지역 기업인과 대화 자리를 만든다.',cost:15,delta:{network:5,leadership:1}},
  {text:'기존 청년 정책의 개선점을 제안한다.',delta:{admin:3,credibility:2}}
 ]},
 {id:'gap_market',title:'전통시장 활성화',body:'상인들이 매출 감소를 걱정합니다. 현직 공직자는 아니지만 민간 차원에서 참여할 수 있습니다.',choices:[
  {text:'상인회 의견을 직접 듣는다.',delta:{charm:2,personality:3}},
  {text:'지역 상권 홍보 봉사에 참여한다.',cost:10,delta:{recognition:3,organization:2}},
  {text:'시장 이용 실태를 조사한다.',delta:{sense:3,intelligence:2}},
  {text:'상인 자조 모임을 지원한다.',cost:25,delta:{network:3,leadership:2}},
  {text:'지방의회에 상권 대책을 제안한다.',delta:{admin:3,credibility:2}}
 ]},
 {id:'gap_senior',title:'독거 어르신의 부탁',body:'홀로 지내는 어르신들의 생활을 돕는 민간 활동 제안이 왔습니다.',choices:[
  {text:'어르신댁을 방문해 말벗이 된다.',delta:{morality:3,personality:3}},
  {text:'자원봉사 돌봄 활동을 돕는다.',delta:{organization:3,leadership:2}},
  {text:'복지기관에 지원을 연결한다.',delta:{admin:2,network:3}},
  {text:'개인 재산으로 생필품을 지원한다.',cost:30,delta:{morality:4,credibility:2}},
  {text:'지역 돌봄 실태를 연구한다.',delta:{intelligence:3,crisis:2}}
 ]}
];
export const FINANCE_ACTIONS_V15=[
 {id:'small_donors',name:'공개 소액 후원 캠페인',description:'후원자에게 목적과 사용 내역을 공개하여 투명한 정치후원금을 모읍니다.',personal:0,정치자금:400,cost:60},
 {id:'public_event',name:'합법 후원 행사',description:'지역 행사와 공개 후원을 통해 정치자금을 마련합니다.',personal:0,정치자금:850,cost:150},
 {id:'freelance',name:'개인 강연 수입',description:'정치 직무와 무관한 개인 강연 활동으로 수입을 얻습니다.',personal:250,정치자금:0,cost:0},
 {id:'book',name:'원고 집필',description:'저술 원고를 집필해 원고료를 받습니다. 연 1회만 진행할 수 있습니다.',personal:1000,정치자금:0,cost:0,annual:true}
];
export function financeActionV15(g,id){
 if(!v07Ready(g))return g;
 if(g.phase==='campaign')return {...g,notice:'선거 기간에는 재정관리에서 후원금·수입을 받을 수 없습니다.'};
 if(!hasTalentV11(g,'finance'))return {...g,notice:talentNeedTextV11('finance')};
 const a=FINANCE_ACTIONS_V15.find(x=>x.id===id);
 if(!a)return g;
 const key=a.annual?String(g.date.year):`${g.date.year}-${g.date.month}`;
 const usedMap=a.annual?(g.financeActionYearsV17||{}):(g.financeActionMonthsV15||{});
 if(usedMap[id]===key)return {...g,notice:a.annual?'올해 원고 집필은 이미 완료했습니다.':'이번 달 이 재정 활동은 이미 진행했습니다.'};
 if(g.stats.정치자금<a.cost)return {...g,notice:'행사 진행을 위한 정치자금이 부족합니다.'};
 const delta={정치자금:a.정치자금-a.cost,privateMoney:a.personal};
 const n={...g,stats:applyDelta(g.stats,delta),...(a.annual?{financeActionYearsV17:{...(g.financeActionYearsV17||{}),[id]:key}}:{financeActionMonthsV15:{...(g.financeActionMonthsV15||{}),[id]:key}})};
 n.history=historyAdd(n,`[재정관리] ${a.name} · ${a.description} · ${deltaSummary(delta)}`);
 n.notice=`${a.name} 완료`;return n;
}

// V29_FINAL
const KO_STAT_MAP = {
  stamina: '체력',
  intelligence: '지력',
  energy: '기력',
  pride: '자존심',
  morality: '도덕성',
  dignity: '기품',
  personality: '성품',
  sense: '센스',
  charm: '매력',
  health: '건강',
  credibility: '신뢰도',
  crisis: '위기대응력',
  leadership: '리더십',
  admin: '행정력',
  organization: '조직력',
  network: '인맥',
  stress: '스트레스',
  trust: '지지도',
  development: '지역발전도',
  recognition: '인지도',
  정치자금: '정치자금',
  funds: '정치자금',
  privateMoney: '개인 재산'
};

function v29TranslateEffectsInString(str) {
  return String(str || '').replace(
    /\b(stamina|intelligence|energy|pride|morality|dignity|personality|sense|charm|health|credibility|crisis|leadership|admin|organization|network|stress|trust|development|recognition|funds|privateMoney)\b/g,
    (m) => KO_STAT_MAP[m] || m
  );
}

const _origDeltaSummaryV29 = typeof deltaSummary === 'function' ? deltaSummary : null;
if (_origDeltaSummaryV29) {
  deltaSummary = function(delta) {
    return v29TranslateEffectsInString(_origDeltaSummaryV29(delta));
  };
}

const V29_STAGE_META = {
  village: { label: '마을', role: '이장', nextRole: '군수', nextPhase: 'mayor', mult: 1.0, reqTrust: 40 },
  mayor: { label: '군', role: '군수', nextRole: '도지사', nextPhase: 'governor', mult: 1.8, reqTrust: 50 },
  governor: { label: '도', role: '도지사', nextRole: '서울시장', nextPhase: 'seoul', mult: 2.5, reqTrust: 58 },
  seoul: { label: '서울특별시', role: '서울시장', nextRole: '대통령', nextPhase: 'president', mult: 3.0, reqTrust: 65 },
  president: { label: '대한민국', role: '대통령', nextRole: '대통령', nextPhase: 'president', mult: 4.0, reqTrust: 70 }
};

function v29InferStage(g) {
  const p = g?.phase || 'village';
  const r = String(g?.role || '');
  if (p === 'president' || r === '대통령') return 'president';
  if (p === 'seoul' || r === '서울시장') return 'seoul';
  if (p === 'governor' || r === '도지사') return 'governor';
  if (p === 'mayor' || r === '군수') return 'mayor';
  return 'village';
}

const V29_TIER_MULT = (g) => {
  const st = v29InferStage(g);
  return V29_STAGE_META[st]?.mult || 1.0;
};

// 직급별(도지사 · 서울시장 · 대통령) 전용 행정 정책 및 활동
export const STAGE_ACTIVITIES_V30 = {
  governor: [
    { name: '광역 교통망 확충 사업', description: '시·군을 잇는 광역 도로·철도망을 정비해 지역 균형발전을 이끕니다.', days: 20, cost: 2200, delta: { development: 8, admin: 4, trust: 6, recognition: 3 } },
    { name: '도내 균형발전 특별회계 집행', description: '낙후 시·군에 맞춤형 재정을 배분하고 도민 체감 복지를 강화합니다.', days: 18, cost: 1800, delta: { trust: 7, credibility: 4, organization: 3 } },
    { name: '광역 산업클러스터 유치', description: '첨단 농생명·제조 단지를 조성해 광역 일자리와 세수를 확대합니다.', days: 24, cost: 2600, delta: { development: 9, network: 5, recognition: 4 } },
    { name: '도정 현안 시·군 순회 간담회', description: '각 시·군 단체장 및 주민 대표와 소통하며 광역 지지 기반을 결집합니다.', days: 14, cost: 900, delta: { trust: 5, network: 5, leadership: 3 } },
    { name: '광역 후원 네트워크 간담회', description: '광역 단위 합법 후원회를 통해 도정·선거 기반 자금을 마련합니다.', days: 14, cost: 0, income: 2400, delta: { network: 3, recognition: 2 } }
  ],
  seoul: [
    { name: '수도권 광역급행교통 개선', description: '출퇴근 혼잡 완화 및 광역 환승 체계를 개편해 시민 만족도를 높입니다.', days: 20, cost: 3200, delta: { trust: 7, admin: 5, recognition: 5, development: 6 } },
    { name: '청년·신혼 주거안정 공급', description: '도심 역세권 공공주택과 청년 주거 지원을 확대합니다.', days: 22, cost: 3500, delta: { trust: 8, credibility: 5, personality: 3 } },
    { name: '서울 글로벌 금융·혁신 허브', description: '해외 기업과 스타트업을 유치해 수도 경쟁력을 세계 수준으로 끌어올립니다.', days: 24, cost: 3800, delta: { development: 9, intelligence: 4, recognition: 6 } },
    { name: '한강·도심 생태문화 르네상스', description: '시민 여가 공간과 문화 인프라를 확충해 도시 품격을 높입니다.', days: 16, cost: 2000, delta: { charm: 4, dignity: 4, trust: 5 } },
    { name: '수도권 정책 후원 포럼', description: '공개 정책 포럼을 통해 대권 도전을 위한 정치자금을 확보합니다.', days: 14, cost: 0, income: 3400, delta: { network: 4, recognition: 4 } }
  ],
  president: [
    { name: '국가 첨단전략산업 초격차 육성', description: '반도체·AI·에너지 핵심 산업에 국가 역량을 집중해 경제 도약을 이끕니다.', days: 25, cost: 5000, delta: { development: 10, intelligence: 5, recognition: 6, trust: 7 } },
    { name: '민생경제 긴급 추경 및 물가 안정', description: '서민 금융·소상공인 지원과 물가 안정 대책으로 국정 지지도를 끌어올립니다.', days: 20, cost: 4500, delta: { trust: 9, credibility: 6, admin: 5 } },
    { name: '주요국 정상회담 및 통상 외교', description: '전략적 정상외교로 수출 판로를 넓히고 국가 안보와 위상을 강화합니다.', days: 22, cost: 4200, delta: { dignity: 6, leadership: 6, crisis: 5, recognition: 7 } },
    { name: '연금·의료·교육 구조개혁 추진', description: '미래 세대를 위한 3대 구조개혁안을 발표하고 사회적 대타협을 이끕니다.', days: 28, cost: 4000, delta: { admin: 7, credibility: 6, morality: 4, trust: 5 } },
    { name: '국정 성과 대국민 보고회', description: '국정 운영 성과를 투명하게 보고하고 국민과의 직접 소통을 강화합니다.', days: 15, cost: 1800, delta: { trust: 6, credibility: 5, charm: 3 } }
  ]
};

// 직급별 전용 5지선다 사건
export const STAGE_EVENTS_V30 = [
  {
    id: 'camp_youth_townhall_debate',
    stage: 'campaign',
    title: '청년·대학생 타운홀 미팅과 일자리·주거 질의',
    body: '선거 유세 현장에서 청년층이 직접 마이크를 잡고 지역 일자리와 주거·교통 해법을 물으며 날카로운 질문을 쏟아냈습니다.',
    choices: [
      { text: '추상적 구호 대신 구체적 지원 기준과 실행 시기를 솔직하게 답한다.', cost: 130, delta: { credibility: 7, intelligence: 6, trust: 5 } },
      { text: '청년들의 현장 제안 중 실현 가능한 아이디어를 공약에 반영하겠다고 약속한다.', cost: 150, delta: { charm: 7, sense: 7, trust: 5 } },
      { text: '어려운 질문에도 피하지 않고 끝까지 경청하며 소통 의지를 보여준다.', cost: 90, delta: { personality: 6, leadership: 6, trust: 4 } },
      { text: '청년 멘토단·현장 정책팀과 함께 후속 간담회를 이어가기로 한다.', cost: 170, delta: { organization: 6, network: 6, recognition: 4 } },
      { text: '준비된 원고 위주로만 짧게 답하고 자리를 뜬다.', cost: 0, delta: { trust: -6, charm: -4 } }
    ]
  },
  {
    id: 'camp_pledge_factcheck_clash',
    stage: 'campaign',
    title: '공약 재원 검증 보도와 캠프 대응',
    body: '지역 언론과 상대 캠프가 대표 공약의 예산 추계와 실현 가능성을 문제 삼으며 공세 수위를 끌어올리고 있습니다.',
    choices: [
      { text: '항목별 재원 조달 계획과 연차별 예산표를 공개해 정면 반박한다.', cost: 160, delta: { intelligence: 8, credibility: 6, admin: 5 } },
      { text: '과도한 항목은 현실에 맞게 조정하고 핵심 공약에 역량을 집중한다.', cost: 120, delta: { sense: 7, credibility: 6, leadership: 5 } },
      { text: '전문가 자문단의 검토 의견을 덧붙여 정책 신뢰도를 높인다.', cost: 140, delta: { network: 6, intelligence: 6, trust: 4 } },
      { text: '주민들이 체감하는 생활 공약 중심으로 메시지를 재정비한다.', cost: 100, delta: { recognition: 6, trust: 5, charm: 4 } },
      { text: '정치적 공세라며 구체적 해명 없이 반박만 이어간다.', cost: 0, delta: { credibility: -7, trust: -5 } }
    ]
  },
  {
    id: 'camp_volunteer_morale_drop',
    stage: 'campaign',
    title: '연일 이어지는 강행군 속 선거운동원 피로 누적',
    body: '선거 후반부로 갈수록 유세단과 자원봉사자들의 체력이 바닥나고 일정 조율에 작은 실수들이 잦아지며 캠프 분위기가 가라앉고 있습니다.',
    choices: [
      { text: '교대 순번과 휴식 시간을 정비해 팀 전체의 컨디션을 끌어올린다.', cost: 140, delta: { organization: 7, leadership: 6, energy: 5 } },
      { text: '현장 운동원들에게 따뜻한 식사와 격려 인사를 전하며 사기를 북돋운다.', cost: 180, delta: { personality: 7, charm: 6, trust: 4 } },
      { text: '핵심 거점 중심으로 동선을 압축해 효율과 집중도를 높인다.', cost: 110, delta: { admin: 7, sense: 6, crisis: 4 } },
      { text: '실무진과 역할을 명확히 재분담해 현장 혼선을 줄인다.', cost: 80, delta: { crisis: 6, organization: 6, leadership: 4 } },
      { text: '선거 막판이니 쉬지 말고 일정을 그대로 밀어붙인다.', cost: 0, delta: { organization: -6, energy: -8 } }
    ]
  },
  {
    id: 'camp_swing_district_push',
    stage: 'campaign',
    title: '초박빙 경합지 판세 흔들기 막판 유세',
    body: '여론조사 오차범위 안에서 치열한 접전이 펼쳐지는 경합 지역의 표심이 전체 승패를 좌우할 핵심 변수로 떠올랐습니다.',
    choices: [
      { text: '경합지 현장에 머무르며 밀착 유세와 골목 인사를 집중한다.', cost: 200, delta: { recognition: 7, trust: 6, stamina: -6 } },
      { text: '해당 지역 현안 맞춤형 공약과 해결 의지를 강하게 각인시킨다.', cost: 160, delta: { sense: 7, leadership: 6, trust: 5 } },
      { text: '지역 내 인망 있는 인사·단체와 협력해 지지 기반을 넓힌다.', cost: 190, delta: { network: 7, organization: 6, trust: 4 } },
      { text: '상대 약점보다 우리 후보의 진정성과 준비된 역량을 부각한다.', cost: 110, delta: { credibility: 7, charm: 6, trust: 4 } },
      { text: '판세가 불투명하다며 기존 유세 동선만 유지한다.', cost: 0, delta: { sense: -5, trust: -4 } }
    ]
  },
  {
    id: 'fam_parents_hospital_visit',
    stage: 'family',
    title: '부모님 병원 동행과 안부 살피기',
    body: '정치 일정에 쫓기다 보니 부모님의 병원 진료나 일상 속 불편을 제때 챙기지 못했다는 마음에 시간을 내어 함께하기로 했습니다.',
    choices: [
      { text: '병원 진료에 직접 동행하고 의사 설명을 꼼꼼히 챙긴다.', cost: 90, delta: { morality: 7, personality: 6, stress: -10 }, personalDelta: -90 },
      { text: '부모님과 함께 식사하며 근황과 건강 상태를 차분히 여쭙는다.', cost: 70, delta: { trust: 5, personality: 6, stress: -9 }, personalDelta: -70 },
      { text: '집안일이나 생활 불편을 덜어드릴 수 있는 도구를 마련해 드린다.', cost: 110, delta: { morality: 6, sense: 5, health: 4 }, personalDelta: -110 },
      { text: '자주 찾아뵙지 못한 마음을 담아 진심 어린 안부를 전한다.', cost: 30, delta: { personality: 6, trust: 4, stress: -6 }, personalDelta: -30 },
      { text: '급한 일정이 생겼다며 다음 기회로 미룬다.', cost: 0, delta: { morality: -5, stress: 7 } }
    ]
  },
  {
    id: 'fam_spouse_honest_talk',
    stage: 'family',
    title: '배우자·연인과의 진솔한 대화와 이해',
    body: '예측하기 어려운 일정과 외부 시선 속에서 가족이 함께 감당해야 하는 무게가 커지며, 서로의 마음을 터놓고 이야기할 시간이 필요해졌습니다.',
    choices: [
      { text: '고마움과 미안함을 솔직히 전하고 서로의 고충을 깊이 듣는다.', cost: 50, delta: { personality: 7, charm: 6, stress: -12 }, personalDelta: -50 },
      { text: '둘만의 조용한 시간을 보내며 일상의 긴장을 내려놓는다.', cost: 120, delta: { stress: -16, health: 4, charm: 4 }, personalDelta: -120 },
      { text: '앞으로의 계획과 가족이 지킬 선을 함께 합의한다.', cost: 40, delta: { leadership: 5, credibility: 5, stress: -8 }, personalDelta: -40 },
      { text: '작은 꽃다발이나 편지로 평소 전하지 못한 마음을 표현한다.', cost: 60, delta: { charm: 6, personality: 5, trust: 3 }, personalDelta: -60 },
      { text: '서로 피곤하다는 이유로 대화를 짧게 넘긴다.', cost: 0, delta: { trust: -5, stress: 6 } }
    ]
  },
  {
    id: 'fam_child_school_event',
    stage: 'family',
    title: '자녀의 학교 행사·성장 순간 함께하기',
    body: '자녀의 발표회나 중요한 학교 일정이 잡혔지만, 공적 일정과 겹쳐 참석 여부를 고민해야 하는 상황이 찾아왔습니다.',
    choices: [
      { text: '일정을 조정해 현장에 찾아가 따뜻한 응원과 박수를 보낸다.', cost: 80, delta: { personality: 7, trust: 6, stress: -11 }, personalDelta: -80 },
      { text: '함께하지 못할 부분이 있다면 미리 약속을 잡고 별도의 시간을 만든다.', cost: 60, delta: { credibility: 6, personality: 5, trust: 4 }, personalDelta: -60 },
      { text: '자녀가 좋아하는 활동이나 선물을 준비해 성장을 축하한다.', cost: 100, delta: { charm: 6, trust: 5, stress: -8 }, personalDelta: -100 },
      { text: '자녀의 이야기를 귀 기울여 들으며 스스로의 생각을 존중한다.', cost: 30, delta: { sense: 6, morality: 5, trust: 4 }, personalDelta: -30 },
      { text: '일정이 바쁘다며 연락만 남기고 넘긴다.', cost: 0, delta: { trust: -6, stress: 6 } }
    ]
  },
  {
    id: 'fam_home_repair_comfort',
    stage: 'family',
    title: '집안 환경 정비와 가족 휴식 공간 만들기',
    body: '오랜 시간 손보지 못한 집안 곳곳의 불편이나 계절 변화에 맞춰, 가족이 편히 쉴 수 있는 집안 환경을 가꾸고 싶다는 생각이 들었습니다.',
    choices: [
      { text: '난방·조명·수납 등 생활 불편 요소를 손봐 쾌적하게 만든다.', cost: 130, delta: { health: 6, stress: -14, trust: 4 }, personalDelta: -130 },
      { text: '가족 모두가 함께 모여 영화나 보드게임을 즐기는 저녁을 만든다.', cost: 50, delta: { stress: -12, charm: 5, energy: 5 }, personalDelta: -50 },
      { text: '각자의 휴식 공간과 취미 시간을 존중하는 생활 규칙을 정한다.', cost: 30, delta: { admin: 5, personality: 5, stress: -8 }, personalDelta: -30 },
      { text: '건강한 집밥 재료로 든든한 한 끼를 함께 준비한다.', cost: 70, delta: { health: 6, morality: 5, stress: -9 }, personalDelta: -70 },
      { text: '당장 급하지 않다며 집안 정리를 미룬다.', cost: 0, delta: { stress: 5 } }
    ]
  },{
    id: 'camp_tv_debate_clash',
    stage: 'campaign',
    title: '후보 정책 토론회 및 핵심 쟁점 공방',
    body: '선거 막판 주요 후보들이 한자리에 모여 지역 현안과 재원 조달 방안을 두고 치열한 토론을 벌입니다. 화면 너머 유권자들의 시선이 집중되고 있습니다.',
    choices: [
      { text: '구체적 수치와 실행 일정으로 상대 공약의 허점을 짚어낸다.', cost: 180, delta: { intelligence: 7, credibility: 6, trust: 5 } },
      { text: '복잡한 쟁점을 쉬운 생활 언어로 풀어내며 현장 공감을 얻는다.', cost: 120, delta: { charm: 7, recognition: 6, trust: 5 } },
      { text: '네거티브 공방 대신 내 비전과 정책 로드맵을 차분히 강조한다.', cost: 100, delta: { credibility: 7, morality: 5, trust: 4 } },
      { text: '예상치 못한 질문에도 침착하게 대응하며 위기관리력을 보인다.', cost: 140, delta: { crisis: 7, leadership: 6, trust: 4 } },
      { text: '토론 준비가 부족하다며 원론적인 답변만 되풀이한다.', cost: 0, delta: { trust: -6, recognition: -4 } }
    ]
  },
  {
    id: 'camp_market_rallies_surge',
    stage: 'campaign',
    title: '전통시장·역세권 집중 유세와 인파 변수',
    body: '유동 인구가 많은 시장과 역세권에 유세단을 집중 투입하려 하지만, 날씨 변화와 경쟁 캠프의 동선 겹침이라는 변수가 생겼습니다.',
    choices: [
      { text: '출퇴근·장보기 시간대에 맞춰 핵심 메시지만 짧고 강하게 전한다.', cost: 160, delta: { sense: 7, recognition: 6, trust: 5 } },
      { text: '유세단·자원봉사자를 권역별로 촘촘히 배치해 현장 열기를 끌어올린다.', cost: 220, delta: { organization: 7, energy: 5, trust: 5 } },
      { text: '상인·시민 한 사람 한 사람과 눈을 맞추며 진심을 전한다.', cost: 90, delta: { personality: 6, charm: 6, trust: 4 } },
      { text: '현장 상황을 실시간 파악해 혼잡 없이 안전하게 유세를 마친다.', cost: 130, delta: { crisis: 6, admin: 5, credibility: 4 } },
      { text: '일정이 꼬였다며 유세 일정을 축소한다.', cost: 0, delta: { recognition: -6, trust: -5 } }
    ]
  },
  {
    id: 'camp_endorsement_rumor',
    stage: 'campaign',
    title: '선거 중반 지지 선언과 근거 없는 소문 대응',
    body: '지역 주요 인사의 지지 선언 소식이 전해지는 한편, 온라인을 중심으로 확인되지 않은 루머가 퍼지며 캠프 대응 속도가 중요해졌습니다.',
    choices: [
      { text: '사실관계를 명확히 정리한 입장문과 증빙 자료를 신속히 낸다.', cost: 110, delta: { credibility: 7, intelligence: 5, trust: 5 } },
      { text: '지지 선언 세력과 함께 정책 연대 방향을 발표해 기세를 탄다.', cost: 190, delta: { network: 7, organization: 6, recognition: 4 } },
      { text: '감정적 대응을 자제하고 민생 현장 행보로 정면 돌파한다.', cost: 80, delta: { leadership: 6, sense: 6, trust: 4 } },
      { text: '허위 사실 유포에 대비해 법적·제도적 대응 체계를 갖춘다.', cost: 150, delta: { admin: 6, crisis: 6, pride: 3 } },
      { text: '소문을 의식해 대외 일정을 줄이고 몸을 낮춘다.', cost: 0, delta: { trust: -6, leadership: -5 } }
    ]
  },
  {
    id: 'camp_final_48h_push',
    stage: 'campaign',
    title: '투표일 임박·부동층 마음을 움직일 마지막 승부수',
    body: '선거일이 눈앞으로 다가온 가운데 아직 마음을 정하지 못한 부동층과 투표 참여율이 최종 결과를 가를 핵심 변수로 떠올랐습니다.',
    choices: [
      { text: '투표 참여 독려 캠페인과 핵심 공약 요약 메시지를 총력 발신한다.', cost: 240, delta: { recognition: 7, trust: 6, organization: 5 } },
      { text: '막판까지 현장을 돌며 마지막 한 표라도 더 호소한다.', cost: 150, delta: { stamina: -8, trust: 6, leadership: 6 } },
      { text: '지역 원로·현장 인사들과 함께 신뢰 회복 호소문을 발표한다.', cost: 170, delta: { network: 6, credibility: 6, trust: 5 } },
      { text: '캠프 전체 점검과 투표 참관·개표 준비를 빈틈없이 마무리한다.', cost: 120, delta: { admin: 7, crisis: 6, organization: 4 } },
      { text: '여론조사 추이만 지켜보며 새로운 메시지를 내지 않는다.', cost: 0, delta: { sense: -5, trust: -4 } }
    ]
  },
  {
    id: 'fam_weekend_trip_bond',
    stage: 'family',
    title: '바쁜 일정 속 가족과의 짧은 주말 나들이',
    body: '연이은 일정과 전화 통화 속에 가족과 제대로 된 시간을 보내지 못했다는 생각이 들어, 짧은 주말 동안 함께 시간을 보내기로 했습니다.',
    choices: [
      { text: '휴대폰을 잠시 내려놓고 가족이 원하는 곳으로 나들이를 떠난다.', cost: 110, delta: { stress: -16, personality: 6, trust: 4 }, personalDelta: -110 },
      { text: '집에서 함께 맛있는 음식을 준비하며 소소한 대화를 나눈다.', cost: 60, delta: { stress: -12, health: 4, trust: 3 }, personalDelta: -60 },
      { text: '앞으로의 일정과 고민을 솔직하게 털어놓고 가족의 조언을 듣는다.', cost: 40, delta: { trust: 5, sense: 4, stress: -8 }, personalDelta: -40 },
      { text: '가족 구성원 각자의 취향을 맞춘 작은 선물을 준비한다.', cost: 90, delta: { charm: 5, personality: 5, trust: 3 }, personalDelta: -90 },
      { text: '급한 일이 생겼다며 약속을 다음 주로 미룬다.', cost: 0, delta: { stress: 8, trust: -5 } }
    ]
  },
  {
    id: 'fam_health_checkup_care',
    stage: 'family',
    title: '가족 건강 검진과 생활 습관 돌보기',
    body: '최근 들어 가족 중 누군가의 피로 누적이나 건강 이상 징후가 보여, 건강 검진과 생활 리듬 정비가 필요한 시점입니다.',
    choices: [
      { text: '종합 건강 검진과 전문의 진료를 예약해 꼼꼼히 챙긴다.', cost: 140, delta: { health: 8, morality: 5, stress: -10 }, personalDelta: -140 },
      { text: '식단 관리와 가벼운 산책·운동 루틴을 가족 함께 시작한다.', cost: 50, delta: { health: 6, stamina: 5, trust: 3 }, personalDelta: -50 },
      { text: '가사·일상 부담을 나누어 가족이 충분히 쉴 수 있게 돕는다.', cost: 40, delta: { personality: 6, morality: 5, stress: -7 }, personalDelta: -40 },
      { text: '영양제와 건강 식재료를 챙기며 컨디션을 보살핀다.', cost: 80, delta: { health: 5, energy: 5, trust: 3 }, personalDelta: -80 },
      { text: '바쁘다는 핑계로 건강 챙기기를 뒤로 미룬다.', cost: 0, delta: { health: -6, stress: 7 } }
    ]
  },
  {
    id: 'fam_career_milestone_talk',
    stage: 'family',
    title: '가족의 진로·학업·인생 고민 함께 나누기',
    body: '가족 구성원이 진로 선택이나 새로운 도전을 앞두고 고민을 털어놓았습니다. 부모이자 정치인으로서 어떤 태도로 마주할지가 중요합니다.',
    choices: [
      { text: '성급한 조언보다 끝까지 경청하며 스스로 결정하도록 응원한다.', cost: 50, delta: { personality: 7, leadership: 5, trust: 4 }, personalDelta: -50 },
      { text: '현실적인 준비 과정과 장단점을 차분히 함께 따져본다.', cost: 60, delta: { intelligence: 6, admin: 5, trust: 4 }, personalDelta: -60 },
      { text: '새로운 도전에 필요한 학습·경험 기회를 현실적으로 뒷받침한다.', cost: 130, delta: { morality: 6, trust: 5, sense: 4 }, personalDelta: -130 },
      { text: '정치인 가족으로서 겪는 부담과 기대에 대해서도 진솔히 대화한다.', cost: 40, delta: { credibility: 5, charm: 5, stress: -8 }, personalDelta: -40 },
      { text: '당장 큰일 아니라며 이야기를 짧게 넘긴다.', cost: 0, delta: { trust: -5, personality: -3 } }
    ]
  },
  {
    id: 'fam_home_anniversary_gathering',
    stage: 'family',
    title: '가족 기념일과 안부 챙기기',
    body: '기념일이나 명절을 맞아 가족들이 한자리에 모이게 되었습니다. 바쁜 일상 속에서 잊기 쉬운 고마움을 전할 수 있는 시간입니다.',
    choices: [
      { text: '정성스러운 식사 자리를 마련해 그동안의 고마움을 전한다.', cost: 120, delta: { trust: 6, charm: 5, stress: -12 }, personalDelta: -120 },
      { text: '오래된 사진과 추억을 꺼내며 웃음꽃을 피운다.', cost: 50, delta: { personality: 6, energy: 5, stress: -10 }, personalDelta: -50 },
      { text: '먼 곳에 있는 친척·가족에게도 안부 연락과 마음을 전한다.', cost: 70, delta: { network: 5, morality: 5, trust: 4 }, personalDelta: -70 },
      { text: '가벼운 편지나 메시지로 진심 어린 마음을 남긴다.', cost: 20, delta: { sense: 5, personality: 4, trust: 3 }, personalDelta: -20 },
      { text: '일정이 늦어져 자리만 짧게 얼굴을 비추고 나온다.', cost: 0, delta: { trust: -4, stress: 5 } }
    ]
  },{
    id: 'gap_field_listening_tour',
    stage: 'gap',
    title: '조용한 골목·시장 현장 청취 행보',
    body: '선거 직후의 소란이 가라앉자 현장에서 만난 시민들이 직함 없는 상태에서도 진심 어린 말을 건네며 지역의 현실을 들려주고 있습니다.',
    choices: [
      { text: '골목 상인과 주민들의 애로사항을 수첩에 꼼꼼히 기록하며 듣는다.', cost: 40, delta: { sense: 7, trust: 6, personality: 5 } },
      { text: '생활 불편 사항을 정리해 지역 현안 개선 메모로 남긴다.', cost: 60, delta: { admin: 6, intelligence: 6, credibility: 4 } },
      { text: '작은 모임을 열어 주민들이 서로의 고민을 나누게 한다.', cost: 90, delta: { organization: 6, trust: 5, charm: 4 } },
      { text: '청년·자영업자들과 허심탄회하게 대화하며 세대 간 시선을 넓힌다.', cost: 70, delta: { charm: 6, sense: 6, trust: 4 } },
      { text: '마음의 여유가 생길 때까지 외출과 모임을 줄인다.', cost: 0, delta: { stress: -12, energy: 6 } }
    ]
  },
  {
    id: 'gap_column_essay_series',
    stage: 'gap',
    title: '지역 신문·온라인 매체 칼럼 연재 제안',
    body: '지역 사정과 정책에 대한 시각을 담은 칼럼을 정기 기고해 달라는 제의가 들어왔습니다. 공백기 동안 생각을 정리하고 이름을 알릴 기회입니다.',
    choices: [
      { text: '현장 경험과 구체적 대안을 담은 칼럼을 꾸준히 연재한다.', cost: 50, delta: { recognition: 7, intelligence: 7, credibility: 6 } },
      { text: '감정적 논쟁보다 균형 잡힌 시선과 해법을 담아 신뢰를 쌓는다.', cost: 40, delta: { credibility: 7, morality: 6, sense: 5 } },
      { text: '지역의 미래 비전과 생활 밀착형 주제를 알기 쉽게 풀어쓴다.', cost: 60, delta: { charm: 6, recognition: 6, trust: 4 } },
      { text: '동료·전문가들의 피드백을 받으며 글의 완성도를 높인다.', cost: 80, delta: { intelligence: 7, network: 5, leadership: 4 } },
      { text: '글쓰기 부담이 크다며 기고 제안을 정중히 사양한다.', cost: 0, delta: { stress: -6 } }
    ]
  },
  {
    id: 'gap_youth_mentoring_camp',
    stage: 'gap',
    title: '지역 청년 진로·창업 멘토링 참여',
    body: '지역 청년 모임에서 진로 고민과 지역 정착 경험을 나눌 멘토로 참여해 달라고 요청했습니다. 새로운 세대와 호흡할 수 있는 자리입니다.',
    choices: [
      { text: '실패와 도전의 경험을 솔직하게 나누며 청년들을 격려한다.', cost: 50, delta: { charm: 7, personality: 7, trust: 5 } },
      { text: '지역 자원을 활용한 소규모 프로젝트 구상을 함께 다듬는다.', cost: 110, delta: { development: 5, intelligence: 6, organization: 5 } },
      { text: '관심 분야별 선배·전문가를 연결해 실질적 도움을 준다.', cost: 90, delta: { network: 7, leadership: 5, trust: 4 } },
      { text: '청년들이 겪는 현실적 어려움을 경청하며 정책 감각을 키운다.', cost: 30, delta: { sense: 7, morality: 5, trust: 4 } },
      { text: '지금은 조언할 처지가 아니라며 다음 기회로 미룬다.', cost: 0, delta: { pride: -4, charm: -3 } }
    ]
  },
  {
    id: 'gap_budget_self_audit',
    stage: 'gap',
    title: '공백기 가계·활동비 점검과 재정 균형 맞추기',
    body: '선거를 치르며 지출이 늘어난 만큼 공백기 동안 개인 재정과 활동비 흐름을 점검해 무리 없이 버틸 수 있는 구조를 잡아야 합니다.',
    choices: [
      { text: '불필요한 지출을 줄이고 저축·자금 계획을 촘촘히 세운다.', cost: 0, delta: { admin: 6, intelligence: 5, stress: -8 }, personalDelta: 220 },
      { text: '전문가 상담을 통해 자산과 지출 구조를 합리적으로 재편한다.', cost: 70, delta: { intelligence: 7, admin: 6, credibility: 4 } },
      { text: '소액이라도 안정적인 수입원을 마련해 생활 기반을 다진다.', cost: 0, delta: { sense: 5, trust: 2 }, personalDelta: 280 },
      { text: '최소한의 생활비만 남기고 나머지는 차기 준비금으로 구분한다.', cost: 0, delta: { leadership: 5, admin: 5, pride: 3 } },
      { text: '당장 급한 돈 문제는 아니라며 가계 점검을 미룬다.', cost: 0, delta: { stress: 5 } }
    ]
  },
  {
    id: 'gap_civic_committee_work',
    stage: 'gap',
    title: '지역 사회단체·주민자치 자문 활동',
    body: '지역 공동체 활성화와 취약계층 지원 사업에 자문이나 실무 협력으로 참여해 달라는 요청이 들어왔습니다.',
    choices: [
      { text: '현장 실무를 도우며 지역 단체들과 끈끈한 신뢰를 쌓는다.', cost: 80, delta: { organization: 7, network: 6, trust: 6 } },
      { text: '소외된 이웃을 돌보는 복지·나눔 활동에 직접 팔을 걷어붙인다.', cost: 100, delta: { morality: 8, personality: 7, trust: 6 } },
      { text: '사업 기획과 예산 배분 노하우를 나누며 실질적 성과를 돕는다.', cost: 60, delta: { admin: 7, intelligence: 5, leadership: 4 } },
      { text: '여러 단체의 의견을 조율하며 지역 화합을 이끌어낸다.', cost: 70, delta: { leadership: 6, sense: 6, trust: 5 } },
      { text: '정치적 오해를 살 수 있다며 자문 활동을 고사한다.', cost: 0, delta: { network: -5, organization: -4 } }
    ]
  },
  {
    id: 'gap_rebound_strategy_review',
    stage: 'gap',
    title: '차기 도전 방향 점검과 핵심 약점 보완',
    body: '시간이 흐르면서 다음 선거를 향한 방향성과 그동안 부족했던 역량을 차분히 돌아보고 보완할 시점이 다가왔습니다.',
    choices: [
      { text: '부족했던 능력치와 정책 분야를 정해 집중 훈련에 돌입한다.', cost: 130, delta: { intelligence: 7, leadership: 7, crisis: 6 } },
      { text: '지역 민심의 변화를 살피며 새로운 공약과 메시지를 구상한다.', cost: 90, delta: { sense: 8, recognition: 5, trust: 5 } },
      { text: '신뢰할 수 있는 조력자들과 만나 다음 행보를 차근차근 논의한다.', cost: 110, delta: { network: 7, organization: 6, leadership: 5 } },
      { text: '심신을 재정비하며 장기 레이스를 버틸 체력을 다진다.', cost: 80, delta: { health: 8, stamina: 8, stress: -14 } },
      { text: '아직 결정을 내리기 이르다며 방향 설정을 유보한다.', cost: 0, delta: { leadership: -4, sense: -3 } }
    ]
  },{
    id: 'gap_policy_whitepaper',
    stage: 'gap',
    title: '낙선 성찰과 차기 정책 구상안 집필',
    body: '선거 패배의 아쉬움을 뒤로하고 그간의 현장에서 얻은 교훈을 정리해 다음 도전을 준비할 정책 구상안을 다듬는 시기가 찾아왔습니다.',
    choices: [
      { text: '지역 현안 데이터와 대안 정책을 묶은 정책 보고서를 꼼꼼히 작성한다.', cost: 120, delta: { intelligence: 8, admin: 7, credibility: 6 } },
      { text: '선거 과정에서 놓친 유권자 목소리를 복기하며 소통 방식을 점검한다.', cost: 60, delta: { sense: 7, credibility: 7, leadership: 5 } },
      { text: '전문가·실무자들과 소규모 정책 세미나를 열어 현실성을 높인다.', cost: 180, delta: { network: 7, intelligence: 7, organization: 5 } },
      { text: '핵심 공약의 재원 조달과 우선순위를 차분히 재설계한다.', cost: 90, delta: { admin: 6, leadership: 6, trust: 3 } },
      { text: '당분간 정책 정리 대신 마음을 비우고 휴식에만 전념한다.', cost: 0, delta: { stress: -15, energy: 8 } }
    ]
  },
  {
    id: 'gap_supporter_reunion',
    stage: 'gap',
    title: '낙선 뒤 흩어진 지지자·캠프 자원봉사자 모임',
    body: '선거 결과에 낙담한 자원봉사자와 지지자들이 다시 힘을 내어 모임을 갖자며 연락해 왔습니다. 공백기 조직 유지 방향이 시험대에 올랐습니다.',
    choices: [
      { text: '감사의 뜻을 전하고 정기 봉사·지역 모임으로 자연스럽게 이어간다.', cost: 140, delta: { organization: 8, trust: 6, charm: 6 } },
      { text: '선거 승패를 떠나 지역에 기여하는 시민 모임으로 성격을 다듬는다.', cost: 90, delta: { morality: 7, credibility: 6, organization: 6 } },
      { text: '핵심 실무진과 허심탄회하게 패인을 분석하고 다음을 기약한다.', cost: 80, delta: { leadership: 7, sense: 6, network: 5 } },
      { text: '부담을 주지 않는 선에서 소박한 식사 자리로 고마움을 표한다.', cost: 110, delta: { personality: 7, trust: 5, organization: 4 } },
      { text: '아직 추스를 시간이 필요하다며 모임을 다음 기회로 미룬다.', cost: 0, delta: { organization: -6, trust: -4 } }
    ]
  },
  {
    id: 'gap_local_volunteer_clinic',
    stage: 'gap',
    title: '직함 없는 현장 봉사 및 생활 민원 상담',
    body: '공직 직함은 내려놓았지만 동네 어르신들의 병원 동행, 집수리 봉사, 생활 민원 상담을 요청하는 손길이 꾸준히 이어지고 있습니다.',
    choices: [
      { text: '주말마다 고정 봉사 일정을 잡고 이웃들의 생활 불편을 챙긴다.', cost: 100, delta: { trust: 8, personality: 7, morality: 6 } },
      { text: '전문가·청년들과 연계해 무료 법률·세무·건강 상담을 주선한다.', cost: 150, delta: { network: 7, trust: 7, charm: 5 } },
      { text: '현장에서 들은 민원을 기록해 향후 정책 과제로 축적한다.', cost: 50, delta: { admin: 6, sense: 6, trust: 5 } },
      { text: '혼자 감당하기 벅찬 사안은 복지기관·봉사단체와 연결한다.', cost: 40, delta: { organization: 6, morality: 5, trust: 4 } },
      { text: '공적 권한이 없다는 이유로 현장 활동 거리를 둔다.', cost: 0, delta: { trust: -6, recognition: -4 } }
    ]
  },
  {
    id: 'gap_lecture_invitation',
    stage: 'gap',
    title: '대학·시민단체 특강 및 토론회 초청',
    body: '지역 발전과 지방자치, 청년 진로 등을 주제로 강연이나 패널 토론에 나와 달라는 초청이 들어왔습니다. 대중 접점을 유지할 좋은 기회입니다.',
    choices: [
      { text: '실제 현장 경험과 데이터 중심으로 설득력 있는 강연을 펼친다.', cost: 80, delta: { recognition: 7, intelligence: 6, charm: 6 } },
      { text: '청년·시민 질문을 폭넓게 받으며 격의 없는 소통을 이어간다.', cost: 50, delta: { charm: 7, trust: 5, sense: 5 } },
      { text: '다른 시각의 토론자와 맞붙으며 논리력과 대응력을 단련한다.', cost: 70, delta: { crisis: 6, intelligence: 7, leadership: 5 } },
      { text: '강연 내용을 칼럼·SNS로 정리해 파급력을 넓힌다.', cost: 60, delta: { recognition: 6, credibility: 5, trust: 4 } },
      { text: '선거 여파가 가시지 않았다며 외부 강연을 사양한다.', cost: 0, delta: { recognition: -5, charm: -3 } }
    ]
  },
  {
    id: 'gap_ruling_opposition_shift',
    stage: 'gap',
    title: '당내 노선 재편과 차기 공천 지형 변화',
    body: '선거 결과의 여파로 당내 분위기가 요동치고 차기 공천 규칙과 지역 정치 지형이 재편되면서 입장을 정리해야 할 순간이 왔습니다.',
    choices: [
      { text: '당내 주요 인사들과 폭넓게 소통하며 균형 잡힌 입지를 다진다.', cost: 160, delta: { network: 8, sense: 7, leadership: 5 } },
      { text: '계파 이해보다 유권자 신뢰 회복과 개혁 과제를 앞세운다.', cost: 110, delta: { credibility: 8, morality: 7, trust: 5 } },
      { text: '당직·위원회 활동에 성실히 참여하며 당내 기반을 지킨다.', cost: 90, delta: { organization: 7, network: 6, admin: 4 } },
      { text: '성급한 줄서기 대신 역량을 키우며 때를 기다린다.', cost: 40, delta: { intelligence: 6, pride: 5, crisis: 4 } },
      { text: '정치적 피로감을 이유로 당 활동에서 한발 물러난다.', cost: 0, delta: { network: -6, organization: -5 } }
    ]
  },
  {
    id: 'gap_side_job_livelihood',
    stage: 'gap',
    title: '공백기 생계·자립 기반 정비와 자기관리',
    body: '정치 공백기가 길어질수록 개인 생활과 재정, 체력 관리가 중요해집니다. 다음 도전을 버틸 현실적인 기반을 다져야 할 때입니다.',
    choices: [
      { text: '자문·집필·전문 활동으로 생활 기반을 다지며 재기를 준비한다.', cost: 0, delta: { intelligence: 6, admin: 5, trust: 2 }, personalDelta: 350 },
      { text: '규칙적인 운동과 건강검진으로 체력과 멘탈을 끌어올린다.', cost: 120, delta: { health: 9, stamina: 9, energy: 8 } },
      { text: '가족과 충분한 시간을 보내며 무너진 일상의 균형을 회복한다.', cost: 130, delta: { personality: 7, trust: 4, stress: -18 } },
      { text: '외국어·디지털·정책 역량 학습으로 경쟁력을 보완한다.', cost: 150, delta: { intelligence: 8, sense: 6, leadership: 4 } },
      { text: '지출을 최소화하며 조용히 관망기로 보낸다.', cost: 0, delta: { stress: -8, energy: 5 } }
    ]
  },{
    id: 'pres_defense_reserve_reform',
    stage: 'president',
    title: '국방 인력 구조 개편 및 첨단 과학기술군 전환',
    body: '병역 자원 감소와 드론·AI·우주 등 현대전 양상 변화에 맞춰 군 구조 개편과 간부 처우 개선, 예비전력 강화 방안을 놓고 치열한 논의가 이어지고 있습니다.',
    choices: [
      { text: '초급 간부 처우·주거 개선과 유·무인 복합전투체계 투자를 병행한다.', cost: 1400, delta: { crisis: 9, leadership: 8, development: 7 } },
      { text: '국방 전문가·군 수뇌부·국회와 합동 개혁 로드맵을 마련해 혼선을 줄인다.', cost: 750, delta: { network: 8, admin: 8, credibility: 7 } },
      { text: '장병 복지·복무 여건 개선과 접경·해상 경계 보강을 우선 집행한다.', cost: 1150, delta: { trust: 8, morality: 7, crisis: 7 } },
      { text: '방위산업 수출 확대와 연계해 국방 기술 자립도를 끌어올린다.', cost: 1050, delta: { development: 9, intelligence: 8, recognition: 7 } },
      { text: '기존 병력 유지 기조만 고수하며 구조 개편을 미룬다.', delta: { crisis: -7, leadership: -6 } }
    ]
  },
  {
    id: 'pres_fiscal_rule_debt_limit',
    stage: 'president',
    title: '국가채무 증가 속도와 재정준칙·민생지원 균형',
    body: '경기 둔화와 고령화 지출이 겹치며 국가 재정 건전성을 지켜야 한다는 목소리와 취약계층·내수 회복을 위한 적극 재정 요구가 맞부딪치고 있습니다.',
    choices: [
      { text: '관행적 보조금·낭비성 예산을 구조조정해 민생·미래 투자 재원을 마련한다.', cost: 850, delta: { admin: 9, intelligence: 8, credibility: 7 } },
      { text: '경기 상황에 연동하는 유연한 재정준칙과 중기 재정 계획을 수립한다.', cost: 650, delta: { intelligence: 8, leadership: 7, credibility: 7 } },
      { text: '고물가·고금리 타격을 입은 소상공인·서민층에 선별 지원을 집중한다.', cost: 1250, delta: { trust: 9, morality: 7, personality: 6 } },
      { text: '세입 기반 확충과 탈세·불법 체납 엄단으로 재정 여력을 보완한다.', cost: 600, delta: { admin: 8, morality: 7, leadership: 6 } },
      { text: '재정 논쟁을 피하며 단기 미봉책만 내놓는다.', delta: { credibility: -8, intelligence: -6 } }
    ]
  },
  {
    id: 'pres_media_disinfo_balance',
    stage: 'president',
    title: '딥페이크·허위조작정보 확산과 표현의 자유 논쟁',
    body: '선거·안보·금융 시장을 흔드는 딥페이크와 허위조작정보가 급증하면서 신속한 차단·처벌 강화 요구와 과도한 표현 위축 우려가 팽팽합니다.',
    choices: [
      { text: '악의적 딥페이크·범죄성 허위정보는 엄정 대응하되 표현의 자유 한계를 명확히 한다.', cost: 700, delta: { credibility: 8, intelligence: 8, morality: 7 } },
      { text: '플랫폼 사업자 투명성 의무 강화와 디지털 리터러시 교육을 병행한다.', cost: 800, delta: { admin: 8, sense: 7, trust: 7 } },
      { text: '법조계·언론계·시민사회가 참여하는 독립적 숙의 기구로 기준을 다듬는다.', cost: 500, delta: { network: 8, credibility: 7, leadership: 6 } },
      { text: '금융·재난 사칭 허위정보 신속 차단 기술과 신고 체계를 고도화한다.', cost: 900, delta: { crisis: 8, intelligence: 8, admin: 7 } },
      { text: '민감한 사안이라며 별도 제도 개선 없이 관망한다.', delta: { credibility: -7, crisis: -6 } }
    ]
  },
  {
    id: 'pres_balanced_national_zones',
    stage: 'president',
    title: '지방소멸 대응 기회발전특구 및 공공기관 2차 이전',
    body: '수도권 집중 완화와 지방 자생력 확보를 위한 기회발전특구 지정·세제 혜택과 공공기관 추가 이전을 두고 지역별 기대와 갈등이 교차합니다.',
    choices: [
      { text: '지역 특화 산업과 정주 여건(교육·의료·교통)을 묶어 실질 이전을 유도한다.', cost: 1450, delta: { development: 9, trust: 8, leadership: 8 } },
      { text: '객관적 낙후도·연계성 지표에 따라 단계별 이전과 특구 지정을 추진한다.', cost: 750, delta: { admin: 8, credibility: 8, intelligence: 7 } },
      { text: '지방 이전 기관 임직원과 가족의 주거·학교·경력 지원 대책을 함께 마련한다.', cost: 950, delta: { trust: 8, personality: 7, sense: 6 } },
      { text: '광역 지자체 간 협력 클러스터를 우선 지원해 중복 투자를 줄인다.', cost: 850, delta: { network: 8, admin: 7, development: 7 } },
      { text: '지역 갈등이 크다며 지방균형 정책 추진 속도를 늦춘다.', delta: { trust: -8, leadership: -6 } }
    ]
  },
  {
    id: 'pres_energy_grid_transition',
    stage: 'president',
    title: '국가 전력망 확충 및 원전·재생에너지 전원 믹스',
    body: 'AI 데이터센터와 첨단 산업 전력 수요 급증에 맞서 송전망 건설과 원전·재생에너지 발전 비중 조정을 둘러싼 국가 에너지 전략 논쟁이 뜨겁습니다.',
    choices: [
      { text: '안정적 기저전력과 재생에너지 확대, 국가 기간 송전망 확충을 균형 추진한다.', cost: 1500, delta: { development: 9, intelligence: 8, admin: 8 } },
      { text: '송·변전 설비 경과지 주민 보상·상생 기준을 법제화해 갈등을 줄인다.', cost: 1100, delta: { trust: 8, leadership: 7, credibility: 7 } },
      { text: '전력 계통 유연성과 에너지 저장·스마트 그리드 기술 투자를 늘린다.', cost: 1200, delta: { intelligence: 9, development: 8, crisis: 7 } },
      { text: '산업용·가정용 요금 체계와 에너지 효율 개선 인센티브를 정비한다.', cost: 700, delta: { admin: 8, sense: 7, trust: 6 } },
      { text: '진영 간 이견이 크다며 중장기 에너지 계획을 미룬다.', delta: { development: -8, intelligence: -6 } }
    ]
  },
  {
    id: 'pres_national_unity_ethics',
    stage: 'president',
    title: '고위공직자 기강 확립 및 국민통합 메시지',
    body: '사회 양극화와 정치 갈등이 깊어지는 가운데 고위공직자 청렴 기강 확립과 통합의 리더십을 요구하는 국민적 목소리가 커지고 있습니다.',
    choices: [
      { text: '고위공직자 비위 무관용 원칙을 세우고 이해충돌·재산 투명성을 강화한다.', cost: 550, delta: { morality: 9, credibility: 9, leadership: 7 } },
      { text: '계층·세대·지역 갈등을 줄이는 포용 정책과 국민통합 위원회를 가동한다.', cost: 750, delta: { trust: 8, charm: 8, personality: 7 } },
      { text: '공직사회 적극행정 면책과 성과 보상을 정비해 일하는 분위기를 만든다.', cost: 650, delta: { admin: 8, organization: 8, leadership: 7 } },
      { text: '진영을 넘어 경청하는 현장 소통 행보로 국민 신뢰를 회복한다.', cost: 500, delta: { recognition: 8, trust: 8, charm: 7 } },
      { text: '정치적 득실만 따지며 갈등 봉합에 소극적으로 임한다.', delta: { credibility: -8, trust: -7, morality: -6 } }
    ]
  },{
    id: 'pres_assembly_budget_gridlock',
    stage: 'president',
    title: '국회 본예산·개혁법안 처리 난항과 여야 협치',
    body: '핵심 국정 과제 법안과 내년도 예산안을 두고 국회 다수당과 첨예하게 맞서면서 국정 동력 확보와 협상 돌파구가 시급해졌습니다.',
    choices: [
      { text: '여야 원내지도부와 정례 회동을 열고 핵심 법안·예산 절충안을 조율한다.', cost: 900, delta: { network: 9, leadership: 8, sense: 7 } },
      { text: '국민 대상 국정 설명과 투명한 재정·입법 근거 공개로 여론을 설득한다.', cost: 700, delta: { trust: 8, credibility: 8, recognition: 7 } },
      { text: '비쟁점 민생·안보 법안부터 우선 처리하고 쟁점 과제는 숙의 과정을 둔다.', cost: 650, delta: { admin: 8, intelligence: 7, credibility: 6 } },
      { text: '국무총리·장관·수석 라인을 총동원해 상임위별 설득과 정책 조정을 벌인다.', cost: 800, delta: { organization: 8, leadership: 7, admin: 7 } },
      { text: '타협 없는 강경 기조를 고수하며 여론전만 이어간다.', delta: { network: -9, leadership: -6, trust: -6 } }
    ]
  },
  {
    id: 'pres_semiconductor_supply_pact',
    stage: 'president',
    title: '글로벌 통상 압박과 첨단 반도체·배터리 공급망 외교',
    body: '주요 교역국의 수출 통제·보조금 정책 변화와 관세 압박이 겹치면서 국내 주력 산업의 공급망 안정과 정상 외교 해법이 요구됩니다.',
    choices: [
      { text: '정상회담과 산업·통상 장관급 협의로 핵심 소재·장비 공급망을 확보한다.', cost: 1300, delta: { network: 10, development: 9, leadership: 8 } },
      { text: '국내 R&D 세제 지원과 소부장 국산화를 병행해 외부 충격에 대비한다.', cost: 1500, delta: { development: 10, intelligence: 8, admin: 8 } },
      { text: '다자 무역 틀과 우방국 연대를 활용해 일방적 통상 규제를 완화한다.', cost: 950, delta: { intelligence: 9, network: 8, credibility: 7 } },
      { text: '수출 기업 금융·물류 지원 패키지를 가동해 중소·중견기업 피해를 막는다.', cost: 1100, delta: { trust: 8, development: 8, sense: 6 } },
      { text: '통상 환경 변화를 관망하며 기존 무역 기조만 유지한다.', delta: { development: -8, network: -6 } }
    ]
  },
  {
    id: 'pres_border_security_crisis',
    stage: 'president',
    title: '접경 지역 군사 긴장 고조 및 국가 안보 태세 점검',
    body: '접경 해역과 비무장지대 인근에서 도발 징후와 군사 긴장이 높아지면서 국민 불안 진정과 빈틈없는 안보 대비 태세가 시험대에 올랐습니다.',
    choices: [
      { text: '군 대비태세를 최고 수준으로 격상하되 우발 충돌 방지를 위한 소통 채널을 유지한다.', cost: 1200, delta: { crisis: 10, leadership: 9, credibility: 7 } },
      { text: '국가안전보장회의(NSC)를 긴급 소집하고 우방국과 실시간 정보를 공유한다.', cost: 850, delta: { network: 9, intelligence: 8, crisis: 8 } },
      { text: '접경 지역 주민 안전·대피 체계와 민방위 경보를 즉시 점검한다.', cost: 750, delta: { admin: 8, trust: 8, crisis: 7 } },
      { text: '대국민 담화로 침착한 대응과 안보 신뢰를 강조하며 동요를 막는다.', cost: 500, delta: { recognition: 8, charm: 7, trust: 7 } },
      { text: '상황을 축소 발표하며 정례 보고 수준으로만 대응한다.', delta: { crisis: -10, credibility: -9, trust: -8 } }
    ]
  },
  {
    id: 'pres_demographic_pension_reform',
    stage: 'president',
    title: '초저출생·고령화 대응 및 연금·돌봄 구조개혁',
    body: '인구 감소 속도와 미래 세대 부담 완화를 위한 연금·주거·일가정 양립 구조개혁이 국가 생존 과제로 떠오르며 각계 이해관계가 충돌합니다.',
    choices: [
      { text: '세대 간 형평성과 재정 지속가능성을 함께 담은 단계적 개혁안을 제시한다.', cost: 1400, delta: { leadership: 9, credibility: 8, intelligence: 8 } },
      { text: '주거·육아·탄력근무 지원을 대폭 늘려 청년층의 체감 부담을 낮춘다.', cost: 1600, delta: { trust: 9, development: 8, morality: 7 } },
      { text: '노사·청년·전문가가 참여하는 사회적 대타협 기구로 공론화를 이끈다.', cost: 750, delta: { organization: 8, network: 8, credibility: 7 } },
      { text: '고령자 계속고용과 AI·자동화 생산성 제고를 결합한 인력 해법을 추진한다.', cost: 1150, delta: { intelligence: 9, admin: 8, development: 7 } },
      { text: '갈등 소지가 크다며 구조개혁 논의를 다음 정권으로 넘긴다.', delta: { leadership: -8, trust: -7 } }
    ]
  },
  {
    id: 'pres_national_disaster_command',
    stage: 'president',
    title: '대형 산불·태풍 전국 동시 피해 및 중앙재난대책본부 가동',
    body: '기상이변으로 전국 여러 지역에서 대형 산불과 호우·강풍 피해가 동시에 발생하면서 중앙정부 총력 대응과 복구 컨트롤타워 역할이 요구됩니다.',
    choices: [
      { text: '중앙재난대책본부를 직접 주재하고 군·경·소방·가용 자원을 총투입한다.', cost: 1450, delta: { crisis: 10, leadership: 9, trust: 9 } },
      { text: '피해 지역 특별재난지역 선포와 긴급 재난지원금·임시거처를 신속 집행한다.', cost: 1350, delta: { trust: 9, morality: 7, admin: 8 } },
      { text: '현장 지휘소를 방문해 이재민을 위로하고 복구 병목 현안을 즉시 푼다.', cost: 700, delta: { personality: 8, recognition: 8, trust: 8 } },
      { text: '기후 재난 조기경보·산불 진화 헬기·방재 인프라 확충 예산을 편성한다.', cost: 1200, delta: { intelligence: 8, development: 8, crisis: 7 } },
      { text: '지자체 대응 상황을 지켜보겠다며 현장 지휘를 늦춘다.', delta: { crisis: -10, trust: -9 } }
    ]
  },
  {
    id: 'pres_medical_bio_innovation',
    stage: 'president',
    title: '필수의료 확충 및 AI 신약·바이오 국가 전략 육성',
    body: '지역·응급 의료 체계 보완과 미래 성장동력인 바이오·헬스케어 산업 육성을 동시에 추진하는 국정 전략을 두고 예산과 제도 설계가 주목받고 있습니다.',
    choices: [
      { text: '지역 거점병원·응급의료 지원과 바이오 R&D 투자를 균형 있게 확대한다.', cost: 1500, delta: { health: 9, development: 9, trust: 8 } },
      { text: '임상·연구 데이터 활용 규제와 인허가 절차를 합리화해 신약 개발을 돕는다.', cost: 950, delta: { intelligence: 9, admin: 8, development: 7 } },
      { text: '의료계·환자단체·학계와 지속 협의하며 현장 수용성을 높인다.', cost: 700, delta: { network: 8, credibility: 7, leadership: 7 } },
      { text: '공공보건 인력 양성과 취약지 의료 인프라 투자를 법제화로 뒷받침한다.', cost: 1150, delta: { morality: 8, admin: 8, trust: 7 } },
      { text: '이해관계 조율이 어렵다며 관련 국정 과제를 축소한다.', delta: { health: -7, development: -6, trust: -6 } }
    ]
  },
  {
    id: 'pres_national_cyber_energy_grid',
    stage: 'president',
    title: '국가 핵심 전력망·통신·AI 인프라 보안 위기',
    body: '국가 기간망과 주요 공공·금융 시스템을 겨냥한 대규모 사이버 공격 시도가 포착되면서 국가 안보와 경제 연속성을 지킬 기민한 대응이 필요합니다.',
    choices: [
      { text: '국가사이버안보센터 중심으로 민·관·군 합동 대응반을 즉시 가동한다.', cost: 1050, delta: { crisis: 9, intelligence: 9, leadership: 8 } },
      { text: '전력·통신·금융 백업망을 긴급 점검하고 국민 안내 체계를 투명하게 운영한다.', cost: 850, delta: { admin: 9, credibility: 8, trust: 7 } },
      { text: '우방국 정보기관·보안 기술 기업과 위협 정보를 공조해 배후를 추적한다.', cost: 750, delta: { network: 8, intelligence: 8, crisis: 7 } },
      { text: '국가 AI·클라우드 보안 기준 강화와 전문 인력 양성 투자를 확대한다.', cost: 1200, delta: { development: 8, intelligence: 9, admin: 7 } },
      { text: '단순 접속 장애일 수 있다며 경보 격상을 미룬다.', delta: { crisis: -10, intelligence: -7, trust: -7 } }
    ]
  },
  {
    id: 'pres_summit_global_agenda',
    stage: 'president',
    title: '주요 다자 정상회의 의장국 수행 및 글로벌 중추국가 외교',
    body: '국제 정상회의에서 기후·디지털·평화 의제를 주도하게 된 가운데 국익 극대화와 국제사회 기여 사이의 균형 잡힌 정상 외교가 요구됩니다.',
    choices: [
      { text: '실질적 경제·기술 협력 성과를 이끌어내고 다자 공동선언을 주도한다.', cost: 1250, delta: { recognition: 10, network: 9, leadership: 8 } },
      { text: '청년·문화·학술 교류 프로그램을 더해 국가 브랜드 호감도를 높인다.', cost: 900, delta: { charm: 9, recognition: 8, trust: 7 } },
      { text: '핵심 교역국과 개별 양자회담을 병행해 통상·안보 현안을 매듭짓는다.', cost: 1000, delta: { intelligence: 8, network: 9, development: 7 } },
      { text: '외교 성과와 국제 협약 내용을 국민에게 알기 쉽게 브리핑한다.', cost: 500, delta: { credibility: 7, sense: 7, trust: 6 } },
      { text: '국내 현안이 바쁘다며 다자 외교 일정을 최소 수준으로만 소화한다.', delta: { recognition: -8, network: -7 } }
    ]
  },{
    id: 'seoul_urban_park_sunset',
    stage: 'seoul',
    title: '장기미집행 도시공원 보전 및 도심 녹지축 연결',
    body: '도심 내 미집행 공원 부지의 난개발을 막고 시민 휴식 공간을 지키기 위한 대규모 매입 예산 투입과 민간공원 특례 방식이 논쟁이 되고 있습니다.',
    choices: [
      { text: '시 재정을 집중 투입해 핵심 공원 부지를 공공녹지로 온전히 보전한다.', cost: 1400, delta: { trust: 9, morality: 7, development: 7 } },
      { text: '보행교와 산책로를 연결해 도심 전체를 잇는 녹지 네트워크를 만든다.', cost: 1100, delta: { development: 9, admin: 7, trust: 7 } },
      { text: '비공원 시설 비율을 엄격히 제한한 친환경 민간특례 모델을 적용한다.', cost: 750, delta: { intelligence: 8, admin: 7, credibility: 6 } },
      { text: '자치구·시민정원사와 함께 생활권 숲 가꾸기 사업을 넓힌다.', cost: 550, delta: { organization: 7, personality: 6, trust: 6 } },
      { text: '예산 부담을 이유로 일부 부지의 개발 제한 해제를 수용한다.', delta: { trust: -8, credibility: -7 } }
    ]
  },
  {
    id: 'seoul_traditional_alley_commerce',
    stage: 'seoul',
    title: '전통시장 야시장 활성화 및 골목상권 임대료 보호',
    body: '서울 주요 전통시장과 골목상권이 관광객 명소로 떠오르면서 상권 활력 기대와 급격한 임대료 상승(젠트리피케이션) 우려가 동시에 커졌습니다.',
    choices: [
      { text: '임대료 안정 협약 상가에 리모델링과 공동 마케팅 비용을 지원한다.', cost: 900, delta: { trust: 8, morality: 7, development: 7 } },
      { text: '야시장 위생·소방 점검과 결제 편의 시스템을 일괄 정비한다.', cost: 650, delta: { admin: 8, crisis: 6, trust: 6 } },
      { text: '상인회·청년 창업자가 함께 참여하는 특화 브랜드 거리를 조성한다.', cost: 800, delta: { recognition: 8, charm: 7, organization: 6 } },
      { text: '공공상가 매입 및 장기 안심상가 공급을 확대해 영세 상인을 보호한다.', cost: 1200, delta: { trust: 9, leadership: 7, morality: 6 } },
      { text: '임대료 문제는 시장 자율 영역이라며 별도 개입을 하지 않는다.', delta: { trust: -7, morality: -5 } }
    ]
  },
  {
    id: 'seoul_resource_recovery_plant',
    stage: 'seoul',
    title: '광역 자원회수시설 현대화 및 생활폐기물 감량',
    body: '수도권 매립지 반입 총량 규제 강화에 대응해 서울시 자체 자원회수시설 현대화와 일회용품 감량 정책을 추진하자 인근 주민 반발이 거셉니다.',
    choices: [
      { text: '최첨단 배기가스 정화 설비와 지하화·주민편익 복합시설을 약속한다.', cost: 1450, delta: { development: 9, credibility: 7, trust: 7 } },
      { text: '주민대표·환경전문가 공동 모니터링단을 상시 운영해 투명성을 높인다.', cost: 600, delta: { credibility: 8, organization: 7, trust: 6 } },
      { text: '다회용기 순환 시스템과 대형 사업장 폐기물 감량 의무를 강화한다.', cost: 850, delta: { admin: 8, intelligence: 7, sense: 6 } },
      { text: '자치구별 재활용 선별장 현대화와 인센티브 지원금을 확대한다.', cost: 950, delta: { network: 8, admin: 7, trust: 6 } },
      { text: '반발 여론을 의식해 시설 현대화 결정을 다음 임기로 미룬다.', delta: { admin: -7, trust: -6 } }
    ]
  },
  {
    id: 'seoul_night_pediatric_er',
    stage: 'seoul',
    title: '야간·휴일 소아 응급진료 공백 및 공공병원 연계',
    body: '밤이나 휴일에 아픈 아이를 데리고 갈 응급실과 달빛어린이병원이 부족하다는 학부모들의 민원이 폭주하며 시 차원의 대책이 요구됩니다.',
    choices: [
      { text: '권역별 시립병원과 민간 거점병원을 묶어 야간 소아응급 네트워크를 가동한다.', cost: 1250, delta: { trust: 10, health: 8, admin: 7 } },
      { text: '야간 진료 의료진 당직 수당과 약국 연계 운영비를 시비로 추가 지원한다.', cost: 950, delta: { morality: 8, personality: 7, trust: 8 } },
      { text: '119 구급대·응급의료포털 실시간 병상 안내 시스템을 고도화한다.', cost: 650, delta: { crisis: 8, intelligence: 7, admin: 7 } },
      { text: '소아청소년과 전공의 수련 지원과 공공의료 인력 양성 협약을 맺는다.', cost: 800, delta: { network: 7, leadership: 7, credibility: 6 } },
      { text: '건강보험 수가 문제라며 중앙정부 대책만 기다린다.', delta: { trust: -9, morality: -6 } }
    ]
  },
  {
    id: 'seoul_global_startup_campus',
    stage: 'seoul',
    title: '글로벌 AI·핀테크 창업 허브 및 외국인 투자 유치',
    body: '해외 유망 스타트업과 벤처캐피털을 서울로 끌어들이기 위한 글로벌 창업 캠퍼스 조성과 규제 특례 확대 방안이 추진되고 있습니다.',
    choices: [
      { text: '입주 공간·R&D 바우처·비자 원스톱 지원을 묶은 글로벌 패키지를 연다.', cost: 1300, delta: { development: 9, intelligence: 8, recognition: 8 } },
      { text: '국내 대학·대기업과 해외 스타트업 간 오픈이노베이션 매칭을 주선한다.', cost: 750, delta: { network: 9, leadership: 7, development: 7 } },
      { text: '서울형 창업펀드를 조성해 초기 기술기업에 매칭 투자를 집행한다.', cost: 1150, delta: { admin: 8, intelligence: 8, trust: 6 } },
      { text: '글로벌 투자설명회와 데모데이를 개최해 서울의 혁신 이미지를 알린다.', cost: 650, delta: { recognition: 9, charm: 7, sense: 6 } },
      { text: '투자 회수 불확실성을 이유로 신규 창업 지원 예산을 삭감한다.', delta: { development: -7, recognition: -6 } }
    ]
  },
  {
    id: 'seoul_marathon_traffic_control',
    stage: 'seoul',
    title: '도심 대규모 국제 마라톤·시민축제 교통 통제 갈등',
    body: '주말 도심 주요 간선도로를 통제하는 대규모 국제 마라톤과 시민 축제를 두고 도시 활력 홍보 효과와 시민 교통 불편 불만이 엇갈립니다.',
    choices: [
      { text: '우회 버스 증편과 실시간 내비게이션·문자 사전 안내를 대폭 강화한다.', cost: 600, delta: { admin: 8, sense: 7, trust: 6 } },
      { text: '통제 시간을 단계별로 분할 해제해 도로 정체 구간을 최소화한다.', cost: 500, delta: { crisis: 7, intelligence: 7, trust: 6 } },
      { text: '참가자·시민이 함께 즐기는 친환경 거리 문화 축제로 완성도를 높인다.', cost: 850, delta: { recognition: 8, charm: 7, trust: 7 } },
      { text: '인근 상가·주민 불편 민원 전담 상황실을 운영해 현장에서 즉시 대응한다.', cost: 450, delta: { personality: 7, credibility: 6, organization: 6 } },
      { text: '교통 민원을 이유로 국제 대회 도심 코스를 외곽으로 축소 이전한다.', delta: { recognition: -7, charm: -5 } }
    ]
  },{
    id: 'seoul_youth_care_housing',
    stage: 'seoul',
    title: '청년·신혼부부 장기전세 및 양육 인프라 확충',
    body: '서울 내 높은 주거비와 맞벌이 가구의 돌봄 부담을 줄이기 위해 공공주택 공급과 국공립 어린이집·돌봄센터 확충을 서둘러야 한다는 목소리가 높습니다.',
    choices: [
      { text: '출산·양육 가구 우선 장기전세와 돌봄 시설을 한 단지에 결합한다.', cost: 1350, delta: { trust: 9, development: 8, personality: 6 } },
      { text: '청년 1인 가구 안심주택과 역세권 공유주거 공급 물량을 늘린다.', cost: 1150, delta: { trust: 8, development: 8, recognition: 6 } },
      { text: '야간·휴일 연장 돌봄 수당을 인상해 현장 보육 인력을 확보한다.', cost: 850, delta: { morality: 8, admin: 7, trust: 7 } },
      { text: '자치구별 돌봄 수급 데이터를 분석해 사각지대에 우선 배치한다.', cost: 650, delta: { intelligence: 8, admin: 7, trust: 6 } },
      { text: '재정 여건이 빠듯하다며 기존 공급 목표만 유지한다.', delta: { trust: -7, development: -5 } }
    ]
  },
  {
    id: 'seoul_autonomous_mobility',
    stage: 'seoul',
    title: '자율주행 버스·도심항공교통(UAM) 시범 운영',
    body: '미래 모빌리티 선도 도시를 내세운 시범 노선 확대 계획을 두고 기술 혁신 기대와 일반 차량·보행자 혼선 우려가 맞서고 있습니다.',
    choices: [
      { text: '전용 차로와 안전 관제 센터를 선제 구축한 뒤 단계 개통한다.', cost: 1200, delta: { intelligence: 9, crisis: 7, development: 8 } },
      { text: '심야·외곽 노선 위주로 투입해 교통 취약 시간대 공백을 메운다.', cost: 900, delta: { sense: 8, trust: 7, admin: 7 } },
      { text: '시민 체험단과 안전 검증 결과를 투명하게 공개해 신뢰를 쌓는다.', cost: 550, delta: { credibility: 7, recognition: 7, trust: 6 } },
      { text: '국내 모빌리티 스타트업과 실증 데이터를 공유해 상용화를 앞당긴다.', cost: 800, delta: { network: 8, development: 7, leadership: 6 } },
      { text: '안전 검증이 끝나지 않았다며 시범 사업을 축소한다.', delta: { recognition: -7, development: -6 } }
    ]
  },
  {
    id: 'seoul_fine_dust_emergency',
    stage: 'seoul',
    title: '고농도 미세먼지 비상저감조치 및 노후차 제한',
    body: '계절성 고농도 미세먼지가 이어지면서 배출가스 5등급 차량 운행 제한과 공사장·사업장 점검 강화에 대한 찬반 논쟁이 벌어졌습니다.',
    choices: [
      { text: '출퇴근 시간대 대중교통 요금 지원과 집중 단속을 함께 시행한다.', cost: 1050, delta: { trust: 8, crisis: 7, admin: 7 } },
      { text: '학교·어린이집·요양시설 공기청정기·필터 교체를 긴급 지원한다.', cost: 800, delta: { health: 7, morality: 7, trust: 7 } },
      { text: '수도권 대기환경청과 공동 예보·저감 협조 체계를 가동한다.', cost: 450, delta: { network: 7, intelligence: 7, leadership: 5 } },
      { text: '소상공인 생계형 차량에는 유예 기간과 조기폐차 인센티브를 준다.', cost: 750, delta: { personality: 7, credibility: 6, trust: 6 } },
      { text: '단속 반발을 우려해 비상저감조치 발령을 미룬다.', delta: { trust: -7, credibility: -6, crisis: -6 } }
    ]
  },
  {
    id: 'seoul_cultural_heritage_expo',
    stage: 'seoul',
    title: '고궁·역사도심 야간 개방 및 K-컬처 축제',
    body: '서울의 역사 문화유산과 현대 예술을 결합한 대규모 야간 문화행사가 관광객 유치와 도심 활력 제고에 큰 관심을 모으고 있습니다.',
    choices: [
      { text: '문화재 훼손 방지 기준을 철저히 세우고 야간 관람 프로그램을 운영한다.', cost: 950, delta: { recognition: 9, charm: 8, admin: 7 } },
      { text: '인근 전통시장·골목상권 연계 할인 쿠폰을 발행해 소비를 유도한다.', cost: 700, delta: { trust: 8, sense: 7, development: 6 } },
      { text: '해외 문화기관·관광객 대상 홍보를 강화해 글로벌 브랜드를 높인다.', cost: 1100, delta: { recognition: 9, network: 8, charm: 7 } },
      { text: '시민 자원봉사자와 청년 예술가 참여 무대를 넓혀 문턱을 낮춘다.', cost: 600, delta: { organization: 7, personality: 6, trust: 7 } },
      { text: '소음과 혼잡 민원을 이유로 행사 규모를 대폭 줄인다.', delta: { recognition: -7, charm: -6 } }
    ]
  },
  {
    id: 'seoul_district_equity_fund',
    stage: 'seoul',
    title: '자치구 간 재정 격차 및 생활SOC 균형 투자',
    body: '자치구별 세수 차이와 노후 시설 편차가 드러나면서 생활체육·도서관·공원 등 생활SOC 예산을 균형 배분해야 한다는 요구가 커지고 있습니다.',
    choices: [
      { text: '재정 여건이 약한 자치구에 생활SOC 특별교부금을 우선 배정한다.', cost: 1200, delta: { trust: 8, leadership: 8, morality: 7 } },
      { text: '25개 자치구 구청장 협의회를 열어 기준과 우선순위를 함께 정한다.', cost: 450, delta: { network: 8, organization: 7, credibility: 6 } },
      { text: '권역별 거점 체육·문화센터를 건립해 인근 자치구가 함께 쓰게 한다.', cost: 1000, delta: { development: 8, admin: 7, trust: 7 } },
      { text: '노후 공공시설 실태조사를 바탕으로 중장기 정비 순위를 공개한다.', cost: 500, delta: { intelligence: 7, credibility: 7, admin: 6 } },
      { text: '기존 배분 비율을 유지하며 별도 조정에 나서지 않는다.', delta: { trust: -7, leadership: -5 } }
    ]
  },
  {
    id: 'seoul_smart_city_cyber_drill',
    stage: 'seoul',
    title: '도시 교통·행정망 사이버 보안 및 재난 대응 훈련',
    body: '디지털 행정과 스마트 교통 시스템 의존도가 높아지면서 해킹·통신 장애에 대비한 시정 보안 체계 점검이 시급한 과제로 떠올랐습니다.',
    choices: [
      { text: '시 주요 행정·교통망 모의 해킹 훈련과 이중화 체계를 즉시 구축한다.', cost: 900, delta: { crisis: 9, intelligence: 8, admin: 8 } },
      { text: '민원·결제·교통 안내 비상 수동 매뉴얼을 전 부서에 배포·훈련한다.', cost: 550, delta: { admin: 8, crisis: 7, credibility: 6 } },
      { text: '보안 전문기관·대학과 합동 사이버 위협 대응 센터를 운영한다.', cost: 750, delta: { network: 8, intelligence: 8, leadership: 6 } },
      { text: '장애 발생 시 시민 안내 방송·알림 체계를 즉시 가동하도록 정비한다.', cost: 450, delta: { sense: 7, crisis: 7, trust: 6 } },
      { text: '별도 위협 징후가 없다며 정기 점검 일정만 기다린다.', delta: { crisis: -9, intelligence: -6 } }
    ]
  },{
    id: 'seoul_han_river_festival',
    stage: 'seoul',
    title: '한강 수상레저·공원 복합 개발과 생태 보전 공방',
    body: '한강 수변 공간 활성화와 수상교통·축제 확대를 추진하는 시정 구상을 두고 시민 여가 기대와 한강 생태계·안전 우려가 맞서고 있습니다.',
    choices: [
      { text: '생태 보호 구간을 엄격히 구획하고 저소음·친환경 선박만 허용한다.', cost: 1300, delta: { development: 9, credibility: 7, trust: 7 } },
      { text: '강변 접근성 개선과 보행·자전거 동선 연결을 우선 확충한다.', cost: 1050, delta: { trust: 8, admin: 7, development: 7 } },
      { text: '수상 안전요원·구조선 배치와 기상 통제 기준을 강화한다.', cost: 750, delta: { crisis: 8, admin: 7, trust: 6 } },
      { text: '야간 경관·문화 콘텐츠를 결합해 글로벌 관광 명소로 키운다.', cost: 1450, delta: { recognition: 9, charm: 7, development: 8 } },
      { text: '생태 논란이 크다며 수변 신규 사업을 유보한다.', delta: { trust: -7, development: -6 } }
    ]
  },
  {
    id: 'seoul_transit_fare_card',
    stage: 'seoul',
    title: '무제한 대중교통 정기권 재정 분담 및 수도권 연계',
    body: '대중교통 무제한 이용권의 호응이 높아지는 가운데 경기도·인천시와의 비용 분담 협상과 서울교통공사 재정 부담이 핵심 쟁점으로 떠올랐습니다.',
    choices: [
      { text: '수도권 지자체·중앙정부와 합리적 분담률을 도출해 광역 연계를 넓힌다.', cost: 1200, delta: { network: 9, leadership: 8, trust: 8 } },
      { text: '교통공사 원가 절감과 광고·부대수익 확충을 병행해 재정 부담을 낮춘다.', cost: 850, delta: { admin: 8, intelligence: 7, trust: 6 } },
      { text: '청년·취약계층·다자녀 가구 맞춤형 추가 할인 혜택을 결합한다.', cost: 1100, delta: { trust: 9, personality: 6, morality: 6 } },
      { text: '출퇴근 혼잡 시간대 버스·지하철 배차 간격 단축을 함께 추진한다.', cost: 1350, delta: { development: 8, crisis: 7, trust: 7 } },
      { text: '재정 압박을 이유로 정기권 혜택 축소를 검토한다.', delta: { trust: -10, recognition: -6 } }
    ]
  },
  {
    id: 'seoul_redevelopment_rent',
    stage: 'seoul',
    title: '도심 재개발·재건축 추진과 전월세 안정 대책',
    body: '주택 공급 확대를 위한 정비사업 신속 추진 요구와 이주 수요 증가에 따른 전월세 시장 불안·원주민 정착 우려가 동시에 커지고 있습니다.',
    choices: [
      { text: '공공기여를 활용한 공공임대 확충과 이주비·주거사다리 지원을 묶는다.', cost: 1400, delta: { trust: 8, admin: 8, development: 7 } },
      { text: '노후 주거지 정비 절차 간소화와 함께 세입자 보호 대책을 의무화한다.', cost: 950, delta: { credibility: 8, morality: 6, trust: 7 } },
      { text: '역세권·유휴부지 중심 소규모 청년·신혼부부 주택 공급을 병행한다.', cost: 1250, delta: { development: 9, recognition: 6, trust: 6 } },
      { text: '착공 지연 단지별 맞춤형 공정 관리 TF를 가동해 공급 속도를 높인다.', cost: 650, delta: { admin: 8, leadership: 7, intelligence: 6 } },
      { text: '시장 변동성이 크다며 정비사업 속도를 늦춘다.', delta: { development: -7, trust: -6 } }
    ]
  },
  {
    id: 'seoul_council_budget_veto',
    stage: 'seoul',
    title: '서울시의회 주요 시정 예산 삭감 및 갈등',
    body: '서울시의회가 시장 역점 사업 예산과 홍보·정책 관련 예산을 대폭 삭감하면서 시정 집행 차질과 의회 대치 국면이 격화됐습니다.',
    choices: [
      { text: '시의회 상임위원장들과 공개 정책 토론과 협상 테이블을 마련한다.', cost: 400, delta: { network: 8, leadership: 7, sense: 6 } },
      { text: '시민 생활과 직결된 사업부터 우선순위를 조정해 민생 공백을 막는다.', cost: 600, delta: { admin: 8, trust: 7, credibility: 6 } },
      { text: '예산 편성 근거와 기대 효과를 시민에게 직접 투명하게 설명한다.', cost: 350, delta: { recognition: 7, credibility: 7, trust: 6 } },
      { text: '기금·예비비 활용 방안을 치밀하게 검토해 핵심 과제를 지킨다.', cost: 500, delta: { intelligence: 8, admin: 7, crisis: 5 } },
      { text: '의회 결정을 비판하며 강경 대치와 여론전만 이어간다.', delta: { network: -8, credibility: -6, trust: -5 } }
    ]
  },
  {
    id: 'seoul_underground_sinkhole',
    stage: 'seoul',
    title: '도심 지하 안전 점검 및 노후 상·하수관 교체',
    body: '도심 도로 지반 침하 우려와 노후 상·하수관로 사고 소식이 전해지면서 시민들의 지하 인프라 안전에 대한 불안이 커지고 있습니다.',
    choices: [
      { text: '지표투과레이더(GPR) 전수 탐사와 고위험 노후 관로 긴급 교체에 나선다.', cost: 1500, delta: { crisis: 9, admin: 8, trust: 8 } },
      { text: '굴착 공사장 인허가·안전 감리 기준을 강화하고 실시간 정보를 공개한다.', cost: 700, delta: { credibility: 8, admin: 7, morality: 6 } },
      { text: '자치구·소방·시설공단과 24시간 긴급 복구 합동 대응 체계를 구축한다.', cost: 800, delta: { crisis: 9, organization: 7, trust: 7 } },
      { text: '중장기 노후 상·하수도 현대화 마스터플랜과 재원 계획을 확정한다.', cost: 900, delta: { intelligence: 8, leadership: 7, development: 6 } },
      { text: '국지적 현상이라며 정기 점검 수준으로만 대응한다.', delta: { crisis: -10, trust: -9 } }
    ]
  },
  {
    id: 'seoul_care_system_gap',
    stage: 'seoul',
    title: '맞벌이·1인 가구 돌봄 공백 및 약자동행 정책',
    body: '야간·주말 긴급 돌봄 수요와 고립 1인 가구·어르신 지원 확대 요구가 커지면서 서울시 복지 전달체계의 실효성이 주목받고 있습니다.',
    choices: [
      { text: '동네 단위 24시간 긴급 돌봄과 안부 확인 네트워크를 촘촘히 확충한다.', cost: 1150, delta: { trust: 9, personality: 7, morality: 7 } },
      { text: '돌봄 종사자 처우 개선과 전문 인력 양성을 함께 추진한다.', cost: 950, delta: { morality: 8, organization: 7, trust: 7 } },
      { text: '스마트 돌봄 기기와 복지 사각지대 발굴 시스템을 연계한다.', cost: 750, delta: { admin: 8, intelligence: 7, trust: 6 } },
      { text: '사회공헌 기업·자원봉사 단체와 약자동행 협력 모델을 넓힌다.', cost: 500, delta: { network: 7, charm: 6, trust: 6 } },
      { text: '기존 복지 사업 틀 안에서 소폭 조정하는 데 그친다.', delta: { trust: -6, morality: -4 } }
    ]
  },
  {
    id: 'seoul_global_tech_expo',
    stage: 'seoul',
    title: '서울 미래테크·글로벌 비즈니스 허브 유치',
    body: '인공지능·바이오·핀테크 등 미래 산업 기업과 국제 포럼을 서울에 유치하려는 구상이 국제 경쟁력 강화 기회이자 예산 논란을 낳고 있습니다.',
    choices: [
      { text: '스타트업 육성·규제 샌드박스와 연계해 실질적 일자리·투자를 이끈다.', cost: 1200, delta: { development: 9, intelligence: 8, recognition: 7 } },
      { text: '글로벌 기업·해외 도시 시장단과 협력 네트워크를 적극 넓힌다.', cost: 800, delta: { network: 9, charm: 7, recognition: 7 } },
      { text: '시민 체험 행사와 지역 상권 연계를 더해 체감 효과를 높인다.', cost: 950, delta: { trust: 8, recognition: 8, sense: 6 } },
      { text: '투자 유치 실적과 재정 투입 대비 성과를 투명하게 관리한다.', cost: 600, delta: { admin: 8, credibility: 7, leadership: 6 } },
      { text: '해외 행사성 사업이라는 비판을 의식해 계획을 축소한다.', delta: { recognition: -7, development: -5 } }
    ]
  },
  {
    id: 'seoul_heatwave_grid_peak',
    stage: 'seoul',
    title: '폭염·한파 전력 피크 및 기후동행 안전망',
    body: '기후변화로 여름철 폭염과 겨울철 한파가 극심해지면서 취약계층 냉난방 지원과 도심 열섬·전력 수급 관리가 시급한 과제로 떠올랐습니다.',
    choices: [
      { text: '폭염·한파 쉼터 확대와 에너지 취약계층 냉난방비를 긴급 지원한다.', cost: 1100, delta: { trust: 9, morality: 7, crisis: 7 } },
      { text: '도심 그늘막·쿨링포그·옥상 녹화 등 기후 적응 인프라를 확충한다.', cost: 950, delta: { development: 8, admin: 7, trust: 6 } },
      { text: '전력 유관기관과 비상 수급·안전 점검 체계를 선제 가동한다.', cost: 650, delta: { crisis: 8, intelligence: 7, leadership: 6 } },
      { text: '야외 노동자·배달 종사자 휴식 공간과 폭염 안전 수칙을 의무화한다.', cost: 550, delta: { personality: 7, credibility: 6, trust: 7 } },
      { text: '계절성 기상 현상이라며 기존 대응 매뉴얼만 유지한다.', delta: { crisis: -8, trust: -7 } }
    ]
  },{
    id: 'gov_waste_landfill_site',
    stage: 'governor',
    title: '광역 폐기물 소각·매립시설 입지 갈등',
    body: '도내 생활폐기물 직매립 금지 시행을 앞두고 광역 자원회수시설 부지 선정 과정에서 후보 시·군 주민들의 거센 반발이 이어지고 있습니다.',
    choices: [
      { text: '지하화·친환경 설비와 대규모 주민편익시설 패키지를 제시한다.', cost: 1450, delta: { development: 9, trust: 7, admin: 7 } },
      { text: '공정 입지선정위원회와 주민 환경감시단 운영권을 보장한다.', cost: 650, delta: { credibility: 8, organization: 6, trust: 6 } },
      { text: '권역별 분산 처리와 재활용률 제고 대책을 병행한다.', cost: 850, delta: { intelligence: 7, admin: 7, trust: 6 } },
      { text: '유치 지역에 특별교부금과 지역 인재 채용 인센티브를 부여한다.', cost: 1100, delta: { network: 7, leadership: 6, trust: 6 } },
      { text: '주민 반발이 가라앉을 때까지 입지 결정을 무기한 연기한다.', delta: { trust: -8, admin: -5 } }
    ]
  },
  {
    id: 'gov_livestock_epidemic',
    stage: 'governor',
    title: '광역 가축전염병 확산 및 긴급 방역',
    body: '도내 축산 농가에서 고병원성 가축전염병 의심 신고가 연이어 접수되면서 광역 이동중지 명령과 살처분·보상 대책이 시험대에 올랐습니다.',
    choices: [
      { text: '거점 소독시설을 총동원하고 초동 방역 매뉴얼을 즉시 가동한다.', cost: 950, delta: { crisis: 9, admin: 8, trust: 7 } },
      { text: '피해 농가에 신속한 생계안정자금과 현실화된 보상 기준을 적용한다.', cost: 1300, delta: { trust: 9, morality: 6, personality: 6 } },
      { text: '인접 시·도 및 농식품부와 광역 방역 공조 체계를 구축한다.', cost: 450, delta: { network: 8, leadership: 7, crisis: 6 } },
      { text: '축산 차량 GPS 전수 추적과 취약 농가 집중 점검을 실시한다.', cost: 600, delta: { intelligence: 7, admin: 7, credibility: 5 } },
      { text: '초기 확산을 과소평가해 기초지자체 자율 방역에 맡긴다.', delta: { crisis: -10, trust: -9 } }
    ]
  },
  {
    id: 'gov_local_univ_crisis',
    stage: 'governor',
    title: '도내 지역대학 정원 미달 및 인재 유출 위기',
    body: '학령인구 감소로 도내 지역대학들의 신입생 충원율이 급락하면서 지역 소멸과 산업 인력난 우려가 동시에 커지고 있습니다.',
    choices: [
      { text: '지역혁신중심 대학지원(RISE) 체계로 전략 산업 맞춤형 학과를 육성한다.', cost: 1150, delta: { development: 9, intelligence: 8, trust: 7 } },
      { text: '도내 기업 취업 연계 장학금과 청년 주거 패키지를 신설한다.', cost: 950, delta: { trust: 8, recognition: 6, leadership: 6 } },
      { text: '해외 우수 유학생 유치와 정주 비자 지원 전담 창구를 연다.', cost: 650, delta: { network: 7, admin: 6, development: 6 } },
      { text: '대학·지자체·연구기관 컨소시엄을 구성해 국책사업을 공동 수주한다.', cost: 550, delta: { organization: 7, network: 8, admin: 6 } },
      { text: '대학 구조조정은 교육부 소관이라며 도 차원의 지원을 줄인다.', delta: { development: -7, trust: -6 } }
    ]
  },
  {
    id: 'gov_water_dam_dispute',
    stage: 'governor',
    title: '광역 상수원 보호구역 규제 완화 공방',
    body: '상류 지역 시·군은 수십 년간 묶인 상수원 보호구역 규제 완화를 요구하고, 하류 대도시권은 수질 악화를 우려하며 맞서고 있습니다.',
    choices: [
      { text: '고도 정수처리·하수관거 정비 투자와 연계해 규제를 합리화한다.', cost: 1250, delta: { development: 8, admin: 8, trust: 7 } },
      { text: '하류 수혜 지역과 함께 물이용부담금 상생기금 배분을 재조정한다.', cost: 700, delta: { network: 8, leadership: 7, credibility: 6 } },
      { text: '친환경 생태관광·저탄소 농업 허용 범위부터 단계적으로 푼다.', cost: 500, delta: { sense: 7, trust: 6, intelligence: 6 } },
      { text: '상·하류 시·군 대표와 환경 전문가가 참여하는 수계 협의체를 연다.', cost: 350, delta: { organization: 7, credibility: 7, trust: 5 } },
      { text: '양측 갈등이 크다며 기존 규제 틀을 일절 손대지 않는다.', delta: { trust: -6, development: -5 } }
    ]
  },
  {
    id: 'gov_regional_airline_port',
    stage: 'governor',
    title: '지방공항 활성화 및 국제노선 유치 지원',
    body: '도내 지방공항의 만성 적자와 노선 부족 문제를 해결하기 위해 항공사 운항 장려금과 공항 연계 교통망 확충 방안이 논의되고 있습니다.',
    choices: [
      { text: '초기 취항 손실보전과 인바운드 관광 패키지를 묶어 국제선을 유치한다.', cost: 1200, delta: { recognition: 9, development: 8, trust: 7 } },
      { text: '도내 주요 도시와 공항을 잇는 급행 리무진·철도 연계를 먼저 확충한다.', cost: 950, delta: { admin: 8, development: 7, trust: 6 } },
      { text: '물류 특화 화물 노선과 항공정비(MRO) 단지 유치를 병행한다.', cost: 1350, delta: { development: 9, intelligence: 7, leadership: 6 } },
      { text: '국토부·공항공사에 슬롯 배정과 시설 개선 국비 반영을 건의한다.', cost: 420, delta: { network: 8, admin: 6, credibility: 5 } },
      { text: '재정 효율성이 낮다며 공항 활성화 지원을 축소한다.', delta: { recognition: -6, development: -6, trust: -5 } }
    ]
  },
  {
    id: 'gov_sub_office_relocation',
    stage: 'governor',
    title: '도청 북부·남부 제2청사 기능 확대 요구',
    body: '도청 본청에서 멀리 떨어진 권역 시·군들이 행정 접근성 격차와 지역 소외를 호소하며 제2청사 기능과 예산 확대를 요구하고 있습니다.',
    choices: [
      { text: '핵심 경제·복지 실국 일부를 제2청사로 전진 배치해 권한을 나눈다.', cost: 850, delta: { trust: 8, leadership: 7, organization: 6 } },
      { text: '권역별 균형발전 특별회계를 신설해 전략 사업을 집중 지원한다.', cost: 1150, delta: { development: 9, trust: 7, admin: 6 } },
      { text: '도지사가 매월 현장 집무실을 운영하며 권역 현안을 직접 챙긴다.', cost: 320, delta: { personality: 7, credibility: 7, trust: 7 } },
      { text: '비대면 스마트 민원 허브와 권역별 현장 지원센터를 확충한다.', cost: 580, delta: { admin: 8, intelligence: 6, sense: 5 } },
      { text: '행정 효율 저하를 이유로 현행 본청 중심 체제를 고수한다.', delta: { trust: -7, organization: -5 } }
    ]
  },{
    id: 'gov_regional_rail',
    stage: 'governor',
    title: '광역철도 노선 및 환승역 유치 경쟁',
    body: '도내 주요 시·군이 광역철도 노선 경유지와 환승역 입지를 두고 치열한 유치전을 벌이면서 지역 간 갈등이 고조되고 있습니다.',
    choices: [
      { text: '수요 예측과 환승 연계성을 기준으로 객관적 노선안을 확정한다.', cost: 900, delta: { admin: 8, credibility: 7, development: 7 } },
      { text: '환승역 주변 광역버스·도로망 보강 패키지를 함께 내놓는다.', cost: 1200, delta: { development: 9, trust: 7, leadership: 6 } },
      { text: '시장·군수 연석회의를 열어 단계별 연결 로드맵에 합의한다.', cost: 400, delta: { network: 8, organization: 6, trust: 6 } },
      { text: '국토부·기재부 협의를 선제 추진해 국비 분담률을 높인다.', cost: 600, delta: { intelligence: 7, admin: 6, recognition: 5 } },
      { text: '지역 간 이견이 크다며 노선 건의를 보류한다.', delta: { trust: -8, leadership: -5 } }
    ]
  },
  {
    id: 'gov_semiconductor_cluster',
    stage: 'governor',
    title: '첨단 산업단지 용수·전력 인프라 협상',
    body: '대규모 첨단 산업단지 유치를 앞두고 용수 공급과 송전선로 경유지 주민 반발을 해결해야 하는 과제가 놓였습니다.',
    choices: [
      { text: '지중화 구간 확대와 지역 상생기금 조성으로 주민 동의를 이끌어낸다.', cost: 1400, delta: { development: 10, trust: 8, leadership: 7 } },
      { text: '공업용수 재이용 설비와 친환경 완충녹지를 의무화한다.', cost: 1050, delta: { admin: 8, credibility: 7, development: 7 } },
      { text: '도내 대학·특성화고 인재 채용 협약을 기업과 체결한다.', cost: 550, delta: { recognition: 7, network: 7, trust: 6 } },
      { text: '범부처·도 합동 전담 TF를 꾸려 인허가와 민원을 일괄 처리한다.', cost: 700, delta: { admin: 8, crisis: 6, development: 6 } },
      { text: '민원 부담을 이유로 대형 투자 유치를 포기한다.', delta: { development: -8, trust: -6 } }
    ]
  },
  {
    id: 'gov_provincial_medical',
    stage: 'governor',
    title: '도립의료원 적자 및 필수 의료 확충 논란',
    body: '공공의료 강화를 위한 도립의료원 증축·인력 충원 요구와 누적 적자 개선 압박이 동시에 제기되고 있습니다.',
    choices: [
      { text: '응급·분만·소아 필수 진료과에 도비를 집중 지원한다.', cost: 1100, delta: { trust: 9, morality: 7, health: 5 } },
      { text: '대학병원과 의료진 파견·원격 협진 네트워크를 구축한다.', cost: 750, delta: { network: 8, admin: 7, trust: 7 } },
      { text: '경영 진단과 공공보건 지표 평가를 병행해 효율을 높인다.', cost: 450, delta: { intelligence: 7, credibility: 7, admin: 6 } },
      { text: '의료 취약 권역에 닥터헬기·광역 응급이송 체계를 보강한다.', cost: 950, delta: { crisis: 8, trust: 7, development: 5 } },
      { text: '적자 축소를 우선해 병상과 인력을 감축한다.', delta: { trust: -9, morality: -6 } }
    ]
  },
  {
    id: 'gov_river_flood_control',
    stage: 'governor',
    title: '광역 하천 정비 및 수해 복구 예산 배분',
    body: '집중호우로 도내 여러 시·군 하천이 범람하면서 긴급 복구비 배분과 근본적인 치수 대책 수립이 시급해졌습니다.',
    choices: [
      { text: '피해 규모와 취약도를 기준으로 신속 복구비를 차등 즉시 집행한다.', cost: 1300, delta: { crisis: 9, trust: 9, admin: 7 } },
      { text: '광역 배수펌프장과 스마트 홍수 예보망을 일괄 구축한다.', cost: 1500, delta: { development: 9, crisis: 8, leadership: 6 } },
      { text: '중앙정부에 특별재난지역 선포와 국고 지원을 총력 요청한다.', cost: 400, delta: { network: 8, leadership: 7, trust: 6 } },
      { text: '도 산하 기관·자원봉사단을 피해 시·군에 총동원한다.', cost: 500, delta: { organization: 8, personality: 6, trust: 7 } },
      { text: '기초지자체 자체 예산으로 우선 대응하라며 선을 긋는다.', delta: { trust: -10, crisis: -7 } }
    ]
  },
  {
    id: 'gov_admin_integration',
    stage: 'governor',
    title: '인접 시·군 행정통합 및 광역생활권 논의',
    body: '인구 감소 대응을 위해 인접 시·군 간 행정통합과 광역생활권 특별연합 출범을 두고 찬반 여론이 팽팽합니다.',
    choices: [
      { text: '교통·의료·관광 광역 협력부터 단계적으로 통합을 추진한다.', cost: 650, delta: { admin: 8, leadership: 7, trust: 6 } },
      { text: '시·군별 순회 공청회와 주민투표 로드맵을 투명하게 제시한다.', cost: 480, delta: { credibility: 8, organization: 6, trust: 6 } },
      { text: '통합 시 재정 인센티브와 특례 권한 확보안을 먼저 마련한다.', cost: 550, delta: { intelligence: 8, network: 7, development: 5 } },
      { text: '청사 분산 배치와 균형발전 기금으로 소외 우려를 해소한다.', cost: 850, delta: { trust: 7, sense: 6, leadership: 6 } },
      { text: '지역 반발이 부담스럽다며 논의를 전면 중단한다.', delta: { leadership: -6, trust: -5 } }
    ]
  },
  {
    id: 'gov_agri_export_crisis',
    stage: 'governor',
    title: '도내 주력 농수산물 가격 폭락 사태',
    body: '풍작과 소비 위축이 겹치며 도내 주력 농수산물 산지 가격이 급락해 농어민 단체가 도청 앞 집회를 예고했습니다.',
    choices: [
      { text: '시장 격리 수매와 대형 유통망·온라인 직거래 판촉을 긴급 가동한다.', cost: 1150, delta: { trust: 9, development: 6, crisis: 6 } },
      { text: '해외 수출 물류비 지원과 가공식품 전환 보조금을 투입한다.', cost: 900, delta: { development: 8, network: 7, recognition: 5 } },
      { text: '도지사가 직접 농어민 대표단을 만나 수급 안정 대책을 약속한다.', cost: 320, delta: { leadership: 8, personality: 6, trust: 7 } },
      { text: '군부대·공공기관 급식 및 지역 기업 상생 구매 캠페인을 연다.', cost: 450, delta: { organization: 7, network: 6, trust: 6 } },
      { text: '시장 가격에 인위적으로 개입할 수 없다며 관망한다.', delta: { trust: -9, organization: -4 } }
    ]
  },
  {
    id: 'gov_council_audit_clash',
    stage: 'governor',
    title: '도의회 행정사무감사 및 산하기관장 인사 검증',
    body: '도의회 야당이 도 산하 공기업·출연기관장 인사와 주요 역점 사업 예산을 두고 강도 높은 검증을 예고했습니다.',
    choices: [
      { text: '인사 검증 기준과 직무수행계획서를 전면 공개해 정면 돌파한다.', cost: 350, delta: { credibility: 8, morality: 7, leadership: 6 } },
      { text: '도의회 원내대표단과 사전 정책협의회를 열어 협치 해법을 찾는다.', cost: 280, delta: { network: 8, sense: 6, admin: 5 } },
      { text: '전문성 중심의 외부 추천위원회를 도입해 인사 투명성을 높인다.', cost: 420, delta: { admin: 7, intelligence: 6, trust: 6 } },
      { text: '도정 성과 데이터와 재정 건전성 지표를 직접 브리핑한다.', cost: 300, delta: { recognition: 6, credibility: 6, trust: 5 } },
      { text: '의회의 정치 공세로 규정하고 자료 제출을 최소화한다.', delta: { credibility: -8, network: -7, trust: -5 } }
    ]
  },
  {
    id: 'gov_tourism_mega_project',
    stage: 'governor',
    title: '해안·산악 광역 관광벨트 민자 유치 논란',
    body: '대규모 민간 자본을 유치해 광역 관광벨트를 조성하는 사업을 두고 지역경제 활성화 기대와 환경 훼손 우려가 충돌합니다.',
    choices: [
      { text: '환경영향평가 강화와 생태 보전 구역 지정을 조건으로 승인한다.', cost: 780, delta: { development: 8, credibility: 7, trust: 6 } },
      { text: '지역 주민 지분 참여와 지역 인재 우선 채용 협약을 의무화한다.', cost: 650, delta: { trust: 8, organization: 6, development: 6 } },
      { text: '난개발 구간을 축소하고 기존 문화·생태 자원과 연계해 재설계한다.', cost: 520, delta: { admin: 7, intelligence: 6, trust: 6 } },
      { text: '국제 행사·체류형 관광 프로그램과 묶어 광역 브랜드 가치를 높인다.', cost: 950, delta: { recognition: 9, development: 8, charm: 5 } },
      { text: '갈등을 피하기 위해 사업 인허가를 무기한 보류한다.', delta: { development: -6, trust: -5 } }
    ]
  },{
    id: 'mayor_county_bus_route',
    stage: 'mayor',
    title: '오지 마을 농어촌버스 노선 개편 갈등',
    body: '노선 효율화를 위해 중복 구간을 줄이고 수요응답형 버스를 도입하려는 계획에 대해 일부 읍·면 주민들이 노선 축소를 우려합니다.',
    choices: [
      { text: '기존 노선 유지 구간과 수요응답형 버스를 병행 시범 운영한다.', cost: 420, delta: { trust: 7, admin: 6, development: 4 } },
      { text: '읍·면별 탑승 데이터를 공개하고 주민 의견수렴 회의를 연다.', cost: 160, delta: { credibility: 6, organization: 5, trust: 4 } },
      { text: '군내 환승 거점과 정류장 대기 환경을 함께 개선한다.', cost: 480, delta: { development: 7, admin: 5, trust: 5 } },
      { text: '통학·병원 이용 시간대만 우선 증편해 불편을 줄인다.', cost: 260, delta: { personality: 6, sense: 5, trust: 5 } },
      { text: '예산 절감 목표를 우선해 기존 개편안을 강행한다.', cost: 0, delta: { trust: -7, admin: 3 } }
    ]
  },
  {
    id: 'mayor_local_currency_cap',
    stage: 'mayor',
    title: '지역사랑상품권 발행 한도 및 할인율 논란',
    body: '군 지역사랑상품권의 할인율과 월 구매 한도를 두고 소상공인들은 확대를 요구하지만 재정 여력과 부정유통 관리가 과제로 떠올랐습니다.',
    choices: [
      { text: '실물·모바일 결제 모니터링을 강화하며 탄력 할인제를 도입한다.', cost: 500, delta: { development: 8, admin: 6, trust: 6 } },
      { text: '전통시장·골목상권 전용 가맹점 혜택을 집중 부여한다.', cost: 360, delta: { trust: 7, network: 5, recognition: 4 } },
      { text: '분실·대리결제 단속 기준을 정비해 운영 건전성을 높인다.', cost: 180, delta: { credibility: 7, morality: 5, admin: 4 } },
      { text: '명절과 농번기 성수기에 맞춰 집중 발행한다.', cost: 320, delta: { sense: 6, development: 5, trust: 4 } },
      { text: '재정 부담을 이유로 발행 규모를 크게 줄인다.', cost: 0, delta: { trust: -7, development: -4 } }
    ]
  },
  {
    id: 'mayor_youth_housing_hub',
    stage: 'mayor',
    title: '청년 주거·창업 복합공간 조성 사업',
    body: '군내 청년 유출을 막기 위해 공유 오피스와 청년 임대주택을 결합한 복합공간을 짓자는 사업이 군의회와 주민 사이에서 논의되고 있습니다.',
    choices: [
      { text: '지역 기업 인턴십·창업 멘토링과 연계한 정착 패키지를 만든다.', cost: 580, delta: { development: 8, leadership: 6, trust: 6 } },
      { text: '공공 유휴부지를 활용해 건축비를 낮추고 임대료를 아낀다.', cost: 340, delta: { admin: 7, intelligence: 5, trust: 5 } },
      { text: '청년 당사자 TF를 구성해 실제 필요한 공간 구성을 반영한다.', cost: 170, delta: { organization: 6, charm: 5, trust: 4 } },
      { text: '초기 입주 청년에게 정착 지원금과 문화 프로그램을 제공한다.', cost: 440, delta: { trust: 7, recognition: 5, personality: 4 } },
      { text: '초기 비용이 크다며 사업 추진을 보류한다.', cost: 0, delta: { trust: -5, development: -3 } }
    ]
  },
  {
    id: 'mayor_landslide_warning',
    stage: 'mayor',
    title: '산사태 취약지역 주민 사전 대피 훈련',
    body: '장마철 집중호우 예보가 이어지면서 급경사지와 산사태 취약지역 인근 주민들의 대피 요령 숙지와 사전 대피 체계가 시험대에 올랐습니다.',
    choices: [
      { text: '이장단·자율방재단과 합동 사전 대피 훈련과 경보 체계를 점검한다.', cost: 240, delta: { crisis: 8, organization: 6, trust: 6 } },
      { text: '거동이 불편한 취약계층 전담 이송·대피 조를 편성한다.', cost: 320, delta: { personality: 7, morality: 6, trust: 7 } },
      { text: '위험 구간 배수로 정비와 사면 응급 보강을 선제 실시한다.', cost: 540, delta: { development: 7, admin: 6, crisis: 6 } },
      { text: '마을 방송과 문자·현장 안내로 대피소 위치를 재공지한다.', cost: 90, delta: { admin: 5, sense: 4, trust: 3 } },
      { text: '실제 특보가 내려질 때까지 별도 훈련을 미룬다.', cost: 0, delta: { crisis: -8, trust: -6 } }
    ]
  },
  {
    id: 'mayor_livestock_odor',
    stage: 'mayor',
    title: '축산 악취 민원 및 친환경 축사 전환',
    body: '주거지와 가까운 축사 밀집 지역의 악취 민원이 이어지면서 환경 개선 요구와 축산 농가의 생존권 주장이 맞부딪치고 있습니다.',
    choices: [
      { text: '악취 저감 시설 설치 보조와 공동 퇴비화 지원을 연계한다.', cost: 510, delta: { development: 7, admin: 6, trust: 6 } },
      { text: '민·관·축산농가 협의체를 꾸려 단계별 개선 이행안을 만든다.', cost: 210, delta: { network: 6, leadership: 6, trust: 5 } },
      { text: '주요 시간대 악취 측정과 컨설팅으로 실질적 저감을 유도한다.', cost: 270, delta: { intelligence: 5, credibility: 5, trust: 4 } },
      { text: '외곽 이전을 희망하는 농가에 부지·행정 지원을 검토한다.', cost: 620, delta: { trust: 8, development: 6, recognition: 4 } },
      { text: '양측 입장이 팽팽하다며 중재에 나서지 않는다.', cost: 0, delta: { trust: -7, organization: -3 } }
    ]
  },
  {
    id: 'mayor_council_budget_clash',
    stage: 'mayor',
    title: '군의회 추가경정예산 삭감 공방',
    body: '군청이 제출한 추가경정예산안을 두고 군의회에서 주요 현안 사업비 일부 삭감을 요구하며 협상 분위기가 팽팽합니다.',
    choices: [
      { text: '사업별 산출 근거를 상세히 설명하고 핵심 민생 예산을 지켜낸다.', cost: 220, delta: { admin: 7, leadership: 6, credibility: 5 } },
      { text: '의원들과 정례 소통 간담회를 열어 절충안을 도출한다.', cost: 150, delta: { network: 7, organization: 5, trust: 4 } },
      { text: '불요불급한 항목은 일부 조정하되 지역 현안 사업은 확보한다.', cost: 190, delta: { sense: 6, credibility: 5, trust: 5 } },
      { text: '군민 대상 예산 설명 자료를 공개해 정책 투명성을 높인다.', cost: 130, delta: { trust: 6, recognition: 4, morality: 4 } },
      { text: '의회 요구를 일축하고 원안 고수 입장만 반복한다.', cost: 0, delta: { network: -6, leadership: -4, trust: -4 } }
    ]
  },{
    id: 'mayor_market_remodel',
    stage: 'mayor',
    title: '읍내 전통시장 현대화 및 주차장 갈등',
    body: '군청이 추진 중인 전통시장 현대화 사업을 두고 상인회 내부에서도 철거·임시 영업 방식과 주차장 부지 선정으로 의견이 엇갈리고 있습니다.',
    choices: [
      { text: '순환식 공사와 임시 장터를 마련해 상인 영업 공백을 줄인다.', cost: 450, delta: { trust: 7, development: 6, admin: 5 } },
      { text: '인근 공영부지를 매입해 넉넉한 주차 공간을 먼저 확보한다.', cost: 600, delta: { development: 8, trust: 6, network: 3 } },
      { text: '상인·주민 협의체를 꾸려 설계안부터 함께 조율한다.', cost: 200, delta: { organization: 6, credibility: 6, trust: 5 } },
      { text: '외부 상권 유입을 위해 대형 이벤트와 판촉을 결합한다.', cost: 350, delta: { recognition: 7, development: 5, trust: 4 } },
      { text: '갈등이 잦으니 사업 일정을 다음 해로 미룬다.', delta: { trust: -6 } }
    ]
  },
  {
    id: 'mayor_rural_clinic',
    stage: 'mayor',
    title: '외딴 면 지역 공보의·응급의료 공백',
    body: '군내 외곽 면 지역의 공중보건의 배치 축소와 야간 응급 이송 지연 문제로 주민 불안이 커지고 있습니다.',
    choices: [
      { text: '거점 병원과 연계한 야간·주말 순회 진료와 원격 협진을 도입한다.', cost: 400, delta: { trust: 8, admin: 6, health: 4 } },
      { text: '읍·면 응급 이송 차량과 구급 대기 체계를 보강한다.', cost: 500, delta: { crisis: 7, trust: 7, development: 4 } },
      { text: '보건복지부와 도청에 공보의 우선 배치를 강력히 건의한다.', cost: 180, delta: { network: 7, leadership: 5, trust: 4 } },
      { text: '의료 취약 마을에 상비의약품과 건강 모니터링을 지원한다.', cost: 250, delta: { personality: 6, morality: 5, trust: 5 } },
      { text: '인력 수급은 중앙 소관이라며 현행 체계를 유지한다.', delta: { trust: -7, credibility: -4 } }
    ]
  },
  {
    id: 'mayor_agri_smartfarm',
    stage: 'mayor',
    title: '청년 스마트팜 단지 조성 찬반',
    body: '유휴 군유지에 청년 스마트팜 단지를 조성하자는 계획에 대해 미래 농업 육성 기대와 기존 농가 소외 우려가 맞섭니다.',
    choices: [
      { text: '청년농과 기존 농가가 함께 참여하는 상생 모델로 설계한다.', cost: 520, delta: { trust: 7, development: 7, leadership: 5 } },
      { text: '초기 시설비 지원과 기술 교육을 묶어 청년 정착을 돕는다.', cost: 650, delta: { development: 8, recognition: 5, admin: 4 } },
      { text: '소규모 시범 온실로 시작해 수익성을 검증한 뒤 넓힌다.', cost: 260, delta: { admin: 6, intelligence: 5, trust: 4 } },
      { text: '농산물 가공·유통 센터와 연계해 군 전체 판로를 키운다.', cost: 480, delta: { network: 6, development: 7, trust: 5 } },
      { text: '농가 반발이 크니 부지 활용 계획을 철회한다.', delta: { trust: -5, development: -4 } }
    ]
  },
  {
    id: 'mayor_audit_leak',
    stage: 'mayor',
    title: '군청 산하기관 용역 계약 의혹 보도',
    body: '지역 언론에서 군청 산하기관의 수의계약 관행을 문제 삼으며 행정 투명성과 감사 기능을 겨냥한 보도를 내보냈습니다.',
    choices: [
      { text: '전수 감사 결과를 투명하게 공개하고 계약 심사제를 개편한다.', cost: 220, delta: { credibility: 8, morality: 6, trust: 6 } },
      { text: '외부 회계·법률 자문단을 투입해 사실관계를 신속히 소명한다.', cost: 300, delta: { admin: 6, crisis: 6, credibility: 5 } },
      { text: '관련 기관장의 책임을 묻고 조직 기강을 바로잡는다.', cost: 150, delta: { leadership: 7, pride: 4, trust: 4 } },
      { text: '제도 미비점을 보완하는 청렴 군정 백서를 발간한다.', cost: 180, delta: { intelligence: 5, credibility: 5, admin: 4 } },
      { text: '단순 오해라며 반박 자료만 내고 넘어간다.', delta: { credibility: -8, trust: -7 } }
    ]
  },
  {
    id: 'mayor_school_closure',
    stage: 'mayor',
    title: '작은 학교 통폐합 및 지역 살리기',
    body: '학생 수 감소로 면 단위 분교 통폐합 논의가 수면 위로 떠오르면서 학부모와 동문회의 반발이 거세지고 있습니다.',
    choices: [
      { text: '작은 학교 살리기 주거·돌봄 패키지로 전입 가구를 유치한다.', cost: 550, delta: { trust: 8, development: 6, personality: 5 } },
      { text: '교육지원청과 협의해 마을 연계 방과후·생태학교로 전환한다.', cost: 320, delta: { network: 6, admin: 6, trust: 6 } },
      { text: '학부모·교직원·주민이 참여하는 공론화 자리를 마련한다.', cost: 160, delta: { credibility: 5, organization: 5, trust: 4 } },
      { text: '통학 여건 개선과 장학 지원을 병행해 학생 유출을 막는다.', cost: 380, delta: { trust: 6, morality: 4, leadership: 4 } },
      { text: '학령인구 감소는 피할 수 없다며 교육청 방침에 맡긴다.', delta: { trust: -7, organization: -3 } }
    ]
  },
  {
    id: 'mayor_fest_safety',
    stage: 'mayor',
    title: '군 대표 축제 인파 안전 및 바가지요금 논란',
    body: '성수기 군 대표 축제에 많은 인파가 몰리면서 안전 관리 강화와 일부 부스의 바가지요금 논란이 동시에 터졌습니다.',
    choices: [
      { text: '현장 가격표시제·합동 단속반과 안전요원을 즉시 투입한다.', cost: 280, delta: { crisis: 7, credibility: 7, trust: 7 } },
      { text: '축제 운영 매뉴얼을 긴급 정비하고 방문객 환불·민원 창구를 연다.', cost: 200, delta: { admin: 6, sense: 5, trust: 5 } },
      { text: '상인회와 함께 착한 가격 서약 및 자율 정화 캠페인을 벌인다.', cost: 140, delta: { organization: 6, network: 5, trust: 5 } },
      { text: '혼잡 구역 동선을 넓히고 안전 펜스·안내 인력을 늘린다.', cost: 340, delta: { crisis: 8, leadership: 5, trust: 6 } },
      { text: '일부 일탈일 뿐이라며 축제 일정을 그대로 강행한다.', delta: { trust: -8, credibility: -6 } }
    ]
  },{
    id: 'seoul_han_river_development',
    stage: 'seoul',
    title: '한강 수변 개발 및 환경 보전 갈등',
    body: '한강 수변 복합문화지구 조성 계획을 두고 관광·경제 활성화 측과 생태 보전 시민단체가 맞서고 있습니다.',
    choices: [
      { text: '생태 복원 구역을 50% 이상 의무화한 친환경 수변 마스터플랜을 확정한다.', cost: 900, delta: { trust: 8, credibility: 7, dignity: 5 } },
      { text: '국제업무지구와 연계한 랜드마크 복합개발을 신속히 추진한다.', cost: 1200, delta: { development: 9, recognition: 6, trust: 5 } },
      { text: '시민 1천 인 공론화위원회를 열어 단계별 추진 여부를 결정한다.', cost: 400, delta: { credibility: 6, personality: 5, network: 4 } },
      { text: '민간 자본 유치를 확대해 시 재정 부담을 최소화한다.', cost: 300, delta: { admin: 6, development: 6, morality: -2 } },
      { text: '환경영향평가 재검토를 이유로 사업을 무기한 보류한다.', delta: { trust: -6, development: -5 } }
    ]
  },
  {
    id: 'seoul_micro_dust_crisis',
    stage: 'seoul',
    title: '수도권 고농도 미세먼지 비상저감조치',
    body: '연일 최악의 고농도 미세먼지가 서울 전역을 덮치며 시민 건강과 도심 교통 통제 방안을 두고 긴급 결단이 필요합니다.',
    choices: [
      { text: '노후 경유차 운행 제한과 출퇴근 대중교통 50% 감면 대책을 즉시 발동한다.', cost: 1000, delta: { trust: 9, crisis: 8, health: 4 } },
      { text: '어린이집·학교·노인복지시설에 고성능 공기정화 설비를 긴급 보급한다.', cost: 850, delta: { trust: 8, personality: 6, credibility: 5 } },
      { text: '경기·인천 단체장과 수도권 공동 대기질 개선 협약을 체결한다.', cost: 450, delta: { leadership: 7, network: 7, admin: 6 } },
      { text: '도심 대형 공사장 조업 단축과 살수차 총동원을 지시한다.', cost: 500, delta: { admin: 7, crisis: 6, trust: 5 } },
      { text: '기상 여건 개선을 기다리며 권고 수준의 안내만 유지한다.', delta: { trust: -8, crisis: -5 } }
    ]
  },
  {
    id: 'gov_regional_conflict',
    stage: 'governor',
    title: '광역 신도시 및 산단 입지 갈등',
    body: '도내 두 개 시·군이 첨단 산업단지와 광역철도 노선 유치를 두고 첨예하게 대립하고 있습니다.',
    choices: [
      { text: '객관적 입지 평가 기준을 공개하고 공정하게 선정한다.', cost: 400, delta: { credibility: 7, admin: 6, trust: 4 } },
      { text: '인접 시·군 연계 특화단지로 분산 배치해 상생안을 만든다.', cost: 700, delta: { trust: 8, development: 7, leadership: 5 } },
      { text: '인프라가 우수한 거점 도시에 집중 투자해 속도를 낸다.', cost: 550, delta: { development: 9, recognition: 4, trust: -2 } },
      { text: '도민 공청회와 시·군 단체장 연석회의를 열어 조율한다.', cost: 250, delta: { network: 6, organization: 5, trust: 5 } },
      { text: '중앙정부 부처의 타당성 용역 결과로 결정을 미룬다.', delta: { trust: -6, admin: 2 } }
    ]
  },
  {
    id: 'gov_budget_crisis',
    stage: 'governor',
    title: '광역 복지·재난기금 재원 논란',
    body: '기상이변 피해 복구와 광역 복지 확대를 동시에 요구받으며 도 재정 건전성 논란이 불거졌습니다.',
    choices: [
      { text: '불요불급한 전시성 예산을 삭감해 재난·민생에 우선 투입한다.', cost: 300, delta: { morality: 6, credibility: 7, trust: 7 } },
      { text: '중앙정부 특별교부세 확보를 위해 국회·부처를 직접 설득한다.', cost: 300, delta: { network: 8, admin: 5, trust: 5 } },
      { text: '지방채를 발행해 광역 경기 부양과 복지를 동시에 추진한다.', cost: 500, delta: { development: 7, trust: 6, credibility: -3 } },
      { text: '민관 합동 재난기금과 기업 사회공헌 협약을 체결한다.', cost: 200, delta: { organization: 6, network: 6, trust: 4 } },
      { text: '긴축 재정을 선언하고 신규 사업을 전면 동결한다.', delta: { trust: -8, admin: 4 } }
    ]
  },
  {
    id: 'seoul_housing_crisis',
    stage: 'seoul',
    title: '서울 부동산·재건축 규제 갈등',
    body: '도심 노후 주거지 재건축 규제 완화를 요구하는 주민들과 집값 과열을 우려하는 여론이 충돌하고 있습니다.',
    choices: [
      { text: '공공기여 확대와 연계한 선별적 재건축 신속통합기획을 추진한다.', cost: 900, delta: { admin: 7, development: 8, trust: 6 } },
      { text: '역세권 청년·서민 공공임대 공급을 대폭 늘려 주거 안정을 꾀한다.', cost: 1100, delta: { trust: 8, credibility: 6, morality: 4 } },
      { text: '민간 정비사업 규제를 과감히 풀어 도심 주택 공급 속도를 높인다.', cost: 600, delta: { development: 9, recognition: 5, trust: 3 } },
      { text: '자치구청장·전문가 TF를 구성해 권역별 마스터플랜을 발표한다.', cost: 400, delta: { intelligence: 6, credibility: 5, admin: 5 } },
      { text: '시장 안정을 이유로 정비사업 인허가를 전면 보류한다.', delta: { trust: -7, development: -4 } }
    ]
  },
  {
    id: 'seoul_transit_strike',
    stage: 'seoul',
    title: '수도권 대중교통 파업 위기',
    body: '지하철·버스 노조가 적자 보전과 처우 개선을 요구하며 총파업을 예고했습니다. 시민 불편이 코앞입니다.',
    choices: [
      { text: '시장이 직접 밤샘 협상에 나서 노사 극적 타결을 이끌어낸다.', cost: 800, delta: { leadership: 8, crisis: 8, trust: 8 } },
      { text: '비상수송대책본부를 가동해 대체 버스와 출퇴근 무료 셔틀을 투입한다.', cost: 950, delta: { admin: 7, crisis: 7, trust: 6 } },
      { text: '경영 혁신과 요금 현실화 로드맵을 공개하며 시민 양해를 구한다.', cost: 300, delta: { credibility: 6, dignity: 4, trust: 2 } },
      { text: '원칙적 대응을 천명하되 필수유지업무 가동으로 시민 발을 지킨다.', cost: 400, delta: { leadership: 6, pride: 4, trust: 3 } },
      { text: '파업 책임을 노조에 돌리며 강경 대응만 고수한다.', delta: { trust: -9, stress: 8 } }
    ]
  },
  {
    id: 'pres_trade_shock',
    stage: 'president',
    title: '글로벌 통상 압력과 수출 위기',
    body: '주요 교역국의 보호무역 장벽 강화로 주력 수출 기업들이 타격을 입고 환율·물가가 흔들리고 있습니다.',
    choices: [
      { text: '긴급 정상외교와 통상 특사단 파견으로 관세 예외 합의를 이끌어낸다.', cost: 1800, delta: { leadership: 9, dignity: 7, crisis: 8, trust: 8 } },
      { text: '수출 기업 긴급 금융지원과 공급망 다변화 패키지를 즉각 가동한다.', cost: 2200, delta: { development: 9, admin: 7, trust: 7 } },
      { text: '국내 내수 진작과 첨단 R&D 세액공제 확대로 체질 개선에 나선다.', cost: 1600, delta: { intelligence: 7, development: 7, credibility: 5 } },
      { text: '여야 대표 영수회담을 열어 초당적 통상 비상대책기구를 출범시킨다.', cost: 800, delta: { credibility: 8, network: 7, trust: 6 } },
      { text: '시장 자율 조정을 기다리며 별도 정부 개입을 자제한다.', delta: { trust: -10, development: -6 } }
    ]
  },
  {
    id: 'pres_national_reform',
    stage: 'president',
    title: '국가 미래를 건 대개혁 결단',
    body: '저출생·고령화와 연금·지역소멸 위기를 돌파하기 위한 대통령 직속 대개혁안을 최종 결정할 시점입니다.',
    choices: [
      { text: '국민 공론화위원회와 대타협 기구를 통해 사회적 합의를 완성한다.', cost: 1500, delta: { credibility: 9, trust: 9, dignity: 6 } },
      { text: '지역 균형발전 특별법과 지방시대 초광역 지원을 전격 단행한다.', cost: 2000, delta: { development: 10, trust: 8, leadership: 7 } },
      { text: '청년·출산·돌봄 국가책임제를 선포하고 재정을 과감히 투입한다.', cost: 2400, delta: { trust: 10, personality: 6, morality: 6 } },
      { text: '재정 준칙과 공공부문 혁신을 선행해 개혁의 지속가능성을 확보한다.', cost: 1000, delta: { admin: 9, intelligence: 6, credibility: 7 } },
      { text: '지지율 하락을 우려해 개혁안을 다음 정권으로 넘긴다.', delta: { trust: -11, leadership: -7 } }
    ]
  }
];

const _origGetCurrentEventV30 = typeof getCurrentEvent === 'function' ? getCurrentEvent : null;
if (_origGetCurrentEventV30) {
  getCurrentEvent = function(g) {
    const st = v29InferStage(g);
    const found = STAGE_EVENTS_V30.find(x => x.id === g?.event);
    const ev = found || _origGetCurrentEventV30(g);
    if (!ev) return ev;
    return {
      ...ev,
      title: v29SanitizeText(ev.title, st),
      body: v29SanitizeText(ev.body, st),
      choices: Array.isArray(ev.choices)
        ? ev.choices.map(c => ({ ...c, text: v29SanitizeText(c.text, st) }))
        : ev.choices
    };
  };
}

const V29_IDEOLOGY_AXES = {
  '보수주의': ['보수', '권위', '개발', '실리'],
  '신자유주의': ['보수', '자유', '개발', '실리'],
  '시장자유주의': ['보수', '자유', '개발', '실리'],
  '국가주의': ['보수', '권위', '개발', '실리'],
  '전통주의': ['보수', '권위', '복지', '청렴'],
  '공동체주의': ['보수', '권위', '복지', '청렴'],
  '기독교민주주의': ['보수', '자유', '복지', '청렴'],
  '온건보수주의': ['보수', '자유', '개발', '청렴'],
  '진보주의': ['진보', '자유', '복지', '청렴'],
  '사회민주주의': ['진보', '자유', '복지', '청렴'],
  '민주사회주의': ['진보', '자유', '복지', '청렴'],
  '마르크스주의': ['진보', '권위', '복지', '청렴'],
  '생태주의': ['진보', '자유', '복지', '청렴'],
  '자유지상주의': ['보수', '자유', '개발', '실리'],
  '실용주의': ['보수', '자유', '개발', '실리'],
  '포퓰리즘': ['진보', '권위', '복지', '실리']
};

function v29SanitizeText(txt, stage = 'village') {
  let s = v29TranslateEffectsInString(
    String(txt || '')
      .replace(/태초마을/g, '마을')
      .replace(/관동군수/g, '군수')
      .replace(/관동도지사/g, '도지사')
      .replace(/관동군/g, '군')
      .replace(/관동도/g, '도')
      .replace(/·\s*dismiss/gi, '· 해임')
      .replace(/\bdismiss\b/gi, '해임')
  );
  if (stage === 'governor') {
    s = s.replace(/군청/g, '도청').replace(/마을 예산/g, '도 예산').replace(/마을에/g, '도내에').replace(/마을/g, '도내');
  } else if (stage === 'seoul') {
    s = s.replace(/군청/g, '서울시청').replace(/마을 예산/g, '서울시 예산').replace(/마을에/g, '서울시에').replace(/마을/g, '서울시');
  } else if (stage === 'president') {
    s = s.replace(/군청/g, '정부 부처').replace(/마을 예산/g, '국가 예산').replace(/마을에/g, '국내에').replace(/마을/g, '대한민국');
  }
  return s;
}

function v29SanitizeState(g) {
  if (!g) return g;
  const st = v29InferStage(g);
  const role = v29SanitizeText(g.role, st);
  const notice = g.notice ? v29SanitizeText(g.notice, st) : g.notice;
  const history = Array.isArray(g.history)
    ? g.history.map(h => h && typeof h.text === 'string' ? { ...h, text: v29SanitizeText(h.text, st) } : h)
    : g.history;
  return { ...g, role, notice, history };
}

function v29ChoiceTags(choice) {
  const txt = String(choice?.label || choice?.text || choice?.id || '');
  const tags = [];
  if (/질서|단속|통제|원칙|규율|치안|법|점검/.test(txt)) tags.push('권위');
  if (/자율|참여|소통|협의|자유|개방|여론/.test(txt)) tags.push('자유');
  if (/개발|투자|산업|일자리|건설|성장|유치|홍보|철도|주거|수출/.test(txt)) tags.push('개발');
  if (/복지|돌봄|의료|교육|지원|생활|민생|나눔|청년|연금/.test(txt)) tags.push('복지');
  if (/청렴|투명|감사|윤리|공정|절약/.test(txt)) tags.push('청렴');
  if (/실리|협상|타협|현실|예산|수익|제휴|외교/.test(txt)) tags.push('실리');
  if (/전통|보수|유산|안정/.test(txt)) tags.push('보수');
  if (/혁신|개혁|진보|미래|평등|초격차/.test(txt)) tags.push('진보');
  return tags;
}

function v29ApplyIdeologySynergy(prevG, nextG, choiceIndex) {
  const ev = getCurrentEvent(prevG);
  const choice = ev ? getEventChoicesV33(prevG,ev)[choiceIndex] : null;
  const ideo = normalizeIdeology(prevG?.player?.ideologies?.[0]||prevG?.player?.ideology||'');
  const axes = V29_IDEOLOGY_AXES[ideo] || [];
  if (!choice || !axes.length) return nextG;
  const matched = v29ChoiceTags(choice).filter(t => axes.includes(t));
  if (!matched.length) return nextG;
  const curTrust = nextG.stats?.trust ?? 50;
  const nextStats = {
    ...(nextG.stats || {}),
    trust: Math.min(100, curTrust + 2),
    influence: Math.min(100, (nextG.stats?.influence ?? 0) + 1)
  };
  const logEntry = {
    date: dateLabel(nextG.date),
    text: '[이념 시너지 · ' + ideo + '] ' + matched.slice(0, 2).join('/') + ' 기조 일치 — 지지도 +2 · 영향력 +1',
    important: false
  };
  return { ...nextG, stats: nextStats, history: [logEntry, ...(nextG.history || [])].slice(0, 150) };
}

const V29_DLG = {
  advisors: {
    '정책담당관': '정책 연구 모임',
    '홍보담당관': '언론 브리핑',
    '현장담당관': '지역 조직 점검',
    '기획담당관': '정책 백서 발간',
    '행정담당관': '행정 실무 점검',
    '재무담당관': '예산·재정 점검',
    '총무': '조직 일정 정리',
    '비서실장': '정무 일정 점검'
  }
};

const v29PushLog = (g, text) => [{ date: dateLabel(g.date), text, important: false }, ...(g.history || [])].slice(0, 150);

function v29CheckAdvisor(g) {
  if ((g.idleDaysV29 || 0) < 14) return g;
  const entries = Object.entries(g.roster || {}).filter(([role, p]) => p && p.name && role && !role.startsWith('측근') && role !== '범죄조직');
  if (!entries.length) return g;
  const [role, person] = entries[Math.floor(Math.random() * entries.length)];
  const act = V29_DLG.advisors[role] || '현장 점검';
  const st = v29InferStage(g);
  const extraHint = st === 'president' ? ' 국정 과제와 대국민 소통 지표를 함께 점검해 보시죠.'
    : st === 'seoul' ? ' 수도 행정 성과가 대선 경쟁력의 핵심이 됩니다.'
    : st === 'governor' ? ' 광역 도정 성과와 다음 선거 판세를 함께 살펴보시죠.'
    : st === 'mayor' ? ' 군정 현안과 군민 체감도 관리가 중요한 시점입니다.' : '';
  const msg = person.name + ' ' + role + '이(가) 말합니다. "최근 주요 활동이 뜸합니다. [활동]에 가셔서 ' + "'" + act + "'" + '을(를) 진행하시면 어떨까요?' + extraHint + '"';
  return { ...g, idleDaysV29: 0, history: v29PushLog(g, '[참모 조언 · ' + role + '] ' + msg) };
}

function v29ScaleEconomy(prevG, nextG) {
  if (!nextG || nextG === prevG) return nextG;
  const mult = V29_TIER_MULT(nextG);
  const prevFunds = prevG.stats?.정치자금 ?? 0;
  const nextFunds = nextG.stats?.정치자금 ?? 0;
  let adjustedFunds = nextFunds;
  if (nextFunds < prevFunds && mult > 1.0) {
    const spent = prevFunds - nextFunds;
    adjustedFunds = Math.max(0, prevFunds - Math.round(spent * mult));
  }
  const minFloor = mult <= 1.0 ? 500 : Math.round(1500 * mult);
  if (adjustedFunds < minFloor && prevFunds >= minFloor) {
    adjustedFunds = minFloor;
  }
  return adjustedFunds === nextFunds ? nextG : { ...nextG, stats: { ...(nextG.stats || {}), 정치자금: adjustedFunds } };
}

// 다음 목표 선거 직책 계산 (이장->군수->도지사->서울시장->대통령)

const RIVAL_SURNAMES_V31 = ['김','이','박','최','정','강','조','윤','장','임','한','오','서','신','권','황','안','송','류','홍'];
const RIVAL_GIVEN_V31 = ['도현','서진','민석','지훈','현우','성민','준영','태윤','승현','동욱','재원','영호','상훈','정우','수빈','혜진','지연','서연','은지','유진'];
const RIVAL_PARTIES_V31 = ['국민통합당','민주미래당','자유개혁당','정의혁신당','실용중도연합'];
const RIVAL_BIOS_V31 = {
  village: [
    '지역 농협 조합장 출신으로 오랜 마을 토박이 인맥을 보유한 현실파 후보',
    '귀농 후 청년 창업 협동조합을 이끌며 변화와 혁신을 내세우는 신진 후보'
  ],
  mayor: [
    '3선 군의회 의장 출신으로 예산 심의와 지역 민원에 정통한 베테랑 후보',
    '중앙부처 행정사무관 출신으로 군정 현대화와 기업 유치를 내세우는 관료파 후보',
    '지역 상공회의소 회장을 지내며 경제 활성화를 강조하는 실물경제 후보'
  ],
  governor: [
    '재선 국회의원 출신으로 중앙 정치권 인맥과 국비 확보 능력을 앞세우는 중진 후보',
    '전직 부지사 출신으로 도정 행정 전반에 밝은 정통 행정관료 출신 후보',
    '광역 시장을 역임하며 균형발전과 신산업 유치를 내세우는 광역 행정가 후보'
  ],
  seoul: [
    '3선 서울 지역구 국회의원 출신으로 대중적 인지도가 높은 정무형 후보',
    '전직 경제부처 차관 출신으로 글로벌 금융·부동산 해법을 내세우는 정책통 후보',
    '전직 서울시 행정1부시장 출신으로 도시 인프라와 교통 혁신을 강조하는 실무형 후보',
    '유명 언론인·시사평론가 출신으로 개혁 드라이브와 청년 지지를 받는 후보'
  ],
  president: [
    '여야 원내대표를 지낸 4선 중진 의원으로 강력한 당내 조직력을 보유한 대권 주자',
    '국무총리 및 경제부총리를 역임한 국정 운영 경험 풍부한 안정론 대표 주자',
    '광역단체장 연임에 성공하며 행정 성과를 입증한 실용 개혁파 대권 주자',
    '외교부 장관·주미대사를 거친 국제통으로 통상·안보 위기 돌파를 내세우는 주자',
    '청년·미래세대를 대변하며 정치 교체와 3대 구조개혁을 기치로 내건 신진 주자'
  ]
};

const RIVAL_LOCAL_BIOS = [
 '전직 농협 조합장. 농산물 공동 판매를 이끌어 농가의 신뢰가 높지만 청년 주거 문제에서는 답변이 모호합니다.',
 '폐역 상권의 야시장을 되살린 상인회장. 골목 유세에 강하고, 대형 개발보다 빈 점포 활용을 우선합니다.',
 '작은 학교 통폐합에 맞선 전직 교장. 학부모 조직을 바탕으로 통학과 돌봄을 핵심 공약으로 내겁니다.',
 '수해 복구 예산의 지출 내역을 공개한 전직 감사관. 예산 검증에 강하지만 현장 유세는 서툽니다.',
 '시외버스 폐선 반대 운동을 조직한 교통 활동가. 외곽 주민의 지지가 높고 도심에서는 인지도가 낮습니다.',
 '지역 병원의 야간 진료를 지켜낸 보건 전문가. 어르신 지지층이 탄탄하고 대규모 토목 공약에는 소극적입니다.',
 '고향으로 돌아와 청년 창업 공간을 만든 기업가. 투자 유치에 강하지만 오래된 지역 조직과는 거리가 있습니다.',
 '동네 도서관을 주민 힘으로 확장한 문화 기획자. 생활 문화에 강하고 재정 공약은 검증을 받고 있습니다.'
];
const RIVAL_CAMPAIGN_STYLES = [
 '현장 사진과 사업비 내역을 함께 공개합니다.',
 '주말마다 외곽 마을을 돌며 약속한 민원에 직접 답합니다.',
 '공개 토론에서 예산 출처와 시행 일정을 집요하게 확인합니다.',
 '지역 라디오에 정기 출연해 주민 질문을 직접 받습니다.',
 '공약마다 첫 100일에 달성할 목표를 따로 발표합니다.',
 '인구가 적은 지역부터 찾아가 간담회를 엽니다.'
];

function generateRivalsForStageV31(g, stageKey) {
  const st = stageKey || v29InferStage(g);
  const countMap = { village: 2, mayor: 2, governor: 3, seoul: 4, president: 5 };
  const count = countMap[st] || 2;
  const used = new Set([g?.player?.name, ...(g?.usedRivalNamesV31 || [])]);
  const bios = st==='village' ? RIVAL_LOCAL_BIOS : (RIVAL_BIOS_V31[st] || RIVAL_BIOS_V31.mayor);
  const bioOffset = Math.floor(Math.random()*bios.length);
  const styleOffset = Math.floor(Math.random()*RIVAL_CAMPAIGN_STYLES.length);
  const titleMap = {
    village: '군수 후보',
    mayor: '도지사 후보',
    governor: '서울시장 후보',
    seoul: '대통령 후보',
    president: '차기 대권 주자'
  };
  const list = [];
  for (let i = 0; i < count; i++) {
    let fullName = '';
    for (let tries = 0; tries < 50; tries++) {
      const sn = RIVAL_SURNAMES_V31[Math.floor(Math.random() * RIVAL_SURNAMES_V31.length)];
      const gn = RIVAL_GIVEN_V31[Math.floor(Math.random() * RIVAL_GIVEN_V31.length)];
      const cand = sn + gn;
      if (!used.has(cand)) {
        used.add(cand);
        fullName = cand;
        break;
      }
    }
    if (!fullName) fullName = '후보' + (i + 1);
    const party = RIVAL_PARTIES_V31[(i + Math.floor(Math.random() * RIVAL_PARTIES_V31.length)) % RIVAL_PARTIES_V31.length];
    const bio = bios[(bioOffset+i) % bios.length];
    const support = clamp(44 + Math.floor(Math.random() * 14), 35, 62);
    list.push({
      id: 'rv_' + Date.now() + '_' + i,
      name: fullName,
      party,
      title: titleMap[st] || '경쟁 후보',
      bio,
      signature:RIVAL_CAMPAIGN_STYLES[(styleOffset+i)%RIVAL_CAMPAIGN_STYLES.length],
      support,
      attacked: 0
    });
  }
  const primary = list[0];
  return {
    rivals: list,
    usedNames: Array.from(used),
    opponent: {
      ...(g?.opponent || {}),
      name: primary.name,
      party: primary.party,
      bio: primary.bio,
      trust: primary.support,
      attacked: 0
    }
  };
}

export function nextElectionTargetV30(g) {
  if (g?.campaignTargetRoleV30 && g?.campaignTargetPhaseV30) {
    return {
      targetRole: g.campaignTargetRoleV30,
      targetPhase: g.campaignTargetPhaseV30,
      reqTrust: 40,
      label: g.campaignTargetRoleV30 + ' 선거'
    };
  }
  if (g?.retryTargetV36) return g.retryTargetV36;
  const st = v29InferStage(g);
  if (st === 'mayor') return { targetRole: '도지사', targetPhase: 'governor', reqTrust: 50, label: '도지사 선거' };
  if (st === 'governor') return { targetRole: '서울시장', targetPhase: 'seoul', reqTrust: 58, label: '서울시장 선거' };
  if (st === 'seoul') return { targetRole: '대통령', targetPhase: 'president', reqTrust: 65, label: '대통령 선거' };
  if (st === 'president') return { targetRole: '대통령', targetPhase: 'president', reqTrust: 70, label: '대통령 재신임' };
  return { targetRole: '군수', targetPhase: 'mayor', reqTrust: 40, label: '군수 선거' };
}

const _origDecideElectionOfferV30 = typeof decideElectionOffer === 'function' ? decideElectionOffer : null;
if (_origDecideElectionOfferV30) {
  decideElectionOffer = function(g, run) {
    if (g?.event !== 'election_offer') return g;
    const target = nextElectionTargetV30(g);
    if (run && g.phase === 'village' && (new Set(g.handled || []).size < 10 || (g.stats?.trust || 0) < 40)) {
      return { ...g, event: null, notice: '군수 출마 조건: 서로 다른 마을 사건 10개 해결 및 지지도 40 이상' };
    }
    if (run && target.targetPhase === 'president' && ageOf(g) < 40) {
      return {
        ...g,
        event: null,
        notice: `대통령 선거 출마 조건: 피선거권 연령 만 40세 이상 필요 (현재 ${ageOf(g)}세)`,
        history: historyAdd(g, `[선거] 대통령 선거 출마를 검토했으나 피선거권 연령(만 40세 이상, 현재 ${ageOf(g)}세) 미달로 출마하지 못했습니다.`)
      };
    }
    if (run && g.phase !== 'village' && (g.stats?.trust || 0) < target.reqTrust) {
      return { ...g, event: null, notice: `${target.label} 출마 조건: 지지도 ${target.reqTrust} 이상 필요` };
    }
    if (!run) {
      const nextElection=fourYearsLaterV17(g.date);
      return {
        ...g,
        event: null,
        nextElectionDateV17: nextElection,
        electionTermEndV36: nextElection,
        history: historyAdd(g, `[선거] 이번 ${target.label}에는 출마하지 않고 4년 뒤를 기약합니다.`)
      };
    }
    const gen = generateRivalsForStageV31(g, v29InferStage(g));
    const incumbent = {village:'이장',mayor:'군수',governor:'도지사',seoul:'서울시장'}[g.phase];
    const campaignRole = incumbent ? '전직 '+incumbent : '지역 정치인';

    const n = {
      ...g,
      event: null,
      phase: 'campaign',
      opponent: gen.opponent,
      multiRivalsV31: gen.rivals,
      usedRivalNamesV31: gen.usedNames,
      campaignTargetRoleV30: target.targetRole,
      campaignTargetPhaseV30: target.targetPhase,
      campaignReturnPhaseV30: 'gap',
      campaignReturnRoleV30: '지역 정치인',
      role: campaignRole,
      campaignActions: 0,
      campaignDeadlineV12: datePlus(g.date, 30),
      campaignCalendarV14: true
    };
    const msg = incumbent
      ? `[선거] ${incumbent}직을 사퇴하고 ${target.label} 출마를 선언했습니다.`
      : `[선거] 지역 정치인으로서 ${target.label}에 ${g.retryTargetV36?'재출마':'출마'}를 선언했습니다.`;
    n.history = historyAdd(n, msg, true);
    return v29SanitizeState(n);
  };
}

const _origTickDayV29 = tickDay;
tickDay = function(g) {
  let res = _origTickDayV29(g);
  if (res && res !== g) {
    res = v29ScaleEconomy(g, res);
    // 해가 바뀌면 나이 갱신 기록
    if ((res.date?.year || 2030) > (g.date?.year || 2030)) {
      res = {
        ...res,
        history: v29PushLog(res, '[인물] 새해가 밝아 ' + ageOf(res) + '세가 되었습니다.')
      };
    }
    if(res.phase==='campaign' && electionRemainingV12(res)===2 && !res.event && !res.outcome && !res.result && !res.ended){
      res={...res,event:'camp_final_48h_push'};
    }
    // 군수/도지사/서울시장/대통령 재임 중 주간 사건 및 다음 선거 출마 기회 발생
    if ((res.elapsedDays || 0) % 7 === 0 && !res.event && !res.outcome && !res.result && !res.ended) {
      const st = v29InferStage(res);
      if (['mayor', 'governor', 'seoul'].includes(res.phase)) {
        const target = nextElectionTargetV30(res);
        if (electionCycleDueV17(res) && (res.stats?.trust || 0) >= target.reqTrust && (target.targetPhase !== 'president' || ageOf(res) >= 40) && (res.weeksElapsed || 0) % 2 === 0) {
          res = { ...res, event: 'election_offer' };
        } else {
          const pool = STAGE_EVENTS_V30.filter(e => e.stage === st);
          if (pool.length) {
            const pickId = pickEvent(res);
            res = { ...res, event: (res.weeksElapsed || 0) % 4 === 0 ? v07PickFamily(res) : pickId };
          }
        }
      } else if (res.phase === 'president') {
        const pool = STAGE_EVENTS_V30.filter(e => e.stage === 'president');
        if (pool.length) {
          const pickId = pickEvent(res);
          res = { ...res, event: (res.weeksElapsed || 0) % 4 === 0 ? v07PickFamily(res) : pickId };
        }
      }
    }
    if (!res.event && !res.outcome && !res.result && !res.ended) {
      res = { ...res, idleDaysV29: (g.idleDaysV29 || 0) + Math.max(1, (res.elapsedDays || 0) - (g.elapsedDays || 0)) };
      res = v29CheckAdvisor(res);
    }
    res = v29SanitizeState(res);
  }
  return res;
};

const _origResolveEventV29 = resolveEvent;
resolveEvent = function(g, idx) {
  const prevNotice = g?.notice;
  let res = _origResolveEventV29(g, idx);
  if (res && res !== g && res.event!==g.event && res.stats && g?.stats) {
    res = v29ApplyIdeologySynergy(g, res, idx);
    res = v29CheckAdvisor({ ...res, idleDaysV29: 0 });
    if (res.notice && (res.notice.includes('"') || res.notice.includes('[여론]') || res.notice.includes('[가족]') || res.notice.includes('[참모 조언]') || res.notice.includes('적용됨'))) {
      res = { ...res, notice: prevNotice || null };
    }
    res = v29SanitizeState(res);
  }
  return res;
};

const _origFamilyV29 = familyActivityV14;
familyActivityV14 = function(g, a) {
  const beforeLen = (g.history || []).length;
  let res = _origFamilyV29(g, a);
  if (res && res !== g && (res.history || []).length > beforeLen) {
    res = v29ScaleEconomy(g, res);
    res = { ...res, idleDaysV29: 0 };
    if (res.notice && res.notice.includes('"')) {
      res = { ...res, notice: (a?.name ? a.name + ' 완료' : '가족 활동 완료') };
    }
    res = v29SanitizeState(res);
  }
  return res;
};

const _origDoActV29 = doActivity;
doActivity = function(g, a) {
  let res = _origDoActV29(g, a);
  if (res && res !== g && res.stats !== g.stats) {
    res = v29SanitizeState({ ...res, idleDaysV29: 0 });
    return res;
  }
  return res;
};

// 전 단계(군수 -> 도지사 -> 서울시장 -> 대통령 당선 및 대통령 엔딩) 개표 처리
runElection = function(g) {
  if (g.phase !== 'campaign' || electionRemainingV12(g) > 0 || g.event || g.outcome || g.ended || g.result) {
    return { ...g, notice: '선거일 D-DAY가 되어야 개표할 수 있습니다.' };
  }
  const actions = Math.max(0, Math.min(3, g.campaignActions || 0));
  const survey = poll(g);
  const campaignPenalty = (3 - actions) * 3;
  const electionMomentum=campaignMomentum(g);
  const turnout=Math.round(Math.random()*8-4);
  const votes=clamp(Math.round(survey-campaignPenalty+electionMomentum+turnout),5,95);
  const won = votes > 50;

  const targetRole = g.campaignTargetRoleV30 || (g.role === '전직 이장' ? '군수' : nextElectionTargetV30(g).targetRole);
  const targetPhase = g.campaignTargetPhaseV30 || (targetRole === '군수' ? 'mayor' : targetRole === '도지사' ? 'governor' : targetRole === '서울시장' ? 'seoul' : 'president');
  const fallbackPhase = 'gap';
  const fallbackRole = '지역 정치인';

  const promoted = won ? promoteElectionTalentsV12(g) : g;
  const nextDate = fourYearsLaterV17(g.date);

  const nextPhase = won ? targetPhase : fallbackPhase;
  const nextRole = won ? targetRole : fallbackRole;
  const isPresidentialWin = won && targetPhase === 'president';

  const nextFunds = won
    ? Math.max(promoted.stats?.정치자금 ?? 0, targetPhase === 'president' ? 30000 : targetPhase === 'seoul' ? 20000 : targetPhase === 'governor' ? 14000 : 8000)
    : (promoted.stats?.정치자금 ?? 0);

  // 당선 시 새 무대에서 다시 출발하도록 지지도와 지지율 모두 50으로 초기화
  const nextTrust = won ? 50 : (promoted.stats?.trust ?? 50);
  const nextSurvey = won ? 50 : (promoted.campaignSurveyV12 ?? 50);

  // 다음 단계에 맞는 새로운 경쟁자(정적) 목록 갱신
  const nextRivalPack = generateRivalsForStageV31(promoted, won ? targetPhase : v29InferStage(promoted));

  const n = {
    ...promoted,
    phase: nextPhase,
    role: nextRole,
    opponent: nextRivalPack.opponent,
    multiRivalsV31: nextRivalPack.rivals,
    usedRivalNamesV31: nextRivalPack.usedNames,
    campaignSurveyV12: nextSurvey,
    campaignActions: 0,
    electionChronicle:[...(g.electionChronicle||[]),{role:targetRole,phase:targetPhase,date:{...g.date},won,votes}],
    campaignStory: null,
    campaignActivityNames: [],
    recoveryPlan: null,
    stats: {
      ...(promoted.stats || {}),
      trust: nextTrust,
      정치자금: nextFunds
    },
    nextElectionDateV17: nextDate,
    electionTermEndV36: nextDate,
    retryTargetV36: won ? null : {targetRole,targetPhase,label:targetRole+' 선거',reqTrust:{mayor:40,governor:50,seoul:58,president:65}[targetPhase]},
    presidentTermEndV31: isPresidentialWin ? nextDate.year : promoted.presidentTermEndV31,
    presidentTermEndDate: isPresidentialWin ? nextDate : promoted.presidentTermEndDate,
    campaignTargetRoleV30: null,
    campaignTargetPhaseV30: null,
    result: {
      won,
      votes,
      opponent: 100 - votes,
      campaignActions: actions,
      campaignPenalty,
      electionMomentum,
      turnout,
      targetRole,
      isPresidentialWin
    },
    event: null,
    outcome: null,
    campaignDeadlineV12: null,
    campaignCalendarV14: false
  };

  const resultHeadline = won
    ? (isPresidentialWin
      ? `[선거 결과] 대한민국 대통령 선거 당선! · ${g.player.name} ${votes}% 대 ${g.opponent?.name || '경쟁 후보'} ${100 - votes}% · 대통령 취임 (국정 지지율 50%에서 출발)`
      : `[선거 결과] ${targetRole} 선거 당선 · ${g.player.name} ${votes}% 대 ${g.opponent?.name || '경쟁 후보'} ${100 - votes}% · 새 직책 지지도·지지율 50%에서 출발`)
    : `[선거 결과] ${targetRole} 선거 낙선 · ${g.player.name} ${votes}% 대 ${g.opponent?.name || '경쟁 후보'} ${100 - votes}% · 4년 뒤 재도전`;

  if(won){
    n.surveyBaseline=surveyScore(n);
    const ideologies=(g.player?.ideologies?.length?g.player.ideologies:[g.player?.ideology]).map(normalizeIdeology).filter(Boolean);
    const speech=createVictorySpeech(g,{role:targetRole,phase:targetPhase,votes,survey,endDate:nextDate,ideologies});
    n.result.speechId=speech.id;
    n.victorySpeeches=[...(g.victorySpeeches||[]).filter(item=>item.id!==speech.id),speech];
  }
  n.history = historyAdd(n, resultHeadline, true);
  if (isPresidentialWin) {
    n.history = historyAdd(n, `[대통령 취임] 대한민국 대통령으로 취임했습니다. 임기는 4년입니다.`, true);
  }
  if(won){
    const speech=n.victorySpeeches.at(-1);
    n.history=historyAdd(n,`[당선 소감] ${speech.role} · ${speech.pledgeName} 약속 — ${speech.opening} ${speech.promise}`,true);
  }
  return v29SanitizeState(n);
};

// 대통령 임기 완수 및 명예의 전당 엔딩 전환 함수
export function presidentialEndDate(g){
 return g.presidentTermEndDate || g.nextElectionDateV17 ||
  {year:(g.presidentTermEndV31||g.date.year+5)-1,month:g.date.month,day:g.date.day};
}

export function finishPresidentialEndingV30(g) {
 if(!g || g.phase!=='president' || g.ended || ordinalV12(g.date)<ordinalV12(presidentialEndDate(g))) return g;
 const n={...g,ended:true,endingReason:'presidential_term',event:null,outcome:null,result:null,recruitFeedbackV14:null};
 return {...n,history:historyAdd(n,'[대통령 퇴임] 4년 국정 임기를 완수했습니다.',true)};
}

export function skipPresidentialTerm(g){
 return advancePresidentialEnding(g,true);
}

function advancePresidentialEnding(g,skipped){
 if(g?.phase!=='president'||g.ended||g.event||g.outcome||g.result||g.recruitFeedbackV14)return g;
 const date=presidentialEndDate(g);
 const days=Math.max(0,ordinalV12(date)-ordinalV12(g.date));
 const elapsed=g.elapsedDays||0;
 const months=days?(date.year-g.date.year)*12+date.month-g.date.month:0;
 const stats=months>0?applyDelta(g.stats,adviserJobDelta(g.roster,skipped?Math.min(months,12):months)):g.stats;
 return finishPresidentialEndingV30({...g,stats,date:days?date:g.date,elapsedDays:elapsed+days,
  presidentialSkippedDays:(g.presidentialSkippedDays||0)+(skipped?days:0),
  weeksElapsed:(g.weeksElapsed||0)+Math.floor((elapsed+days)/7)-Math.floor(elapsed/7)});
}

const _origResolveEventV31_2 = resolveEvent;
resolveEvent = function(g, idx) {
  const isChildPlan = g?.event === 'family_child_plan';
  let res = _origResolveEventV31_2(g, idx);
  if (isChildPlan && res && res !== g) {
    const fam = { ...(res.family || {}) };
    if (idx === 0) {
      fam.childPlanAsked = true;
      fam.childPlanPostponedDayV31 = null;
      fam.tryingChild = true;
      fam.childDueDays = 180;
    } else {
      fam.childPlanAsked = true;
      fam.childPlanPostponedDayV31 = res.elapsedDays ?? g.elapsedDays ?? 0;
      fam.tryingChild = false;
    }
    res = { ...res, family: fam };
  }
  return res;
};

const EVENT_APPROACHES = [
 [/수도관|수돗물|급수/,['누수 구간과 가구별 수압','급수가 끊긴 가구에 물을 먼저 공급하고 취약 가구의 불편을 조사','복구 구간과 단수 시간을 공개하고 주민 신고를 접수','누수량이 가장 큰 관로를 보수하고 교체 전후 물 사용량을 비교']],
 [/통학버스|통학 지원/,['학생 거주지와 등교 시간','대체 교통편이 없는 학생에게 우선 좌석을 배정','학교와 학부모가 함께 승차 지점과 운행 비용을 검토','인접 학교의 빈 좌석을 공유해 운행 거리를 줄이는 노선을 시범 운영']],
 [/가격 폭락|농산물 가격/,['작목별 재고와 도매가격','소득이 급감한 농가부터 공동 출하와 보관을 지원','생산자와 소비자가 함께 직거래 가격과 정산 방식을 논의','남는 농산물을 지역 급식과 연계해 폐기량을 줄이도록 지원']],
 [/수해|홍수|호우|폭우|침수|배수|가뭄/,['침수 구역과 배수로 상태','침수 위험이 큰 주택부터 배수와 임시 거처를 지원','복구비와 공사 일정을 주민에게 공개','빗물 저류 공간과 하천 범람 지점을 점검']],
 [/교통|도로|농로|버스|철도|통학/,['통행량과 이동이 끊긴 구간','통학·통원에 필요한 구간부터 임시 교통편을 마련','이용자와 운송 업체가 함께 시범 노선을 정하도록 지원','보행과 대중교통 연결 구간부터 개선']],
 [/산업|일자리|고용|상권|기업|농가|특산물|시장/,['매출과 일자리 감소 규모','소득이 끊긴 가구와 영세 사업장의 지원 신청을 간소화','공개 모집으로 지역 업체에 시범 사업 참여 기회를 제공','사업장 에너지 비용을 줄이는 설비 개선을 시범 지원']],
 [/의료|돌봄|교육|학교|복지|어르신|청년|연금/,['서비스를 이용하기 어려운 가구','이동이 어려운 주민과 대기자가 많은 곳부터 방문 지원','이용자와 현장 실무자가 시범 운영 기준을 함께 정하도록 조정','기존 공공시설을 활용해 이동 거리와 운영비를 절감']],
 [/환경|생태|폐기물|미세먼지|기후|에너지/,['지역별 환경 측정 자료','노출이 심한 지역의 취약 주민부터 보호','측정값과 사업장 점검 결과를 공개하고 주민 의견을 수렴','오염원부터 줄이고 개선 전후 수치를 비교']],
 [/수사|비리|의혹|비판|논란|폭로|감사/,['제기된 주장과 관련 자료','피해 신고 창구를 열고 제보자 보호 기준을 마련','독립 검토를 맡겨 확인된 사실과 후속 조치를 공개','문제가 제기된 사업의 환경·사회 비용까지 별도 검증']],
 [/안보|외교|협상|무역|국제|국방/,['협상 상대의 요구와 국내에 미칠 영향','가격이나 고용 충격을 받을 업종을 먼저 파악해 지원','유관 기관과 협상 기준을 정하고 합의 내용을 공개','장기 협정에 자원·환경 비용과 이행 점검 기준을 포함']],
 [/축제|문화|체육|행사|관광/,['예상 참가자와 행사 운영비','참가비 부담이 큰 주민과 이동이 어려운 사람의 접근을 지원','주민과 상인에게 운영안과 정산 기준을 공개하고 참가자를 모집','다회용 물품과 대중교통 이용을 중심으로 행사 동선을 설계']]
];
export function getEventChoicesV33(game, ev){
 const base=ev?.choices||[];
 if(!game || !base.length || ev.id.startsWith('career_story_') || ['family','gap','campaign'].includes(ev.stage) || /^(family_|fam_|gap_)/.test(ev.id) || game.phase==='campaign') return base;
 const ids=(game.player?.ideologies?.length?game.player.ideologies:[game.player?.ideology]).map(normalizeIdeology).filter(Boolean);
 if(!ids.length)return base;
 const subject=`${ev.title} ${ev.body}`;
 const specific=EVENT_APPROACHES.find(([pattern])=>pattern.test(ev.title))||EVENT_APPROACHES.find(([pattern])=>pattern.test(subject));
 if(!specific)return base;
 const [evidence,care,publicProcess,environment]=specific[1];
 const primary=ids[0];
 const month=game.date?.month||3;
 const seasonal=/수해|홍수|호우|폭우|침수|배수|가뭄|교통|버스|농로|축제|행사/.test(ev.title)
  ? month>=6&&month<=8?'장마철 안전 점검을 포함한다':month===12||month<=2?'한파와 결빙 위험도 확인한다':''
  : '';
 let text,delta,cost;
 if(primary==='생태주의'){
  text=environment;delta={development:2,admin:2};cost=25;
 }else if(/진보|사회|공산|노동|포퓰/.test(primary)){
  text=care;delta={morality:2,credibility:2};cost=30;
 }else if(/민주|공화|자유주의|무정부/.test(primary)){
  text=publicProcess;delta={credibility:3,network:1};cost=15;
 }else if(/민족|국가|권위|군사|전체|파시|신정/.test(primary)){
  text=evidence+'을(를) 조사해 유관 기관과 지역 단체의 역할을 먼저 배정';delta={organization:3,leadership:2};cost=20;
 }else if(/자본|자유경제/.test(primary)){
  text=evidence+'을(를) 공개하고 민간이 제안한 시범안의 비용과 성과를 비교';delta={admin:2,network:2};cost=20;
 }else{
  text=evidence+'을(를) 먼저 확인해 기존 예산으로 가능한 조치부터 시험';delta={admin:2,crisis:2};cost=15;
 }
 text=text.replace(/을\(를\)/g,(_,offset)=>((text.charCodeAt(offset-1)-44032)%28?'을':'를'));
 return [...base,{text:text+'한다.'+(seasonal?' '+seasonal+'.':''),delta,cost,contextual:true}];
}
const V34_F = [
  { name: "서지우", age: 29, role: "도서관 사서", vibe: "차분하고 책 이야기를 좋아하는 성격" },
  { name: "한도연", age: 28, role: "카페 운영자", vibe: "밝고 눈치가 빠른 현실적인 성격" },
  { name: "윤채원", age: 31, role: "보건소 영양사", vibe: "따뜻하고 남을 잘 챙기는 성격" },
  { name: "오하윤", age: 27, role: "청년 디자이너", vibe: "솔직하고 추진력이 있는 성격" },
  { name: "강나래", age: 30, role: "중학교 교사", vibe: "호기심이 많고 대화가 잘 통하는 성격" }
];
const V34_M = [
  { name: "박민재", age: 30, role: "건축설계사", vibe: "듬직하고 약속을 잘 지키는 성격" },
  { name: "정도현", age: 29, role: "청년 농부", vibe: "성실하고 뚝심 있는 성격" },
  { name: "이준서", age: 32, role: "지역 기자", vibe: "관찰력이 좋고 유머 감각이 있는 성격" },
  { name: "최시우", age: 28, role: "물리치료사", vibe: "다정하고 말을 잘 들어주는 성격" },
  { name: "김태건", age: 31, role: "출판 기획자", vibe: "차분하고 생각이 깊은 성격" }
];

const RELATION_EVENTS = ['family_meet','family_second_date','family_relationship_talk','family_marriage','family_partner_breakup'];
function relationshipEvent(g){
 if(!RELATION_EVENTS.includes(g.event))return null;
 const relationship=g.family?.relationship;
 const partner=g.romancePartner;
 if(g.event==='family_meet' && !partner && !g.family?.partner && (!relationship||relationship==='미혼')){
  const pool=g.player?.gender==='여성'?V34_M:V34_F;
  const order=g.romanceOrder||pool.map((_,index)=>index);
  const candidate=pool[order[(g._v35Idx||0)%pool.length]];
  const person={...candidate,gender:g.player?.gender==='여성'?'남':'여',metAtAge:ageOf(g),age:Math.max(22,ageOf(g)+candidate.age-30)};
  return {id:g.event,title:'새로운 인연',person,body:`지역 행사 정리를 돕던 중 ${person.role} ${person.name}(${person.age}세)님과 이야기를 나눴습니다. ${person.vibe}이 인상적이었습니다. 다음 주에 다시 만나자는 제안을 받았습니다.`,choices:[
   {text:'연락처를 나누고 한 번 더 만나기로 한다.',next:'family_second_date',wait:14},
   {text:'좋은 대화였다고 인사하고 돌아간다.',end:true,wait:98}
  ]};
 }
 if(relationship==='기혼')return null;
 const person=partner||g.family?.partnerDetail||(g.family?.partner?{name:g.family.partner,age:Math.max(22,ageOf(g)-2),metAtAge:ageOf(g),gender:g.player?.gender==='여성'?'남':'여'}:null);
 if(!person?.name)return null;
 const name=person.name;
 const later={text:'관계를 여기서 정리한다.',end:true,wait:98};
 const steps={
  family_partner_breakup:{title:'상대가 전한 이별',body:`${name}님은 서로의 일정과 앞으로의 계획을 맞춰 보려 했지만, 관계를 계속 이어가기 어렵다는 결론에 이르렀다고 말합니다.`,choices:[
   {text:'이유를 차분히 듣고 상대의 결정을 존중한다.',end:true,wait:98,delta:{stress:4}},
   {text:'마음이 복잡하다고 솔직하게 말하고 서로 거리를 두기로 한다.',end:true,wait:98,delta:{stress:8}}
  ]},
  family_second_date:{title:'두 번째 만남',body:`${name}님과 조용한 카페에서 일과 일상 이야기를 나눴습니다. 바쁜 일정 속에서도 서로 연락할 시간을 낼 수 있을지 이야기합니다.`,choices:[{text:'함께 시간을 보내며 진지하게 알아가기로 한다.',next:'family_relationship_talk',wait:28},later]},
  family_relationship_talk:{title:'서로에게 기대하는 것',body:`${name}님은 선거 일정이 바빠도 약속이 바뀌면 미리 알려 달라고 합니다. 서로의 일과 시간을 어떻게 존중할지 이야기합니다.`,choices:[{text:'연인으로 만나며 함께 지킬 약속을 정한다.',next:'family_marriage',wait:84,dating:true},{text:'부담 없이 몇 번 더 만나고 다시 이야기한다.',next:'family_relationship_talk',wait:28},later]},
  family_marriage:{title:'결혼을 이야기할 시간',body:`${name}님과 앞으로 어디에서 살고 바쁜 시기에 집안일을 어떻게 나눌지 이야기했습니다. 결혼을 준비할지 함께 결정할 차례입니다.`,choices:[{text:'결혼하기로 하고 생활 계획과 일정을 함께 정한다.',marry:true},{text:'결혼은 미루고 지금처럼 연애를 이어간다.',next:'family_marriage',wait:84,dating:true},later]}
 };
 return steps[g.event]?{id:g.event,person,...steps[g.event]}:null;
}

const getNonRelationshipEvent=getCurrentEvent;
getCurrentEvent=function(g){
 return RELATION_EVENTS.includes(g?.event)?relationshipEvent(g):getNonRelationshipEvent(g);
};
const resolveNonRelationshipEvent=resolveEvent;
resolveEvent=function(g,index){
 if(!RELATION_EVENTS.includes(g?.event))return resolveNonRelationshipEvent(g,index);
 const event=relationshipEvent(g);
 const choice=event?.choices[index];
 if(!choice||g.ended)return g;
 const relationship=choice.marry?'기혼':choice.end?'미혼':choice.dating?'연애':g.family?.relationship==='연애'?'연애':'만남 중';
 const person=choice.end?null:event.person;
 const family={...v07Normalize(g).family,relationship,partner:person?.name||null,partnerDetail:person};
 const next={...g,event:null,notice:null,family,romancePartner:person,stats:applyDelta(g.stats,choice.delta||{}),
  _v35Idx:(g._v35Idx||0)+Number(!!choice.end),
  romanceNext:choice.next||null,romanceDue:choice.wait?(g.elapsedDays||0)+choice.wait:null,
  _v35PendingRomanceEvent:null,_v35RomanceDueWeek:null};
 next.history=historyAdd(next,`[인연] ${event.person.name} · ${event.id==='family_partner_breakup'?'상대가 이별을 먼저 결정했습니다. ':''}${choice.text}`);
 return next;
};
const tickWithoutRelationship=tickDay;
tickDay=function(g){
 if(!g||g.ended)return tickWithoutRelationship(g);
 // Older saves can open a duplicate introduction while an existing relationship is active.
 if(RELATION_EVENTS.includes(g.event)&&!relationshipEvent(g)){
  return {...g,event:null};
 }
 const next=tickWithoutRelationship(g);
 if(!next||next===g||next.ended||next.phase==='campaign'||next.outcome||next.result)return next;
 const relationship=next.family?.relationship||'미혼';
 if(relationship==='기혼')return next;
 const attached=Boolean(next.romancePartner||next.family?.partnerDetail||next.family?.partner);
 const step=next.romanceNext||(attached?(relationship==='연애'?'family_marriage':'family_second_date'):'family_meet');
 const due=next.romanceDue??(next._v35RomanceDueWeek?next._v35RomanceDueWeek*7:21);
 if((next.elapsedDays||0)<due || (next.event&&next.event!=='family_parent'&&!next.event.startsWith('gap_')))return next;
 return {...next,event:step==='family_marriage'&&relationship==='연애'&&Math.random()<0.22?'family_partner_breakup':step};
};

// --- [PARTY_DIVERSITY_V36] ?? ??? ? ???? ?? ?? ?? ---
const V36_EXTRA_PARTIES = [
  { id: "party_pragmatic_union", name: "실용민생연합", stance: "실용주의", ideals: ["실용주의"], tier: "major", bonus: { trust: 4, admin: 3, 정치자금: 300 }, desc: "이념 논쟁보다 경제와 생활 문제 해결을 우선하는 정당" },
  { id: "party_social_solidarity", name: "사회연대당", stance: "사회민주주의", ideals: ["사회민주주의"], tier: "major", bonus: { trust: 5, morality: 3, 정치자금: 300 }, desc: "복지 안전망과 노동 가치를 중시하는 정당" },
  { id: "party_liberal_forward", name: "자유혁신연합", stance: "자유주의", ideals: ["자유주의"], tier: "major", bonus: { recognition: 4, network: 3, 정치자금: 250 }, desc: "규제 혁파와 개인의 창의력을 내세우는 정당" },
  { id: "party_national_renaissance", name: "국민부흥당", stance: "국가주의", ideals: ["국가주의"], tier: "major", bonus: { organization: 6, leadership: 3, 정치자금: 300 }, desc: "국가 역량 결집과 산업 안보를 강조하는 정당" },
  { id: "party_green_future", name: "녹색미래당", stance: "생태주의", ideals: ["생태주의"], tier: "mid", bonus: { trust: 4, development: 4, 정치자금: 200 }, desc: "기후 대응과 지속 가능한 지역 생태계를 추구하는 정당" },
  { id: "party_republic_order", name: "공화신뢰당", stance: "공화주의", ideals: ["공화주의"], tier: "major", bonus: { credibility: 4, admin: 3, 정치자금: 250 }, desc: "법치와 공공성, 책임 정치를 강조하는 정당" },
  { id: "party_grassroots_voice", name: "풀뿌리자치당", stance: "민주주의", ideals: ["민주주의"], tier: "mid", bonus: { trust: 5, organization: 3, 정치자금: 200 }, desc: "지역 분권과 시민 참여 정치를 내세우는 정당" }
];
if (typeof partiesV10 !== "undefined" && Array.isArray(partiesV10)) {
  for (const ep of V36_EXTRA_PARTIES) {
    if (!partiesV10.some((p) => p && (p.id === ep.id || p.name === ep.name))) {
      partiesV10.push(ep);
    }
  }
}
if (typeof canFoundMajorPartyV14 === "function") {
  const _v36OrigCanMajor = canFoundMajorPartyV14;
  canFoundMajorPartyV14 = function v36WideMajorParty(g, ...args) {
    const res = _v36OrigCanMajor(g, ...args);
    if (res === true || (res && res.ok)) return res;
    const hasStats = (g?.stats?.credibility || 0) >= 45 || (g?.support || 0) >= 35;
    if (hasStats) return typeof res === "object" ? { ...res, ok: true, reason: "" } : true;
    return res;
  };
}

// Catalog metadata and the persisted record use the same resolver and original choice index.
const baseDecisionChoices = getEventChoicesV33;
getEventChoicesV33 = function(game,event){
 return baseDecisionChoices(game,event).map((choice,index)=>{
  const category=event.stage==='family'||/^(family_|fam_)/.test(event.id)?'family':'event';
  const id=event.id+':'+(choice.contextual?'contextual:'+normalizeIdeology(game.player?.ideologies?.[0]||game.player?.ideology||''):'choice:'+(index+1));
  return {...choice,decision:{id,category,label:choice.text,eventId:event.id,context:event.title,
   tags:classifyDecision(choice.text,category,event.title)}};
 });
};

const resolveTaggedEvent = resolveEvent;
resolveEvent = function(game,index){
 const event=getCurrentEvent(game);
 const choice=event&&getEventChoicesV33(game,event)[index];
 const next=resolveTaggedEvent(game,index);
 return choice && next?.event!==game.event ? storeDecision(game,next,{...choice.decision,...(event.person?.name?{partnerName:event.person.name}:{})}) : next;
};

const startTaggedCareer = createGame;
createGame = function(player){
 const game={...startTaggedCareer(player),careerId:Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,'0')).join('')};
 const pool=player.gender==='여성'?V34_M:V34_F;
 const romanceOrder=pool.map((_,index)=>index);
 for(let i=romanceOrder.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [romanceOrder[i],romanceOrder[j]]=[romanceOrder[j],romanceOrder[i]];
 }
 return appearanceDecisions(player).reduce((state,decision)=>storeDecision(state,{...state},decision),{...game,romanceOrder});
};

// A successful mutation writes a history entry even when the display log is full.
function tagSuccessfulAction(action,describe,applied=(before,after)=>after.history!==before.history){
 return function(game,...args){
  const next=action(game,...args);
  if(!next||next===game||!applied(game,next))return next;
  return storeDecision(game,next,describe(game,...args));
 };
}
function decision(category,group,id,label=id,context=''){
 return {category,id:group+':'+id,label,context,tags:classifyDecision(label,category,context)};
}
const findAction = (items,id)=>items.find(item=>item.id===id);
doActivity=tagSuccessfulAction(doActivity,(_,a)=>decision('activity','activity',a.id||a.name,a.name,a.description));
familyActivityV14=tagSuccessfulAction(familyActivityV14,(_,a)=>decision('family','family',a.id||a.name,a.name,a.description));
v07MediaAction=tagSuccessfulAction(v07MediaAction,(_,a)=>decision('activity','media',a.id,a.name,a.description));
useTalentActionV11=tagSuccessfulAction(useTalentActionV11,(_,id)=>{
 const item=findAction(talentActionsV11,id);
 return decision('activity','strategy',id,item?.name,item?.detail);
});
buyItem=tagSuccessfulAction(buyItem,(_,item)=>decision('purchase','item',item.id||item.name,item.name,item.description));
buyDecoration=tagSuccessfulAction(buyDecoration,(_,id)=>{
 const item=findAction(decorationItems,id);
 const entry=decision('appearance','decoration',id,item?.name);
 return {...entry,tags:[{id:'decoration_'+id,label:(item?.name||id)+' 공간 연출'}]};
},(before,after)=>before.decoration!==after.decoration || before.history!==after.history);
v07Invest=tagSuccessfulAction(v07Invest,(_,id,amount)=>({...decision('asset','invest',id,findAction(investOptions,id)?.name),amount}));
v07Withdraw=tagSuccessfulAction(v07Withdraw,(_,id)=>decision('asset','withdraw',id,'투자 회수 · '+(findAction(investOptions,id)?.name||id)));
transferPersonalFundsV13=tagSuccessfulAction(transferPersonalFundsV13,(_,amount)=>({...decision('asset','transfer','personal_to_campaign','개인 재산을 정치자금으로 이체'),amount}));
financeActionV15=tagSuccessfulAction(financeActionV15,(_,id)=>decision('asset','finance',id,findAction(FINANCE_ACTIONS_V15,id)?.name));
illicitV10=tagSuccessfulAction(illicitV10,(_,kind)=>decision('activity','illicit',kind));
joinPartyV10=tagSuccessfulAction(joinPartyV10,(_,id)=>decision('political','party_join',id,'정당과 연대 · '+partyDisplayName(id)));
decidePartyOffer=tagSuccessfulAction(decidePartyOffer,(_,join)=>decision('political','party_offer',join?'join':'decline',join?'정당 제안 수락':'무소속 유지'),(before,after)=>before.event==='party_offer'&&after.event!==before.event);
decideElectionOffer=tagSuccessfulAction(decideElectionOffer,(game,run)=>decision('political','election_offer',nextElectionTargetV30(game).targetPhase+(run?':run':':defer'),run?'선거 출마 결정':'이번 선거 출마를 미룸'),(before,after)=>before.event==='election_offer'&&(after.phase==='campaign'||before.nextElectionDateV17!==after.nextElectionDateV17));
skipFourYearsV18=tagSuccessfulAction(skipFourYearsV18,()=>decision('political','calendar','skip_term','준비를 마치고 다음 선거까지 이동'));
recruitCandidateV14=tagSuccessfulAction(recruitCandidateV14,(_,person,role)=>decision('staff','recruit',role,'인재 영입 · '+person.name),(before,after)=>before.recruitFeedbackV14!==after.recruitFeedbackV14 || after.history!==before.history);
moveStaffV10=tagSuccessfulAction(moveStaffV10,(_,id,role)=>decision('staff','assign',role,role==='해임'?'인재 해임':'인재를 '+role+'에 배치'));
giveTalentGiftV11=tagSuccessfulAction(giveTalentGiftV11,()=>decision('staff','gift','staff','인재에게 감사 선물'));
refreshCandidateV14=tagSuccessfulAction(refreshCandidateV14,(_,slot)=>decision('staff','candidate_search',String(slot),'새 인재 후보 탐색'),(before,after)=>before.recruitCandidateOverrides!==after.recruitCandidateOverrides);

export function eventChoiceCatalog(game){
 const romance=RELATION_EVENTS.map(id=>{
  const person={name:'검수용 인연',age:30};
  return relationshipEvent({...game,event:id,romancePartner:id==='family_meet'?null:person,
   family:{relationship:id==='family_marriage'?'연애':'미혼'}});
 });
 const events=[...EVENTS,...GAP_EVENTS_V15,...STAGE_EVENTS_V30,
  ...v07FamilyEvents.filter(ev=>!RELATION_EVENTS.includes(ev.id)),...romance,MAJOR_DISASTER_V22,
  ...Object.keys(narrativeEvents).concat('career_story_inquiry').map(id=>getCurrentEvent({...game,event:id}))];
 return events.map(event=>({id:event.id,title:event.title,body:event.body,person:event.person,stage:event.stage||
  (event.id.startsWith('family_')?'family':event.id.startsWith('gap_')?'gap':event.id==='major_disaster'?'office':'village'),
  choices:getEventChoicesV33(game,event)}));
}

const tickCareer = tickDay;
tickDay = function(g){
 if(g?.phase==='president' && !g.ended && !g.event && !g.outcome && !g.result && !g.recruitFeedbackV14){
  const end=presidentialEndDate(g);
  if(ordinalV12(datePlus(g.date,1))>=ordinalV12(end))return advancePresidentialEnding(g,false);
 }
 return tickCareer(g);
};

export const partyDisplayName=id=>partiesV10.find(p=>p.id===id)?.name||id||'무소속';

// NPC presidential elections and regional project grants.
const GOVERNMENTS_V1 = [
 { party:'지역균형당', president:'한서윤', policy:'광역 교통망', focus:'transport' },
 { party:'국민안전연합', president:'윤태경', policy:'재난 예방·생활 기반', focus:'safety' },
 { party:'미래생활당', president:'서민재', policy:'주거·지역 복지', focus:'housing' },
];
const GRANT_PROJECTS_V1 = new Map([
 ['광역 교통망 확충 사업','transport'],
 ['수도권 광역급행교통 개선','transport'],
 ['지역 개발 사업','safety'],
 ['도내 균형발전 특별회계 집행','housing'],
 ['청년·신혼 주거안정 공급','housing'],
]);
const NPC_ELECTION_START_V1 = 2030;

function nationalElectionCycleV1(date) {
 const year = date.year - (date.month < 3 ? 1 : 0);
 return Math.max(0, Math.floor((year - NPC_ELECTION_START_V1) / 4));
}

function governmentForCycleV1(cycle) {
 // Every cycle has a fixed outcome so reloading or taking a different route through time cannot reroll it.
 return GOVERNMENTS_V1[cycle % GOVERNMENTS_V1.length];
}

export function nationalGovernmentV1(game) {
 if (game.phase === 'president') return null;
 const cycle = nationalElectionCycleV1(game.date);
 const government = governmentForCycleV1(cycle);
 const nextElection={year:NPC_ELECTION_START_V1 + (cycle + 1) * 4, month:3, day:1};
 return {...government,nextElection,remaining:remainingElectionTime(game.date,nextElection)};
}

function politicalCostMultiplier(game){
 if(game.phase!=='campaign')return V29_TIER_MULT(game);
 const target=game.campaignTargetPhaseV30||nextElectionTargetV30(game).targetPhase;
 return {mayor:1,governor:1.15,seoul:1.30,president:1.50}[target]||1;
}

export function projectGrantV1(game,activity){
 const multiplier=activity.personalCost?1:politicalCostMultiplier(game);
 const standardCost=Math.round((activity.cost||0)*multiplier);
 const government=['mayor','governor','seoul'].includes(game.phase)&&!activity.personalCost?
  nationalGovernmentV1(game):null;
 const focus=GRANT_PROJECTS_V1.get(activity.name);
 if(!standardCost||!focus||government?.focus!==focus)return {cost:standardCost,discount:0};
 const discount=Math.floor(standardCost/4);
 return {cost:standardCost-discount,discount,government};
}

function recordNationalElectionsV1(before, after) {
 if (!before || !after || before === after || before.phase === 'president') return after;
 const first = Math.max(nationalElectionCycleV1(before.date), after.npcElectionCycleV1 ?? 0) + 1;
 const last = nationalElectionCycleV1(after.date);
 if (first > last) return after;
 let next = {...after};
 for (let cycle = first; cycle <= last; cycle++) {
  const {party, president, policy} = governmentForCycleV1(cycle);
  const date = {year:NPC_ELECTION_START_V1 + cycle * 4, month:3, day:1};
  next.history = historyAdd({...next,date}, '[정권 교체] 가상 대선에서 '+party+' '+president+' 후보가 당선됐습니다. 지역 지원 우선 분야: '+policy+'.');
  next.npcElectionCycleV1 = cycle;
 }
 return next;
}

const tickBeforeGovernmentV1 = tickDay;
tickDay = function(game) {
 return recordNationalElectionsV1(game, tickBeforeGovernmentV1(game));
};

const skipBeforeGovernmentV1 = skipFourYearsV18;
skipFourYearsV18 = function(game) {
 return recordNationalElectionsV1(game, skipBeforeGovernmentV1(game));
};

const activityBeforeGovernmentV1 = doActivity;
doActivity = function(game, activity) {
 const quote = projectGrantV1(game, activity);
 const next = activityBeforeGovernmentV1(game, {...activity,cost:quote.cost});
 if (!quote.discount||!next||next===game||next.stats===game.stats)return next;
 const message = quote.government.party+' 정부 지원 · '+activity.name+' · 정치자금 '+formatMoney(quote.discount)+' 절감';
 return {...next, history:historyAdd(next, '[지역 지원] '+message), notice:[next.notice,message].filter(Boolean).join(' · ')};
};

// Long-running political commitments, campaign milestones and the presidential agenda.
export const presidentialAgendas = [
 {id:'economy',name:'민생경제와 일자리',activities:[0,1],crises:['pres_trade_shock','pres_fiscal_rule_debt_limit']},
 {id:'welfare',name:'복지와 사회개혁',activities:[1,3],crises:['pres_demographic_pension_reform','pres_national_unity_ethics']},
 {id:'security',name:'안보와 재난 대응',activities:[2,4],crises:['pres_border_security_crisis','pres_national_disaster_command']},
];
export const recoveryPlans = [
 {id:'public',name:'지역 신뢰 회복',activity:'주민 생활 민원 해결',benefit:'현장 여론 +2%p'},
 {id:'staff',name:'인재와 조직 재정비',activity:'지역 봉사단 정기 활동',benefit:'현장 투표 동원 +2%p'},
 {id:'policy',name:'정책과 공약 재검토',activity:'정책 연구 모임 운영',benefit:'토론 준비 +2점'},
];

function completedAgendaProjects(game, definition, projects=[]){
 const recorded = new Set(projects);
 for(const record of game.decisionHistory||[]){
  if(record.phase==='president'&&record.id?.startsWith('activity:'))recorded.add(record.label);
 }
 return definition.activities.map(index=>STAGE_ACTIVITIES_V30.president[index].name).filter(name=>
  recorded.has(name)||Boolean(game.localActionMonthsV15?.[name])||
  (game.history||[]).some(entry=>entry.text?.startsWith(`[활동] ${name}:`))
 );
}

export function isAgendaCrisisResponse(game,eventId,choice){
 const agenda=game.presidentialAgenda;
 const definition=presidentialAgendas.find(item=>item.id===agenda?.id);
 if(game.phase!=='president'||!definition?.crises.includes(eventId)||agenda.crises?.includes(eventId))return false;
 const effects=['crisis','credibility','trust','development','admin'].map(key=>choice.delta?.[key]||0);
 return effects.some(value=>value>0)&&effects.every(value=>value>=0);
}

export function choosePresidentialAgenda(g,id){
 if(g.phase!=='president'||!v07Ready(g)||g.recruitFeedbackV14||g.presidentialAgenda||!presidentialAgendas.some(item=>item.id===id))return g;
 const agenda=presidentialAgendas.find(item=>item.id===id);
 return {...g,presidentialAgenda:{id,projects:completedAgendaProjects(g,agenda),crises:[],passed:false},history:historyAdd(g,'[국정 과제] '+agenda.name,true)};
}
export function chooseRecoveryPlan(g,id){
 if(g.phase!=='gap'||!v07Ready(g)||g.recruitFeedbackV14||g.recoveryPlan?.done||!recoveryPlans.some(item=>item.id===id))return g;
 return {...g,recoveryPlan:{id,done:false}};
}

function ideologyAxesForPolicy(id){
 return V29_IDEOLOGY_AXES[id]||
  (/사회|공산|복지/.test(id)?['진보','복지']:
   /자유|민주|자본/.test(id)?['자유','개발','실리']:
   /권위|군사|전체|국가/.test(id)?['권위','보수']:[]);
}

export function politicalClimate(g,subject=''){
 const ids=(g.player?.ideologies?.length?g.player.ideologies:[g.player?.ideology]).map(normalizeIdeology).filter(Boolean);
 const tags=v29ChoiceTags({text:subject});
 const party=partiesV10.find(item=>item.id===g.party);
 const overlap=ids.filter(id=>party?.ideals.includes(id)).length;
 const dynamics=getTalentDynamicsV24(g);
 const active=id=>dynamics.factions.some(f=>f.id===id&&f.active);
 const match=ids.map(id=>ideologyAxesForPolicy(id).some(axis=>tags.includes(axis)));
 const baseReaction=match[0]?2:match.slice(1).some(Boolean)?1:tags.length&&ids.length?-1:0;
 const partySupport=!party?0:overlap?2:-1;
 const team=(active('reform')?2:0)+(active('local')?1:0)+
  (dynamics.pairs.some(pair=>['loyal_genius','genius_pair'].includes(pair.effect))?1:0);
 const oversight=(active('strategy')?1:0)+(hasTalentV11(g,'law')?1:0);
 return {baseReaction,partySupport,team,oversight,local:active('local'),primary:ids[0]||'미정'};
}

function campaignMomentum(g){
 const story=g.campaignStory||{};
 const climate=politicalClimate(g);
 const organization=climate.local?1:0;
 const nomination=story.nomination ?? climate.partySupport;
 const recovery=g.recoveryPlan?.done&&['public','staff'].includes(g.recoveryPlan.id)?2:0;
 return clamp((story.debate||0)+(story.pledge||0)+(story.press||0)+organization+recovery+nomination,-12,12);
}
export const electionDramaStatus=g=>({momentum:campaignMomentum(g),...g.campaignStory});

const narrativeEvents={
 career_story_flood_review:{
  stage:'village',title:'수해 복구비 공개 약속 점검',
  body:'피해 조사 때 언급한 지원 내용과 집행 내역을 주민들이 다시 묻습니다. 이번 대응은 향후 선거에서도 검증받습니다.',
  choices:[
   {text:'집행 내역과 지연 사유를 공개하고 주민 질문을 받는다.',delta:{credibility:5,admin:2},record:'published'},
   {text:'지원 대상부터 다시 확인하고 공개 일정을 잡는다.',delta:{admin:3},record:'pending'},
   {text:'다음 회의까지 답변을 미룬다.',delta:{credibility:-4},record:'deferred'},
  ]},
 career_story_campaign_press:{
  stage:'campaign',title:'막판 의혹 보도와 상대 캠프의 공세',
  body:'투표를 앞두고 기자들이 과거 기록과 캠프가 제기한 의혹의 근거를 확인하고 있습니다.',
  choices:[
   {text:'확인된 자료를 공개하고 잘못된 부분을 정정한다.',delta:{credibility:3},record:'verified'},
   {text:'독립 검증을 요청하고 결과에 따르겠다고 밝힌다.',delta:{morality:2},record:'review'},
   {text:'근거가 부족한 상태에서 의혹을 다시 제기한다.',delta:{credibility:-3},record:'attack'},
  ]},
 career_story_hearing:{
  stage:'president',title:'청문회에서 되살아난 과거 기록',
  body:'국회가 재임 전의 약속 이행과 사업 집행 기록을 요구합니다. 답변은 국정 운영에 대한 신뢰에 영향을 줍니다.',
  choices:[
   {text:'집행 자료를 공개하고 독립적인 검토를 수용한다.',delta:{credibility:4,morality:3},record:'verified'},
   {text:'확인된 사실과 미이행 사유를 설명하고 시정 일정을 공개한다.',delta:{admin:3,credibility:2},record:'review'},
   {text:'자료 제출을 미루고 공식 답변을 보류한다.',delta:{credibility:-6,stress:4},record:'deferred'},
  ]}
};

function campaignEvidence(g){
 const controversies=(g.decisionHistory||[]).filter(record=>/^(illicit:|strategy:shadow_|media:lobby)/.test(record.id||''));
 const promise=g.politicalStory?.floodStatus||((g.flags||[]).includes('flood_help')?'pending':null);
 const debt=g.politicalStory?.rival;
 const business=g.politicalStory?.businessReview;
 const details=[];
 if(promise)details.push(promise==='published'?'수해 복구비 공개 기록이 남아 있습니다.':'수해 복구 당시 약속의 이행 여부가 쟁점입니다.');
 if(debt)details.push(debt+' 측이 과거 공개 공방을 다시 거론합니다.');
 if(business)details.push(business==='fast'?'초기 기업 유치 당시 실사 생략이 쟁점입니다.':'초기 기업 유치 사업에 적격성 검토 기록이 남아 있습니다.');
 if(controversies.length||(g.risk||0)>=40)details.push('과거 거래·로비 기록에 대한 해명이 요구됩니다.');
 const previousSpeech=g.victorySpeeches?.at(-1);
 if(g.phase==='campaign'&&previousSpeech){
  const progress=pledgeAssessment(g,previousSpeech);
  if(progress)details.push(`지난 당선 때 내건 ‘${previousSpeech.pledgeName}’ 약속도 검증 대상입니다. 이전 임기 기록상 ${progress.status}입니다.`);
 }
 const exposure=controversies.length>0||(g.risk||0)>=40;
 return {details,promise,debt,business,exposure};
}

const currentCareerEvent=getCurrentEvent;
getCurrentEvent=function(g){
 if(g?.event==='career_story_victory_pledge'){
  const speech=activeVictorySpeech(g);
  if(speech)return victoryPledgeEvent(g,speech);
 }
 const evidenceId=['career_story_inquiry','career_story_campaign_press','career_story_hearing','camp_pledge_factcheck_clash'].includes(g?.event);
 const custom=g?.event==='career_story_inquiry'
  ? {...narrativeEvents.career_story_hearing,stage:g.phase,title:'과거 거래 기록에 대한 조사',
    body:'감사기관이 과거 사업 집행과 로비 이력을 확인하고 있습니다.'}
  : narrativeEvents[g?.event];
 const event=custom?{...custom,id:g.event}:currentCareerEvent(g);
 if(!event||!evidenceId)return event;
 const {details}=campaignEvidence(g);
 return details.length?{...event,body:[event.body,...details].join(' ')}:event;
};

const previousCareerResolve=resolveEvent;
resolveEvent=function(g,index){
 const event=getCurrentEvent(g);
 const choice=event&&getEventChoicesV33(g,event)[index];
 const next=previousCareerResolve(g,index);
 if(!choice||!next||next.event===g.event)return next;
 const story={...g.politicalStory};
 const campaign={...g.campaignStory};
 let agenda=g.presidentialAgenda;
 let message='';
 const score=delta=>{next.stats=applyDelta(next.stats,delta);};

 if(g.phase==='village'&&event.id==='flood'&&!story.floodStatus){
  story.floodStatus='pending';
  story.floodReviewAt=(g.elapsedDays||0)+28;
  message='수해 복구 집행 내역을 다음 주민 회의에서 확인합니다.';
 }
 if(g.phase==='village'&&event.id==='rumor'&&index===1&&!story.rival){
  story.rival=g.opponent?.name||'강태산';
  message='라이벌과의 공개 토론 제안이 기록에 남았습니다.';
 }
 if(g.phase==='village'&&event.id==='company'&&index<=2&&!story.businessReview){
  story.businessReview=index===0?'fast':'screened';
  message=index===0?'신속 유치 결정이 후속 사업 검증 기록에 남습니다.':'기업 적격성 검토 계획을 기록했습니다.';
 }
 if(event.id==='career_story_flood_review'){
  story.floodReviewed=true;
  story.floodStatus=choice.record;
  message='수해 복구비 '+(choice.record==='published'?'공개를 완료했습니다.':'공개 여부가 후속 검증에 남습니다.');
 }

 if(g.phase==='campaign'&&['camp_tv_debate_clash','camp_pledge_factcheck_clash','career_story_campaign_press'].includes(event.id)){
  const evidence=campaignEvidence(g);
  const climate=politicalClimate(g,choice.text);
  const prep=(g.recoveryPlan?.done&&g.recoveryPlan.id==='policy'?2:0)+(campaign.preparation||0);
  if(event.id==='camp_tv_debate_clash'){
   if(!campaign.debateDone){
    campaign.debateDone=true;
    campaign.debate=index===4?-4:clamp(1+Math.floor(prep/2)+climate.baseReaction+(g.stats.intelligence>=65?1:0),-3,5);
    message='TV토론 · 준비도와 답변이 최종 득표에 반영됩니다.';
   }
  }else if(event.id==='camp_pledge_factcheck_clash'){
   if(!campaign.pledgeDone){
    campaign.pledgeDone=true;
    campaign.pledge=clamp((index===4?-3:1)+(evidence.promise==='published'?2:evidence.promise?-2:0)+Math.min(1,climate.team)-(evidence.debt&&index===4?1:0)-(evidence.business==='fast'?1:0),-5,4);
    message='공약 검증 · 과거 약속과 재원 답변을 검증했습니다.';
   }
  }else{
   campaign.pressDone=true;
   campaign.press=clamp(choice.record==='attack'?-4-(evidence.exposure?1:0):
    (evidence.exposure?-2:1)+climate.oversight+(hasTalentV11(g,'media')?1:0),-5,3);
   message=choice.record==='attack'?'근거가 부족한 공세가 역풍을 불렀습니다.':'언론이 검증 결과를 보도했습니다.';
  }
  if(message)next.campaignStory=campaign;
 }

 if(g.phase==='president'&&agenda){
  const definition=presidentialAgendas.find(item=>item.id===agenda.id);
  if(event.id==='pres_assembly_budget_gridlock'){
   const climate=politicalClimate(g,definition.name);
   const votes=(g.stats.network||0)/22+(g.stats.admin||0)/25+climate.team+climate.partySupport+(index===0?3:index===2?2:1);
   const passed=index!==4&&votes>=7;
   const firstPass=passed&&!agenda.passed;
   agenda={...agenda,passed:agenda.passed||passed,hearings:(agenda.hearings||0)+1};
   if(firstPass)score({trust:3,credibility:2});
   else if(!passed&&!agenda.passed)score({trust:-2});
   message=passed?'국회 협의 끝에 핵심 과제 법안이 통과됐습니다.':'핵심 과제 법안은 합의에 이르지 못했습니다.';
  }
  if(!next.outcome&&isAgendaCrisisResponse(g,event.id,choice)){
   agenda={...agenda,crises:[...(agenda.crises||[]),event.id]};
  }
  if(event.id==='career_story_hearing'){
   agenda={...agenda,integrity:choice.record};
   message=choice.record==='deferred'?'청문회 답변 보류가 재임 기록에 남았습니다.':'과거 약속과 사업 집행에 대한 청문회 답변이 기록됐습니다.';
  }
  next.presidentialAgenda=agenda;
 }
 if(event.id==='career_story_hearing')story.hearingDone=true;
 if(event.id==='career_story_inquiry'){
  story.inquiryDone=true;
  score({trust:choice.record==='deferred'?-4:1});
  message=choice.record==='deferred'?'감사 자료 제출 지연으로 의혹이 이어졌습니다.':'감사 자료를 제출했습니다. 조사 기록은 다음 선거에 남습니다.';
 }
 const speech=activeVictorySpeech(g);
 if(speech){
  const before=pledgeAssessment(g,speech);
  const after=pledgeAssessment(next,speech);
  if(event.id==='career_story_victory_pledge'||(before.status!=='이행'&&after.status==='이행')){
   const progress=`[당선 약속] ${speech.pledgeName} · ${after.status}`;
   next.history=historyAdd(next,progress,true);
  }
 }
 if(Object.keys(story).length)next.politicalStory=story;
 return message?{...next,history:historyAdd(next,'[정치 기록] '+message,true),notice:message}:next;
};

const careerTick=tickDay;
tickDay=function(g){
 if(!g)return g;
 if(!v07Ready(g)||g.recruitFeedbackV14)return careerTick(g);
 const story=g.politicalStory||{};
 const campaign=g.campaignStory||{};
 let event;
 if(g.phase==='village'&&story.floodStatus&&!story.floodReviewed&&(g.elapsedDays||0)>=story.floodReviewAt){
  event='career_story_flood_review';
 }
 if(g.phase==='campaign'){
  const days=electionRemainingV12(g);
  if(days>0){
   if(days<=3&&!campaign.pressDone)event='career_story_campaign_press';
   else if(days<=9&&!campaign.pledgeDone)event='camp_pledge_factcheck_clash';
   else if(days<=17&&!campaign.debateDone)event='camp_tv_debate_clash';
  }
 }
 if(['mayor','governor','seoul'].includes(g.phase)&&!story.inquiryDone&&(g.risk||0)>=40){
  event='career_story_inquiry';
 }
 if(g.phase==='president'&&g.presidentialAgenda){
  const agenda=g.presidentialAgenda;
  const days=ordinalV12(presidentialEndDate(g))-ordinalV12(g.date);
  const evidence=campaignEvidence(g);
  if(days<=1040&&days>1&&!story.hearingDone&&(evidence.exposure||evidence.promise||evidence.debt||evidence.business))event='career_story_hearing';
  else if(days>1&&days<=1250&&!agenda.passed&&(agenda.hearings||0)<(days<=620?2:1))event='pres_assembly_budget_gridlock';
  else if(days>1&&days<=900){
   const definition=presidentialAgendas.find(item=>item.id===agenda.id);
   const crisis=definition.crises.find((id,i)=>days<=900-i*450&&!(g.handled||[]).includes(id));
   if(crisis)event=crisis;
  }
 }
 if(!event&&shouldReviewVictoryPledge(g,activeVictorySpeech(g)))event='career_story_victory_pledge';
 return event?{...g,event}:careerTick(g);
};

export function policyReception(g,activity){
 const isPolicy=(STAGE_ACTIVITIES_V30[g.phase]||[]).some(item=>item.name===activity.name&&item.cost>0)||activity.name==='지역 개발 사업';
 if(!isPolicy)return null;
 const climate=politicalClimate(g,activity.name);
 const reaction=clamp(climate.baseReaction+Math.sign(climate.partySupport),-2,3);
 const capacity=(g.stats.admin||0)+climate.team*8+climate.partySupport*4;
 const friction=capacity<40&&reaction<0;
 return {reaction,friction,primary:climate.primary};
}

const careerActivity=doActivity;
doActivity=function(g,activity){
 const next=careerActivity(g,activity);
 if(!next||next.stats===g.stats||next.history===g.history)return next;
 const addLog=message=>{next.history=historyAdd(next,'[정치 기록] '+message);next.notice=message;};
 if(g.phase==='gap'&&g.recoveryPlan&&!g.recoveryPlan.done){
  const plan=recoveryPlans.find(item=>item.id===g.recoveryPlan.id);
  if(activity.name===plan?.activity){
   next.recoveryPlan={...g.recoveryPlan,done:true};
   addLog(plan.name+' 완료 · 다음 선거 '+plan.benefit);
  }
 }
 if(g.phase==='campaign'&&activity.name==='공개 정책 토론'){
  next.campaignStory={...g.campaignStory,preparation:Math.min(4,(g.campaignStory?.preparation||0)+2)};
 }
 const projects=STAGE_ACTIVITIES_V30[g.phase]||[];
 const projectIndex=projects.findIndex(item=>item.name===activity.name);
 const reception=policyReception(g,activity);
 if(reception){
  const {reaction,friction,primary}=reception;
  const reduced={};
  if(friction){
   for(const key of ['development','admin']){
    const gain=Math.min(activity.delta?.[key]||0,next.stats[key]-g.stats[key]);
    if(gain>0)reduced[key]=-Math.floor(gain/2);
   }
  }
  next.stats=applyDelta(next.stats,{...reduced,trust:reaction,credibility:friction?-2:0});
  addLog(friction?'정당·지역 조율 난항으로 사업 효과가 줄고, 비판 보도가 나왔습니다.':
   reaction>0?'정책이 '+primary+' 노선의 지지층에서 호응을 얻었습니다.':
   reaction<0?'정책 방향을 두고 지지층과 언론에서 이견이 나왔습니다.':'정책 집행 결과가 공개됐습니다.');
 }
 const agenda=g.presidentialAgenda;
 const definition=g.phase==='president'&&presidentialAgendas.find(item=>item.id===agenda?.id);
 if(definition&&definition.activities.includes(projectIndex)){
  next.presidentialAgenda={...agenda,projects:completedAgendaProjects(next,definition,agenda.projects)};
 }
 const speech=activeVictorySpeech(g);
 if(speech&&pledgeAssessment(g,speech).status!=='이행'&&pledgeAssessment(next,speech).status==='이행'){
  next.history=historyAdd(next,`[당선 약속] ${speech.pledgeName} · 이행`,true);
 }
 return next;
};

export function presidencyLegacy(g){
 const agenda=g.presidentialAgenda;
 const definition=presidentialAgendas.find(item=>item.id===agenda?.id);
 if(!definition)return null;
 const projectNames=completedAgendaProjects(g,definition,agenda.projects);
 const crisisIds=agenda.crises||[];
 return {
  name:definition.name,projects:projectNames.length,projectNames,crises:crisisIds.length,crisisIds,passed:agenda.passed,
  recognition:agenda.passed&&projectNames.length>=2&&crisisIds.length>=1&&agenda.integrity!=='deferred'&&(g.presidentialSkippedDays||0)<365
   ? '공약을 제도로 남긴 대통령' : null
 };
}

const careerElectionOffer=decideElectionOffer;
decideElectionOffer=function(g,run){
 const next=careerElectionOffer(g,run);
 if(g.phase==='campaign'||next.phase!=='campaign')return next;
 const nomination=politicalClimate(next).partySupport;
 const state={...next,campaignActivityNames:[],campaignStory:{nomination}};
 if(!next.party)return state;
 const text=nomination>0?'노선이 일치해 당의 공천과 선거 지원을 받았습니다.':'당 지도부와 노선 이견이 남아 선거 지원이 제한됐습니다.';
 return {...state,history:historyAdd(state,'[공천] '+text,true)};
};

function addFamilyVoice(game,context,activity){
 const elapsed=game.elapsedDays||0;
 const last=game.lastFamilyVoiceDay;
 const gap=context==='regular'?15+(game.familyVoiceCount||0)%7:context==='visit'?0:5;
 if(context==='regular'&&elapsed<(last??0)+gap)return game;
 if(context!=='regular'&&last!=null&&elapsed-last<gap)return game;
 const voice=familyVoice(game,{context,activity});
 if(!voice)return game;
 const history=historyAdd(game,`[가족 소식] ${voice.speaker} · ${voice.quote}`);
 history[0]={...history[0],voice:{kind:'family',...voice}};
 return {...game,history,hallVoices:{...game.hallVoices,family:history[0]},usedCareerVoiceQuotes:[...seenCareerVoiceQuotes(game),voice.quote],lastFamilyVoiceDay:elapsed,lastFamilyVoiceSpeaker:voice.speaker,familyVoiceCount:(game.familyVoiceCount||0)+1};
}

const resolveCareerVoiceEvent=resolveEvent;
resolveEvent=function(game,index){
 const event=getCurrentEvent(game);
 const choice=event&&getEventChoicesV33(game,event)[index];
 const next=resolveCareerVoiceEvent(game,index);
 if(!choice||!next||next.event===game.event)return next;
 if(event.stage==='family'||/^(family_|fam_)/.test(event.id)){
  // Give private family decisions a private response, without a public news entry.
  return addFamilyVoice(next,'event',event.title);
 }
 const lines=publicVoices(game,next,event,choice);
 const history=lines.map(line=>({
  date:dateLabel(next.date),
  text:`[여론 · ${line.tone}] ${event.title} · ${line.speaker} · ${line.quote}`,
  important:false,voice:{kind:'public',topic:event.title,...line}
 }));
 if(!lines.length)return next;
 const hallVoices={...next.hallVoices};
 for(const entry of history){
  if(entry.voice.tone==='감사')hallVoices.thanks=entry;
  if(entry.voice.tone==='비판')hallVoices.criticism=entry;
 }
 return {...next,hallVoices,usedCareerVoiceQuotes:[...seenCareerVoiceQuotes(game),...lines.map(line=>line.quote)],
  history:[...history,...(next.history||[])].slice(0,150)};
};

const tickCareerVoices=tickDay;
tickDay=function(game){
 const next=tickCareerVoices(game);
 if(!next||next.ended||next.elapsedDays===game?.elapsedDays)return next;
 return addFamilyVoice(next,'regular');
};

const electionCareerVoices=runElection;
runElection=function(game){
 const next=electionCareerVoices(game);
 if(!next?.result||next.result===game.result)return next;
 return addFamilyVoice(next,next.result.won?'win':'loss');
};

const familyActivityBeforeVoice=familyActivityV14;
familyActivityV14=function(game,activity){
 const next=familyActivityBeforeVoice(game,activity);
 if(next===game||next?.stats===game.stats||next?.history===game.history)return next;
 return addFamilyVoice(next,'visit',activity.name);
};

const lobbyOfficeStages=['이장','군수','도지사','서울시장','대통령'];
export const riskLobbyOptions=[
 {id:'media',name:'언론인 로비',family:'media',stage:0,grade:1,cost:350,rate:15},
 {id:'law',name:'법조계 로비',family:'law',stage:1,grade:2,cost:650,rate:22},
 {id:'police',name:'경찰계 로비',family:'intel',stage:2,grade:3,cost:1000,rate:29},
];
export function riskLobbyQuote(game,option){
 const currentRole=game.role?.replace(/^전직 /,'');
 const stage=game.phase==='gap'
  ? Math.max(0,['mayor','governor','seoul','president'].indexOf(game.retryTargetV36?.targetPhase))
  : ({village:0,mayor:1,governor:2,seoul:3,president:4}[game.phase]??Math.max(0,lobbyOfficeStages.indexOf(currentRole)));
 const grade=rosterTalentsV11(game).reduce((best,person)=>talentFamilyV11(person)===option.family?Math.max(best,talentGradeV11(person)):best,0);
 const rate=Math.min(60,option.rate+stage*4+Math.max(0,grade-option.grade)*5);
 const cost=option.cost*(stage+1);
 const risk=Math.max(0,game.risk||0);
 const reduced=risk?Math.min(risk,Math.max(1,Math.ceil(risk*rate/100))):0;
 const reason=stage<option.stage?lobbyOfficeStages[option.stage]+' 단계부터 이용 가능':
  grade<option.grade?talentNeedTextV11(option.family,option.grade):
  corruptionUsedV13(game,'로비')?'올해 로비 완료':
  !reduced?'낮출 누적 위험도 없음':
  game.stats.privateMoney<cost?'개인 재산 부족':
  !v07Ready(game)||game.recruitFeedbackV14?'진행 중인 사건을 먼저 확인하세요.':'';
 return {rate,cost,reduced,reason};
}
export function applyRiskLobby(game,id){
 const option=riskLobbyOptions.find(item=>item.id===id);
 if(!option)return game;
 const {cost,reduced,reason}=riskLobbyQuote(game,option);
 if(reason)return {...game,notice:reason};
 const risk=Math.max(0,(game.risk||0)-reduced);
 const message=option.name+' · 누적 위험도 '+corruptionRiskV15(game)+' → '+Math.round(risk)+' · 개인 재산 -'+formatMoney(cost);
 const next=recordCorruptionV13(game,{
  ...game,risk,stats:applyDelta(game.stats,{privateMoney:-cost}),history:historyAdd(game,'[로비] '+message),notice:message
 },'로비');
 return storeDecision(game,next,decision('activity','illicit','lobby_'+id,option.name));
}
