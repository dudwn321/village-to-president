const publicTopics = [
 {pattern:/수해|호우|화재|재난|피해|폭우|산사태|침수|산불|붕괴/,speaker:'재난 현장 주민',lines:[
  '지원이 필요한 집부터 살핀 건 고맙습니다. 우리 동네에도 전화 한 통 부탁드려요.',
  '대책은 들었는데, 오늘 밤 어디서 자야 하는지는 누가 알려주나요?',
  '보고서에 피해 한 건이라고 적히겠지만, 우리한테는 평생 모아 마련한 집입니다.',
  '빠른 복구도 좋지만 다시 같은 일을 겪지 않게 원인부터 밝혀 주세요.',
  '이제 복구반이 어디부터 오는지 알겠네요. 이웃 어르신께도 알려 드릴게요.',
 ]},
 {pattern:/비리|감사|비위|의혹|수사|공개|계약|청문회|투명/,speaker:'주민 감시 모임',lines:[
  '불편한 자료도 공개하겠다는 건 반갑네요. 수정된 내용도 같은 곳에 남겨 주세요.',
  '자료가 많다고 다 설명된 건 아니잖아요. 결국 누가 결정한 겁니까?',
  '답을 미루는 사이에 의혹만 불어납니다. 다음엔 날짜를 정해서 알려 주세요.',
  '사실이 확인될 때까지 기다리자는 쪽도 있고, 일단 책임부터 물어야 한다는 쪽도 있네요.',
  '궁금한 점을 물을 수 있는 창구가 생기면 저도 자료를 읽어 보겠습니다.',
 ]},
 {pattern:/토론|공약|유세|선거|캠프|후보|정적/,speaker:'토론을 본 유권자',lines:[
  '다음에 뭘 할지 들을 수 있어서 좋았습니다. 그 말, 적어 두겠습니다.',
  '박수가 많긴 했는데, 그 공약에 예산이 얼마나 드는지는 들었나요?',
  '상대 후보 이야기는 충분히 들었습니다. 정작 본인 계획은 잘 모르겠어요.',
  '우리 집도 토론 보다가 의견이 갈렸어요. 다음엔 숫자를 놓고 같이 이야기해 보려고요.',
  '한 번의 토론으로 정하진 않겠습니다. 남은 유세도 지켜봐야지요.',
 ]},
 {pattern:/돌봄|의료|복지|교육|학교|연금|병원|어르신|아동/,speaker:'돌봄을 맡은 주민',lines:[
  '하루 쉬는 것도 어려운 집을 먼저 생각해 줘서 고맙습니다.',
  '좋은 취지인 건 알겠어요. 어디에 전화해서 신청하면 되나요?',
  '정작 시간을 내기 어려운 사람들은 회의에 못 갑니다. 그 목소리도 들어 주세요.',
  '대상 기준이 분명하면 좋겠어요. 조금 차이 난다고 지원에서 빠지는 집도 있으니까요.',
  '이 얘기가 계속 나왔으면 좋겠어요. 우리 집만 겪는 일인 줄 알았거든요.',
 ]},
 {pattern:/교통|도로|노선|철도|통근|주차|운행|교량|버스/,speaker:'출퇴근길 주민',lines:[
  '늘 다니는 길의 불편을 알아봐 주니 반갑습니다. 첫차 시간도 살펴봐 주세요.',
  '노선이 바뀌면 저는 한 번 더 갈아타야 하는데, 정류장별 안내가 있나요?',
  '지도에서는 짧은 길인데 유모차 끌고는 못 갑니다. 한 번 직접 와 보세요.',
  '공사 중 불편은 있겠지만, 끝나면 통학길이 나아진다는 쪽에 기대를 걸고 있어요.',
  '시작 날짜만큼 끝나는 날짜도 궁금합니다. 늦어지면 미리 알려 주세요.',
 ]},
 {pattern:/상권|기업|일자리|투자|가격|물가|농가|시장|산업|재원|예산/,speaker:'동네 상인',lines:[
  '작은 가게도 제안할 기회를 준다면 저희도 한번 해 볼 만하겠네요.',
  '지원 규모는 들었는데, 임대료나 인건비에도 쓸 수 있는 건가요?',
  '큰 사업이 들어온다는 말은 여러 번 들었습니다. 이번엔 기존 가게도 함께 살펴 주세요.',
  '가게마다 사정이 달라요. 손님이 늘길 기대하는 집도 있고, 임대료부터 걱정하는 집도 있어요.',
  '몇 달 뒤에 가게 매출이 정말 달라졌는지 한번 들여다봤으면 합니다.',
 ]},
 {pattern:/환경|하천|수도|폐기물|물길|생태|에너지|오염|공원/,speaker:'생활환경 모임',lines:[
  '살다 보면 익숙해져서 지나치기 쉬운 문제인데, 들여다봐 주니 감사하네요.',
  '우리 쪽이 나아져도 문제를 옆 동네로 넘기는 건 아닌지 궁금합니다.',
  '정비한 날의 사진보다 한 달 뒤 상태를 보여 주세요. 늘 그쯤이면 원래대로 돌아옵니다.',
  '기준을 지키는 것도 중요하고 당장 불편한 사람을 챙기는 것도 중요하겠지요.',
  '동네에 오래 살 사람이 많으니 천천히라도 제대로 정리됐으면 좋겠습니다.',
 ]},
 {pattern:/안보|외교|국방|통상|정상회담|국회|법안|국정|합의|갈등/,speaker:'시민 토론 모임',lines:[
  '목소리를 높이기 전에 대화할 자리를 만든 건 다행이라고 봅니다.',
  '합의했다고 하는데, 합의에서 빠진 쟁점은 무엇인가요?',
  '누가 이겼는지보다 일이 어떻게 풀릴지가 궁금합니다. 설명을 기다리겠습니다.',
  '서두르자는 사람도, 더 논의하자는 사람도 있었어요. 서로 어디까지 양보했는지 알고 싶습니다.',
  '이제 약속한 일정에 맞춰 후속 결정이 나오는지 보겠습니다.',
 ]},
];

const generalTopic={speaker:'현장 주민',lines:[
 '말씀드린 이야기를 기억하고 계셨네요. 그게 고마웠어요.',
 '제가 제대로 이해한 건지 모르겠어요. 다음 순서는 어떻게 되는 거죠?',
 '바로 달라질 거라곤 생각하지 않았지만, 이유라도 알려줬으면 좋겠어요.',
 '우리 이웃끼리도 반응이 달라요. 어렵게 내린 결정인 만큼 설명도 좀 더 듣고 싶습니다.',
 '오늘처럼 이 일을 계속 챙겨 주실지 지켜볼게요.',
]};

const reactionNames=['감사','의문','비판','엇갈림','기대'];
const alternateSpeakers=['의견을 보낸 주민','주민 모임 참석자','지역 소식 독자','현장에 있던 시민'];
const ordinaryPublic=[
 ['먼저 이야기할 기회를 줘서 고맙습니다. 다음에 바뀐 게 있으면 또 알려 주세요.',
  '이런 일에 관심 가져 주는 사람이 있다는 것만으로도 조금 마음이 놓였습니다.'],
 ['막상 나는 어떻게 하면 되는지 모르겠더군요. 짧게라도 다시 알려 주세요.',
  '회의에서는 의견이 달랐다고 들었어요. 어떤 이유로 이 결정을 내린 건가요?'],
 ['결과를 좋게 말하기 전에, 손해를 보는 사람에게 설명부터 해 주세요.',
  '이번에도 뒤로 밀린 사람은 늘 기다리던 사람들이네요. 다음번엔 달라졌으면 합니다.'],
 ['저는 방향이 괜찮다고 봤는데 옆에선 한숨을 쉬더군요. 같은 동네라도 사정은 다르니까요.',
  '방법은 마음에 들어도 시기는 아쉽다는 사람이 많았어요. 한쪽으로만 정리하기는 어렵네요.'],
 ['약속한 날이 오면 다시 확인해 보려고 날짜를 적어 뒀습니다.',
  '처음부터 완벽하긴 어렵겠죠. 중간에 바뀌는 게 있으면 그때 알려 주세요.'],
];

function hash(seed){
 let value=2166136261;
 for(const character of String(seed))value=Math.imul(value^character.codePointAt(0),16777619);
 return value>>>0;
}

export function seenCareerVoiceQuotes(game){
 const saved=Array.isArray(game.usedCareerVoiceQuotes)?game.usedCareerVoiceQuotes:[];
 const history=Array.isArray(game.history)?game.history:[];
 return new Set([...saved,...history.map(entry=>entry?.voice?.quote)].filter(quote=>typeof quote==='string'&&quote));
}

function pickLine(lines,seed,seen){
 const available=lines.filter(line=>!seen.has(line));
 return available.length?available[hash(seed)%available.length]:null;
}

const publicOpeners=[
 '동네에서도 이 이야기가 나왔습니다.','가게 앞에서 이 소식을 들었어요.','가족과 함께 지역 소식을 읽었습니다.',
 '이웃들과 잠깐 이 이야기를 나눴어요.','회의 소식을 듣고 한마디 남깁니다.','오늘 들은 소식이 마음에 남았습니다.',
 '퇴근길에 이 이야기를 들었습니다.','주민 모임에서 이 일을 이야기했어요.',
];
const publicFollowups=[
 ['설명할 자리를 마련해 준 것만으로도 고맙습니다.','누군가 우리의 불편을 귀 기울여 들었다는 게 반갑네요.','먼저 움직여 준 분들께 고맙다고 전하고 싶어요.'],
 ['우리가 다음으로 확인할 수 있는 건 무엇인가요?','이 결정이 언제부터 적용되는지 궁금해요.','의견이 갈렸다면 어떤 대안들이 있었나요?'],
 ['영향을 받는 사람들에게 더 일찍 알려 줬어야 합니다.','설명 없이 넘어가기에는 우리 생활과 너무 가까운 문제입니다.','결정을 서둘렀더라도 그 책임은 분명히 해야죠.'],
 ['취지에 동의해도 방법은 다시 논의할 수 있다고 봐요.','누구 입장에서 보느냐에 따라 같은 소식도 다르게 들리더군요.','혜택을 보는 곳과 불편을 겪는 곳의 이야기를 함께 들어야 해요.'],
 ['다음 소식에는 약속한 일이 어디까지 진행됐는지 나오면 좋겠습니다.','시간이 지나도 지금의 관심이 이어지는지 지켜보려고 해요.','작게라도 변화가 생기면 주민들이 먼저 알아차릴 겁니다.'],
];
const publicEndings=[
 '동네 게시판에 진행 상황을 남겨 주세요.','현장 이야기도 다음 회의에서 들어 주세요.',
 '조금 늦어져도 이유를 알려 주면 좋겠습니다.','다음 소식도 놓치지 않고 보려고요.',
 '바쁜 사람도 알아볼 수 있게 짧게 정리해 주세요.','같은 질문을 하는 이웃에게도 알려 주겠습니다.',
];
function publicReserve(tone,seed,seen){
 const candidates=publicOpeners.flatMap(opening=>publicFollowups[tone].flatMap(followup=>
  publicEndings.map(ending=>`${opening} ${followup} ${ending}`)));
 return pickLine(candidates,seed,seen);
}

function publicTone(previous,next,choice){
 if(next.outcome&&next.outcome!==previous.outcome)return 2;
 const change=key=>(next.stats?.[key]||0)-(previous.stats?.[key]||0);
 const measures=['trust','credibility','development','morality','crisis'];
 const negative=measures.some(key=>change(key)<0||(choice.delta?.[key]||0)<=-3);
 const positive=measures.some(key=>change(key)>=2||(choice.delta?.[key]||0)>=3);
 if(negative&&positive)return 3;
 if(negative)return 2;
 if(!positive||/보류|미루|기다리|관망/.test(choice.text))return 1;
 return hash(previous.event+':'+(previous.elapsedDays||0))%3===0?4:0;
}

export function publicVoices(previous,next,event,choice){
 const topic=publicTopics.find(item=>item.pattern.test(event.title))||publicTopics.find(item=>item.pattern.test(event.body))||generalTopic;
 const tone=publicTone(previous,next,choice);
 const seed=[event.id,previous.elapsedDays||0,choice.text].join(':');
 const seen=seenCareerVoiceQuotes(previous);
 const result=[];
 const addVoice=(type,salt)=>{
  const topicQuote=topic.lines[type];
  const quote=!seen.has(topicQuote)?topicQuote:
   pickLine(ordinaryPublic[type],seed+salt,seen)||publicReserve(type,seed+salt,seen);
  if(!quote)return;
  const other=alternateSpeakers.filter(name=>name!==result[0]?.speaker);
  const speaker=quote===topicQuote&&topic.speaker!==result[0]?.speaker
   ?topic.speaker:other[hash(seed+salt)%other.length];
  seen.add(quote);
  result.push({speaker,quote,tone:reactionNames[type]});
 };
 addVoice(tone,':main');
 if(tone===3||hash(seed+':reply')%4===0){
  addVoice(tone===0||tone===4?1:tone===2?4:tone===3?1:0,':reply');
 }
 return result;
}

const familyLines={
 parent:[
  '밥은 먹었니? 전화할 시간이 없으면 점 하나만 보내도 된다. 그럼 잘 지내는 줄 알게.',
  '네가 무슨 자리에 있든, 집에 오면 그냥 내 자식이지. 잘 보이려고 애쓸 것 없다.',
  '오늘 시장에서 네가 좋아하던 김을 샀다. 다음에 들르면 챙겨 가.',
  '사람들 이야기 듣느라 하루 다 보냈겠구나. 네 이야기는 내가 들어 줄게.',
  '예전엔 네가 늦게 들어오면 왜 늦냐부터 물었지. 이제는 그냥 무사히 왔으면 좋겠다.',
  '기쁜 날만 연락하는 거 아니다. 말할 힘 없는 날에는 목소리만 들려줘도 돼.',
 ],
 parentRecovery:[
  '오늘은 어제보다 몸이 한결 가볍다. 너도 쉬어야 할 땐 잠깐 쉬어 가렴.',
  '안부 물어줘서 고맙다. 나도 잘 챙기고 있으니 너는 따뜻한 것 좀 먹어.',
 ],
 spouse:[
  '오늘 일 얘기하고 싶으면 듣고, 말하기 싫으면 그냥 같이 앉아 있자.',
  '현관 불은 켜 둘게. 늦어도 미안하다고 먼저 말하지 않아도 돼.',
  '오늘 제일 힘들었던 일 말고, 제일 덜 힘들었던 일 하나만 들려줄래?',
  '뉴스 보기 전에 네 얼굴부터 보고 싶었어. 오늘 어땠어?',
  '따뜻한 차를 두 잔 끓였어. 식기 전에 잠깐 같이 마시자.',
  '오늘은 저녁만 천천히 먹자. 대답해야 할 일은 나중에 다시 봐도 괜찮아.',
 ],
 partner:[
  '오늘 길에서 네가 좋아한다던 빵집을 봤어. 다음에 시간 맞으면 같이 갈래?',
  '바쁘면 천천히 답해도 돼. 그냥 잘 지내는지 궁금했어.',
  '오늘 얘기할 힘이 없으면 산책만 해도 좋겠다. 같이 걸을래?',
 ],
 childYoung:[
  '오늘 내 그림에 우리 집을 그렸어. 나란히 앉아서 같이 보자.',
  '오늘 재미있었던 일이 하나 있어. 집에 오면 제일 먼저 말해 줄게.',
  '내가 네모난 과자 하나 남겨 뒀어. 집에 오면 같이 먹자!',
 ],
 childOlder:[
  '오늘 뉴스는 아직 안 봤어요. 먼저 직접 안부를 묻고 싶었어요.',
  '어릴 때 제 얘기 들어주던 거 기억나요. 오늘은 제가 들어 줄 차례예요.',
  '다음에 밥 먹을 때는 정치 얘기 말고, 요즘 좋아하는 노래 얘기해요.',
  '집에 오면 다 잘됐는지부터 묻지 않을게요. 그냥 무사히 오면 좋겠어요.',
 ],
 infant:[
  '작은 손이 손가락을 꼭 잡았습니다. 잠깐 움직이지 않고 그 온기를 느꼈습니다.',
  '아이가 잠든 뒤 방이 조용해졌습니다. 그 곁에 앉아 천천히 숨을 골랐습니다.',
 ],
 support:[
  '아무 일도 잘 해내지 않아도 되는 시간이 있어야지. 오늘 잠깐은 그래도 돼.',
  '어려운 하루였으면 그만큼 힘들었다고 말해도 돼. 다 잘했다고 할 필요 없어.',
  '답을 오늘 다 정하지 않아도 괜찮아. 먼저 따뜻한 것부터 먹자.',
 ],
 loss:[
  '오늘은 결과를 설명하지 않아도 돼. 집에 오면 밥부터 먹자.',
  '기다리는 동안 너도 참 애썼겠다. 다음 이야기는 조금 쉰 뒤에 하자.',
 ],
 win:[
  '축하해. 축하 전화 다 받고 나면, 우리끼리 조용히 밥 한 끼 하자.',
  '기쁜 날이네. 오늘만큼은 내일 할 일보다 지금 마음부터 기억해 둬.',
 ],
 visit:[
  '시간을 내어 줘서 고마워. 오늘 나눈 이야기는 한동안 기억에 남을 것 같아.',
  '크게 뭘 하지 않아도 같이 있었던 시간이 좋았어. 다음에도 잠깐 들러.',
 ],
};

const familyOpeners=[
 '오늘 문득 네 생각이 났어.','날이 저무는데 잘 들어갔는지 궁금했어.','잠깐 짬이 나서 연락했어.',
 '밖이 쌀쌀하더라. 따뜻하게 입고 다녀.','달력을 보니 우리 얼굴 본 지 좀 됐더라.',
 '집이 조용하니까 예전에 같이 웃던 일이 떠올랐어.','밥 먹다가 네 안부가 궁금해졌어.',
 '오늘은 일이 조금 일찍 끝나서 여유가 생겼어.','창문 열었더니 바람이 좋더라.',
 '별일 없이 하루를 보냈어. 너는 어땠어?','저녁 먹고 잠깐 앉았어. 시간이 있으면 네 소식도 듣고 싶어.',
 '아침에 한참 걷다 왔어. 같이 걷던 길이 생각났어.',
];
const familyReminders=[
 '한 끼라도 따뜻한 걸 챙겨 먹어.','할 일을 다 끝내지 못했어도 오늘 애쓴 건 알아.',
 '한숨 돌릴 시간이 있으면 좋겠다.','일 얘기가 싫으면 사소한 얘기를 해도 괜찮아.',
 '조금 기운이 나면 평소 좋아하던 걸 하나 해 봐.','답답한 게 있으면 말이 정리되지 않아도 꺼내 봐.',
 '혼자 결정해야 하는 일이어도, 마음까지 혼자 안고 있을 필요는 없어.',
 '오늘 잘된 일 하나만 기억해도 충분해.','멀리 있어도 네 소식 들으면 마음이 놓여.',
 '잠깐 눈을 감고 쉬는 것도 챙겨야 할 일이야.','당장 답을 내놓지 않아도 되는 시간도 좀 가졌으면 해.',
 '즐거운 일이 있었으면 자랑해도 돼. 나도 같이 기뻐할게.',
];
const familyClosings=[
 '답은 여유 생길 때 줘.','늦어도 괜찮으니 무사히 들어가.','다음에 만나면 차 한 잔 하자.',
 '난 별일 없으니 내 걱정은 내려놔.','다음 통화 때 들려줘도 좋아.','우리 식구들 안부도 전해.',
 '이따 조금이라도 편히 쉬었으면 해.','잘 자라는 말은 미리 해 둘게.',
];
function familyReserve(seed,seen){
 const candidates=familyOpeners.flatMap(opening=>familyReminders.flatMap(reminder=>
  familyClosings.map(closing=>`${opening} ${reminder} ${closing}`)));
 return pickLine(candidates,seed,seen);
}

export function familyVoice(game,{context='regular',activity=''}={}){
 const family=game.family||{};
 const days=game.elapsedDays||0;
 const seed=[game.player?.name,days,game.familyVoiceCount||0,context].join(':');
 const relatives=[];
 if(!/사망|별세/.test(family.parentHealth||'')){
  relatives.push({speaker:'부모님',kind:/회복|관리 중|악화/.test(family.parentHealth||'')?'parentRecovery':'parent',group:'parent'});
 }
 const partner=family.partnerDetail?.name||family.partner;
 if(partner&&['기혼','연애'].includes(family.relationship)){
  relatives.push({speaker:typeof partner==='string'?partner:partner.name||(family.relationship==='기혼'?'배우자':'연인'),kind:family.relationship==='기혼'?'spouse':'partner',group:'partner'});
 }
 for(const child of family.childList||[]){
  if(!child)continue;
  const years=Number.isFinite(child.bornYear)?game.date.year-child.bornYear:undefined;
  relatives.push({speaker:child.name||'자녀',kind:years===undefined?'childOlder':years<4?'infant':years<13?'childYoung':'childOlder',group:'child'});
 }
 if(!relatives.length)return null;
 const preferred=/부모/.test(activity)?'parent':/자녀|학습/.test(activity)?'child':/배우자|연인/.test(activity)?'partner':null;
 const targeted=preferred?relatives.filter(person=>person.group===preferred):[];
 const different=relatives.filter(person=>person.speaker!==game.lastFamilyVoiceSpeaker);
 const election=context==='win'||context==='loss';
 const adults=relatives.filter(person=>person.group!=='child'||person.kind==='childOlder');
 const preferredSpeakers=election&&adults.length?adults:targeted.length?targeted:different;
 const available=[...new Set([...preferredSpeakers,...relatives])];
 const start=hash(seed)%Math.max(1,preferredSpeakers.length||available.length);
 const speakers=[...available.slice(start),...available.slice(0,start)];
 const seen=seenCareerVoiceQuotes(game);
 for(const person of speakers){
  const adult=['parent','partner'].includes(person.group)||person.kind==='childOlder';
  const special=adult?(
   context==='loss'||context==='win'?context:
   context==='visit'?'visit':
   (game.stats?.stress||0)>=65||game.phase==='gap'?'support':null
  ):null;
  const lines=['loss','win'].includes(special)?familyLines[special]:
   [...familyLines[person.kind],...(special?familyLines[special]:[])];
  const quote=pickLine(lines,seed+':family',seen);
  if(quote)return {speaker:person.speaker,quote,context};
 }
 const person=speakers.find(item=>['parent','partner'].includes(item.group));
 const quote=person&&familyReserve(seed+':reserve',seen);
 return quote?{speaker:person.speaker,quote,context}:null;
}
