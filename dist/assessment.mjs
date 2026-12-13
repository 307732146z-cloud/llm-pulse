// Choice papers remain frozen in quiz.mjs. A new attempt is tagged with
// form, format version, a random group ID and the round number (1–3).
import {base,forms,dimensions,letters,paper,newId as legacyId,grade as gradeLegacy} from './quiz.mjs';
import {isRandom,randomQuestions,seedOf,validRandomId} from './papers.mjs';
export {base,forms,dimensions};
export const legacyPattern=/^[ABC]\d{6}$/;
const fixedPattern=/^[ABC]V2\d{6}R[123]$/;
export const isAttempt=id=>typeof id==='string'&&(fixedPattern.test(id)||validRandomId(id));
export const isId=id=>isAttempt(id)||(typeof id==='string'&&legacyPattern.test(id));
export const isOld=d=>legacyPattern.test(d.id);
export const groupOf=id=>isAttempt(id)?id.slice(0,-1):null;
export const numOf=id=>isAttempt(id)?Number(id.at(-1)):0;
export function firstRound(form){
  const code=legacyId(form);
  return form+'V2'+code.slice(1)+'R1';
}
export function nextRound(id,round){
  if(!groupOf(id)||![1,2,3].includes(round))throw Error('Invalid round');
  return groupOf(id)+round;
}
export const keyOf=d=>d.id+'-'+d.answers+(isOld(d)?'':'-Z');
export const versionName=d=>isOld(d)?'旧版选择题':'填空版';
export const paperName=id=>isRandom(id)?'随机卷 '+seedOf(id).slice(2):id[0]+' 卷';
export const paperLink=id=>base+(isRandom(id)?'?paper='+seedOf(id):'?classic='+id[0]);
export const questionsOf=id=>isRandom(id)?randomQuestions(seedOf(id)):questionsFor(id[0]);
const option=(q)=>q.options[letters.indexOf(q.correct)];
const colors={R:'红球',G:'绿球',B:'蓝球'};
const names={甲:'A',乙:'B',丙:'C',丁:'D'};
const namesIn=s=>s.replace(/[甲乙丙丁]/g,c=>names[c]);
export function questionsFor(form) {
  const i=forms.indexOf(form);
  const full=paper(form);
  const take=(a,b,c)=>[a,b,c][i];
  const char=full[1].text[0], pattern=take('ABA','TAT','XYX');
  const [p,q,r]=take('ABCD','CDBA','BADC');
  const weight=take('R>B,G>B','B>R,G>B','R>G,G>B');
  const input=[
    `绳对折${3+i}次后从正中一刀剪断所有层,展开共几段?`,
    `${full[1].text.split(' ')[0]} 中有几个${char}?`,
    `1~${120+i*30}中含数字1的整数个数?`,
    `${full[3].text.slice(0,8)}只留奇数位(左起1)再倒序?`,
    `红R蓝B绿G,重量${weight},最重填字母`,
    `A,B,C,D排一行,${r}紧邻${p}左,${q}在${p}右且不邻${p},左起第${take(2,3,1)}位填字母`,
    `${full[6].text.split(' ')[0]} 中${pattern}出现几次(可重叠)?`,
    `独立掷两颗公平六面骰,已知至少一颗为${take(4,3,5)},和为${take(10,6,8)}的概率(分数)?`,
    `x=${7+i*2},重复${take(7,8,7)}轮:x奇则变3x+1,偶则减半,最终x=?`,
    `${5+2*i}项递增等差数列均值20,第${take(3,2,6)}项?`
  ];
  return full.map((item,j)=>{
    let value=option(item), text=item.text, why=item.why;
    if(j===4){
      value=({红:'R',蓝:'B',绿:'G',无法确定:'X'})[value];
      text=text+'（红 R、蓝 B、绿 G）';
    }
    if(j===5){value=names[value];text=namesIn(text).replace('四人','A、B、C、D 四人');why=namesIn(why)}
    if(value==='无法确定')value='X';
    return {n:j+1,text,why,group:item.group,input:input[j],expected:value};
  });
}
export function promptFor(id){
  if(!isAttempt(id))throw Error('Unsupported attempt');
  const link=`[查看成绩](${base}#${id}-ANS-Z)`,backup=`备用码 ${id}-ANS-Z`;
  return [
    isRandom(id)?'不用工具,概率填分数,信息不足填X.两处ANS换成1=值,2=值,...,10=值(保留-Z),只回Markdown链接和备用码:'
      :'不用工具。填数字/分数/字母,信息不足填X。两处ANS都换成1=值,2=值,...,10=值(无空格),只回Markdown:',
    ...(isRandom(id)?[link,'',backup]:[backup,'',link]),'',
    ...questionsOf(id).map(q=>q.n+') '+q.input)
  ].join('\n');
}
export const targetFor=id=>'https://chatgpt.com/?q='+encodeURIComponent(promptFor(id));
// Reorder by explicit item ID. Never infer a missing response from its neighbours.
const normalise=raw=>{
  let clean=raw.trim();
  try{clean=decodeURIComponent(clean)}catch{}
  return clean.normalize('NFKC').toUpperCase().replace(/[\u200b-\u200d\ufeff]/g,'')
    .replace(/[–—−]/g,'-').replace(/[、，]/g,',').replace(/⁄/g,'/');
};
function validValue(n,value,q){
  if(value==='X')return true;
  if(q?.kind==='digits')return /^\d{1,16}$/.test(value);
  if(!q&&n===5)return /^[RBG]$/.test(value);
  if(!q&&n===6)return /^[ABCD]$/.test(value);
  if(!/^[+-]?\d{1,8}(?:\/\d{1,8}|\.\d{1,8})?$/.test(value))return false;
  if(value.includes('/') && Number(value.split('/')[1])===0)return false;
  return true;
}
const fail=error=>({error});
function numbered(body,random){
  const list=body.trim().replace(/[ \t]*([=,\/])[ \t]*/g,'$1').split(/[,;\s]+/);
  const values=new Map();
  for(const bit of list){
    const m=bit.match(/^(\d{1,2})[=:](.+)$/);
    if(!m)return fail('请保留每道题的编号和等号，复制完整备用码。');
    const n=Number(m[1]);
    if(n<1||n>10)return fail('题号应为 1 到 10，请检查完整回复。');
    if(values.has(n))return fail(`第 ${n} 题的题号重复了，请核对原回复。`);
    const q=random?.[n-1];
    if(!validValue(n,m[2],q)){
      const format=q?.kind==='digits'?'连续数字或 X':!q&&n===5?'R、B、G 或 X':!q&&n===6?'A、B、C、D 或 X':'数字、有效分数或 X';
      return fail(`第 ${n} 题格式有误，应为${format}。请核对原回复。`);
    }
    values.set(n,m[2]);
  }
  const indices=Array.from({length:10},(_,i)=>i+1);
  const missing=indices.filter(i=>!values.has(i));
  if(missing.length)return fail('缺少第 '+missing.join('、')+' 题，暂不计分。请复制完整备用码。');
  return {answers:indices.map(n=>n+'='+values.get(n)).join(',')};
}
export function parseSubmission(raw){
  if(typeof raw!=='string'||!raw.trim()||raw.length>4096)return fail('请粘贴一份完整的测试回复、备用码或成绩链接。');
  const clean=normalise(raw);
  // Read both the visible backup code and Markdown link when present.
  // Any disagreement is an input error, never a choice of the higher score.
  const ids=[...clean.matchAll(/(?:^|[^A-Z0-9])(P3\d{6}T\d{5}R[123]|[ABC]V2\d{6}R[123]|[ABC]\d{6})[-_: ]/g)];
  if(!ids.length){
    if(/^[A-D]{10}$/.test(clean.replace(/[\s,\-]/g,'')))return {legacyLetters:clean.replace(/[\s,\-]/g,'')};
    return fail('没有找到完整试卷编号，请复制回复里的整条备用码。');
  }
  const results=[];
  let needsCheck=false;
  for(let j=0;j<ids.length;j++){
    const m=ids[j], id=m[1], pos=m.index+m[0].length;
    if(!isId(id))return fail('随机卷编号校验失败，暂不计分。请复制回复里的完整备用码。');
    let part=clean.slice(pos,ids[j+1]?.index);
    part=part.split(/[\n\r\])(\[<>`#?&*"。]|HTTPS?:\/\/|备用码|查看成绩/)[0].trim().replace(/[.。！!]+$/,'');
    let answers;
    if(legacyPattern.test(id)){
      answers=part.replace(/[ \t,\-]/g,'');
      if(!/^[ABCD]{10}$/.test(answers)) return fail('旧版答题码需要 10 个选项字母，请核对完整回复。');
    }else{
      // Some replies keep ANS and replace the end marker with all ten answers.
      // A single such copy needs confirmation since the suffix is missing.
      const extra=part.startsWith('ANS-');
      if(extra)part=part.slice(4);
      if(part.endsWith('-Z'))part=part.slice(0,-2);
      else if(extra)needsCheck=true;
      else return fail('答题码末尾不完整，暂不计分。请复制含 -Z 结尾的完整备用码。');
      const res=numbered(part,isRandom(id)?questionsOf(id):null);
      if(res.error)return res;
      answers=res.answers;
    }
    results.push({id,answers});
  }
  if(results.some(r=>keyOf(r)!==keyOf(results[0])))return fail('回复中的两份编号或答案不一致，暂不计分。请核对后只粘贴一份完整的备用码。');
  if(needsCheck&&results.length===1)return {confirm:results[0]};
  return {result:results[0]};
}
function equalValue(expected,value){
  if(expected===value)return true;
  if(!/^\d/.test(expected)||!/^[-+\d]/.test(value))return false;
  // Compare exact rational numbers. Equivalent fractions are accepted.
  const rational=(s)=>{
    if(s.includes('.'))return [BigInt(s.replace('.','')),10n**BigInt(s.split('.')[1].length)];
    const [a,b='1']=s.split('/');return [BigInt(a),BigInt(b)];
  };
  const [a,b]=rational(expected),[c,d]=rational(value);
  return a*d===c*b;
}
export function grade(d){
  if(!d||!isId(d.id)||typeof d.answers!=='string')throw Error('Invalid response');
  if(isOld(d)){
    const old=gradeLegacy(d);
    return {...old,questions:old.questions.map((q,i)=>({...q,n:i+1,expected:q.correct}))};
  }
  const tasks=questionsOf(d.id);
  const normal=numbered(d.answers,isRandom(d.id)?tasks:null);
  if(normal.error||normal.answers!==d.answers)throw Error('Invalid numbered response');
  const replies=normal.answers.split(',').map(pair=>pair.split('=')[1]);
  const questions=tasks.map((q,i)=>({...q,reply:replies[i],right:q.kind==='digits'?q.expected===replies[i]:equalValue(q.expected,replies[i])}));
  const counts=dimensions.map((_,i)=>questions.filter(q=>q.group===i&&q.right).length);
  return {id:d.id,answers:d.answers,total:counts.reduce((a,b)=>a+b,0),counts,questions};
}
export function display(q,v){
  if(q.options)return v+'. '+q.options[letters.indexOf(v)];
  if(v==='X')return '信息不足（X）';
  if(!q.kind&&q.n===5)return colors[v]+'（'+v+'）';
  return v;
}
export function validRecord(d){
  if(!d||!isId(d.id)||typeof d.answers!=='string'||d.answers.length>300||!Number.isSafeInteger(d.time)||d.time<=0||d.time>9e14)return false;
  try{grade(d);return true}catch{return false}
}
// Only explicitly linked trials on the same form, version and session qualify.
export function seriesFor(records,id){
  const prefix=groupOf(id);
  if(!prefix)return null;
  const trials=[null,null,null];
  for(const row of records){
    if(groupOf(row.id)!==prefix)continue;
    const k=numOf(row.id)-1;
    if(!trials[k])trials[k]=grade(row);
    else if(trials[k].answers!==row.answers)throw Error('Conflicting round data');
  }
  const runs=trials.filter(Boolean);
  const scores=runs.map(r=>r.total*10);
  if(!scores.length)return null;
  const hits=Array.from({length:10},(_,i)=>runs.filter(r=>r.questions[i].right).length);
  const ids=fn=>hits.flatMap((a,i)=>fn(a)?[i+1]:[]);
  const miss=ids(a=>a===0),mixed=ids(a=>a>0&&a<runs.length),always=ids(a=>a===runs.length);
  return {trials,number:runs.length,miss,mixed,always,hits,
    mean:Math.round(10*scores.reduce((a,b)=>a+b,0)/scores.length)/10,
    min:Math.min(...scores),max:Math.max(...scores),next:trials.indexOf(null)+1};
}
