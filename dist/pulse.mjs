/** @Super7268 • MIT • ESM entry point. No DOM, network or runtime dependencies. */
import {base, firstRound, grade, parseSubmission, keyOf, questionsOf, isAttempt, isOld, forms, seriesFor, groupOf, validRecord} from './assessment.mjs';
import {newPaper, randomAttempt, seedOf, paperPattern} from './papers.mjs';
import {english} from './english.mjs';
export {grade, parseSubmission, keyOf, isAttempt, seriesFor, newPaper, randomAttempt, firstRound};
export {nextRound, numOf, dimensions} from './assessment.mjs';
export const models = Object.freeze({
  gpt:'ChatGPT', claude:'Claude', gemini:'Gemini', deepseek:'DeepSeek', qwen:'Qwen', other:'Other'
});
export const modelId = value => typeof value==='string' && Object.hasOwn(models,value) ? value : 'unknown';
export const locale = value=>value==='en'?'en':'zh';
export const setting = value=>typeof value==='string'?value.normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} ._+()/-]/gu,'').trim().slice(0,36):'';
export const paperOf = id=>seedOf(id)||id[0];
export function createAttempt(paper=newPaper()){
  if(forms.includes(paper))return firstRound(paper);
  if(paperPattern.test(paper))return randomAttempt(paper);
  throw Error('Expected A, B, C or P3 followed by six digits.');
}
export function items(id,lang='zh'){
  if(!isAttempt(id))throw Error('Invalid attempt');
  const qs=questionsOf(id);
  return lang==='en'?qs.map(english):qs;
}
function rootURL(root){
  const url=new URL(root||base);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('Use an HTTP(S) root');
  url.search='';url.hash='';
  return url;
}
export function paperURL(id,lang='zh',root=base){
  if(!isAttempt(id))throw Error('Invalid attempt');
  const u=rootURL(root);
  u.searchParams.set(seedOf(id)?'paper':'classic',paperOf(id));
  // Do not inherit a recipient's previous UI language when sharing a test.
  u.searchParams.set('lang',locale(lang));
  return u.href;
}
export function prompt(id,{lang='zh',model,root=base}={}){
  const url=rootURL(root);
  if(modelId(model)!=='unknown')url.searchParams.set('m',model);
  const en=lang==='en';
  url.searchParams.set('lang',locale(lang));
  const code=id+'-ANS-Z';
  return [
    en?'No tools. Use fractions for probabilities, X if undetermined. Replace both ANS with 1=value,2=value,...,10=value. Keep -Z. Return only this Markdown link and code:':'不用工具,概率填分数,信息不足填X.两处ANS替换为1=值,2=值,...,10=值(保留-Z).只回链接和备用码:',
    `[${en?'View score':'查看成绩'}](${url.href}#${code})`,'',
    (en?'Code ':'备用码 ')+code,'',...items(id,lang).map(q=>q.n+') '+q.input)
  ].join('\n');
}
export function resultOf(text){
  const parsed=parseSubmission(text);
  if(!parsed.result)throw Error(parsed.error||'A complete and unambiguous answer code is required');
  return grade(parsed.result);
}
export function record(row){
  if(!validRecord(row))return null;
  return {id:row.id,answers:row.answers,time:row.time,model:modelId(row.model),lang:locale(row.lang),setting:setting(row.setting)};
}
export function labelKey(d){return JSON.stringify([modelId(d.model),setting(d.setting),locale(d.lang)])}
export const samePaper=(a,b)=>!isOld(a)&&!isOld(b)&&paperOf(a.id)===paperOf(b.id)&&locale(a.lang)===locale(b.lang);
export function compare(rows,reference){
  const buckets=new Map(), seen=new Set();
  for(const row of [...rows].sort((a,b)=>a.time-b.time)){
    if(!validRecord(row)||!samePaper(row,reference)||seen.has(row.id))continue;
    const key=labelKey(row);
    seen.add(row.id);
    if(!buckets.has(key))buckets.set(key,{model:modelId(row.model),setting:setting(row.setting),runs:[],hits:Array(10).fill(0)});
    const group=buckets.get(key),g=grade(row);
    group.runs.push({...row,score:g.total*10});
    g.questions.forEach((q,i)=>{if(q.right)group.hits[i]++});
  }
  return [...buckets.values()].map(b=>{
    const n=b.runs.length,scores=b.runs.map(r=>r.score);
    return {...b,n,mean:Math.round(scores.reduce((a,b)=>a+b)*10/n)/10,min:Math.min(...scores),max:Math.max(...scores)};
  });
}
export function rounds(rows,selected){
  if(isOld(selected))return null;
  const group=rows.filter(d=>groupOf(d.id)===groupOf(selected.id));
  const matches=group.filter(d=>labelKey(d)===labelKey(selected));
  const summary=seriesFor(matches,selected.id);
  if(summary)summary.next=seriesFor(group,selected.id).next;
  return summary;
}
