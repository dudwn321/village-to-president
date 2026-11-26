export const adviserJobs = [
 ['farmer','농업 종사자','stamina','체력','network'],
 ['merchant','자영업자','network','인맥','network'],
 ['employee','회사원','organization','조직력','organize'],
 ['founder','기업가','sense','센스','finance'],
 ['soldier','군인','leadership','리더십','organize'],
 ['civil-servant','공무원','admin','행정력','policy'],
 ['educator','교육가','personality','성품','policy'],
 ['professional','전문직','health','건강','policy'],
 ['religious-worker','종교인','morality','도덕성','network'],
 ['politician','정치인','charm','매력','organize'],
 ['artist','예술인','dignity','기품','media'],
 ['journalist','언론인','credibility','신뢰도','media'],
 ['lawyer','법률가','crisis','위기대응력','law'],
 ['researcher','학자','intelligence','지력','intel'],
 ['independence-advocate','독립운동가','pride','자존심','organize'],
 ['retired','무직 및 기타','personality','성품',null]
].map(([id,name,stat,statLabel,family])=>({id,name,stat,statLabel,family}));

const jobsById = new Map(adviserJobs.map(job=>[job.id,job]));

export function adviserJob(person){
 return jobsById.get(person.jobId) || (Number(person.age)>=60 ? jobsById.get('retired') : null);
}

export function adviserCareerLabel(person){
 const job=adviserJob(person);
 return job?.id==='retired' && person.career ? job.name+' · 전직 '+person.career
  : job?.name || person.career || '경력 미등록';
}

export function adviserIsFemale(person){
 return ['여','여성','female','f'].includes(person.gender);
}

export function adviserPortrait(person){
 const job=adviserJob(person);
 if(job) return import.meta.env.BASE_URL+'adviser-jobs/'+job.id+'-'+(adviserIsFemale(person)?'female':'male')+'.webp';
 return person.portrait || null;
}

const familyMonthlyEffects = Object.fromEntries([
 ['network','network','인맥'],
 ['policy','admin','행정력'],
 ['media','recognition','인지도'],
 ['finance','credibility','신뢰도'],
 ['organize','organization','조직력'],
 ['intel','intelligence','지력'],
 ['law','crisis','위기대응력'],
 ['shadow','organization','조직력']
].map(([family,stat,statLabel])=>[family,{stat,statLabel}]));

const monthlyStatLabels = new Map(
 [...adviserJobs,...Object.values(familyMonthlyEffects)].map(({stat,statLabel})=>[stat,statLabel])
);
export const adviserMonthlyStatLabel = stat => monthlyStatLabels.get(stat);

export function adviserMonthlyEffect(person){
 const fallback=familyMonthlyEffects[person.talentFamily];
 const effect=person.talentFamily==='shadow'?fallback:adviserJob(person)||fallback;
 const amount=person.talentGrade>=4?3:person.talentGrade===3?2:1;
 return effect ? {...effect,amount} : null;
}

export function adviserJobDelta(roster,months=1){
 const delta={};
 const seen=new Set();
 for(const person of Object.values(roster||{})){
  if(!person || seen.has(person.id)) continue;
  if(person.id) seen.add(person.id);
  const effect=adviserMonthlyEffect(person);
  if(effect) delta[effect.stat]=(delta[effect.stat]||0)+months*effect.amount;
 }
 return delta;
}
