import assert from 'node:assert/strict';
import {forms,questionsFor,grade,parseSubmission,firstRound,nextRound,keyOf,groupOf,promptFor,targetFor,versionName,seriesFor,validRecord} from './dist/assessment.mjs';
import {grade as oldGrade, paper} from './dist/quiz.mjs';
const keys=[
  ['9','9','40','1257','X','A','6','2/11','13','20'],
  ['17','10','70','5419','G','A','5','1/11','52','X'],
  ['33','9','100','4135','R','D','4','2/11','20','X']
];
function replies(values){return values.map((v,i)=>[i+1,v].join('=')).join(',')}
const {result:older}=parseSubmission('https://gpt-pulse-check.lithekestrel10.chatgpt.site/?utm_source=chatgpt.com#B566329-ADCAACBDCC');
assert.equal(grade(older).total,8);
assert.equal(versionName(older),'旧版选择题');
assert.deepEqual(parseSubmission('b566329-adcaacbdcc').result,older);
assert.deepEqual(parseSubmission('备用码 B566329-ADCAACBDCC\n[查看成绩](https://gpt-pulse-check.lithekestrel10.chatgpt.site/#B566329-ADCAACBDCC)').result,older);
assert.equal(parseSubmission('B566329-ADCAACBDCC B566329-ADCAACBDCA').result,undefined);
assert.equal(parseSubmission('A A A A A A A A A A').legacyLetters,'AAAAAAAAAA');
for (const [i,f] of forms.entries()){
  const id=firstRound(f),good={id,answers:replies(keys[i])},raw=keyOf(good);
  assert.equal(questionsFor(f).length,10);
  assert.deepEqual(questionsFor(f).map(q=>q.expected),keys[i]);
  assert.equal(grade(good).total,10);
  assert.equal(parseSubmission(raw).result.answers,good.answers);
  const reverse=id+'-'+good.answers.split(',').reverse().join(',')+'-Z';
  const duplicate=raw.replace('2=','1=');
  const fullText=promptFor(id).split('\n').slice(1,4).join('\n').replaceAll('ANS',good.answers);
  assert.deepEqual(parseSubmission(fullText).result,good);
  const link=targetFor(id);
  assert(link.length<2000);
  assert.equal(new URL(link).searchParams.get('q'),promptFor(id));
  assert.equal(promptFor(id).split('\n').slice(5).length,10);
  assert(!promptFor(id).includes(good.answers));
  for(let s of [raw,reverse,encodeURIComponent('#'+raw),'备用码 '+raw.toLowerCase(),raw.replaceAll(',','， '),raw.replaceAll('=','＝'),'https://gpt-pulse-check.lithekestrel10.chatgpt.site/?utm_source=chatgpt.com#'+raw]){
    assert.deepEqual(parseSubmission(s).result,good,s);
  }
  for (let invalid of [duplicate,raw.replace('2=','21='),raw.slice(0,-1),raw.replace(/,4=\d+/,''),raw.replace(/,10=[A-Z0-9]+/,''),raw.replace('=','='+'S'),raw.replace('/11','/0'),raw.replace('/11','/00'),fullText.replace('8=','9='),raw+'  '+raw.replace('1=','1=0'),raw+'\\"><script>',raw.replace('-Z','-Z-'),raw.replace('R1-','R4-'),raw.replace('V2','V3'),'<script>alert()</script>','',null,'a'.repeat(10000)]) {
    assert(!parseSubmission(invalid).result,'Should not score '+invalid);
  }
  const equiv=raw.replace('1/11','2/22').replace('2/11','4/22');
  assert.equal(grade(parseSubmission(equiv).result).total,10);
  for(let n=0;n<1024;n++){
    const values=keys[i].map((k,j)=>(n&(1<<j))?k:(k==='X'?(j===4?'R':'0'):'X'));
    const row={id,answers:replies(values)};
    assert(validRecord({...row,time:Date.now()}));
    assert.deepEqual(parseSubmission(keyOf(row)).result,row);
    const scored=grade(row);
    const v1=paper(f).map((q,j)=>(n&(1<<j))?q.correct:(q.correct==='A'?'B':'A')).join('');
    const prev={id:f+'000004',answers:v1};
    const count=n.toString(2).replaceAll('0','').length;
    assert.equal(scored.total,count);
    assert.equal(grade(parseSubmission(keyOf(prev)).result).total,count);
    assert.deepEqual(scored.counts,oldGrade(prev).counts);
  }
  console.log(f,'v2 OK',link.length,'characters');
}
const group=firstRound('B');
const v2=(answers,r)=>({id:nextRound(group,r),answers:replies(answers)});
const baseline=keys[1];
const twoOff=baseline.map((v,i)=>i===1||i===4?'X':v);
const threeOff=twoOff.map((v,i)=>i===6?'X':v);
const once=v2(threeOff,1),twice=v2(twoOff,2),thrice=v2(baseline,3);
const test=[older,once,twice,thrice,{id:'C'+group.slice(1),answers:replies(keys[2])}];
assert.equal(seriesFor([once],group).next,2);
assert.equal(seriesFor([once,once],group).number,1);
assert.deepEqual(seriesFor([thrice,twice,older],group).next,1);
assert.deepEqual(seriesFor([once,twice],group).miss,[2,5]);
assert.equal(seriesFor([once,twice],group).mean,75);
let stats=seriesFor(test,group);
assert.deepEqual(stats.mixed,[2,5,7]);assert.equal(stats.min,70);assert.equal(stats.max,100);
assert.equal(stats.mean,83.3);assert.equal(stats.always.length,7);assert.equal(stats.next,0);
assert.equal(seriesFor(test,older.id),null);
assert.equal(seriesFor(test,'A'+group.slice(1)),null);
assert.equal(groupOf(once.id),groupOf(thrice.id));
console.log('Verified 3 rounds, duplicate handling and version isolation');
console.log('QA samples',test.slice(1,4).map(keyOf));
