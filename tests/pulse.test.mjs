import test from 'node:test';
import assert from 'node:assert/strict';
import {createAttempt,randomAttempt,items,prompt,grade,parseSubmission,resultOf,record,compare,rounds,nextRound,setting,paperURL} from '../dist/pulse.mjs';
const keys=(id,wrong=[])=>items(id).map(q=>q.n+'='+(wrong.includes(q.n)?q.expected==='X'?'1':'X':q.expected)).join(',');
const run=(id,model,lang='zh',wrong=[],time=1,setting='')=>({id,model,lang,setting,time,answers:keys(id,wrong)});
const fixed='BV2111111R1';
test('B paper: #4, #5 and #7 change. Never merge different labels or languages',()=>{
  const a=run(fixed,'gpt','zh',[4,5,7]),b=run(nextRound(fixed,2),'gpt','zh',[],2);
  const c=run('BV2222222R1','qwen'),d=run('BV2333333R1','gpt','en'),e=run('BV2444444R1','gpt','zh',[],3,'Thinking');
  const all=[b,b,c,d,e,a,run('AV2222222R1','gpt')];
  const r=rounds(all,a);assert.equal(r.mean,85);assert.deepEqual(r.mixed,[4,5,7]);
  assert.deepEqual(compare(all,a).map(x=>[x.model,x.n,x.mean]),[['qwen',1,100],['gpt',2,85],['gpt',1,100]]);
  assert.equal(compare(all,d).length,1);assert.equal(compare(all,d)[0].n,1);
  assert.equal(rounds([a,{...b,model:'claude'}],a).number,1);
  assert.equal(rounds([a,{...b,model:'claude'}],a).next,3);
});
test('English and Chinese carry the same key, no missing template and no cross-origin result links',()=>{
  const types=new Set();
  for(const seed of ['A','B','C',...Array.from({length:320},(_,i)=>'P3'+String(i).padStart(6,'0'))]){
    const id=createAttempt(seed);
    const en=items(id,'en'),zh=items(id,'zh');
    assert.deepEqual(en.map(q=>q.expected),zh.map(q=>q.expected));
    for(const q of en){
      assert.doesNotMatch(q.input+q.why,/undefined|NaN|\p{Script=Han}/u,q.input);
      if(q.type!==undefined)types.add(q.type);
    }
    for(const lang of ['zh','en']){
      const source=prompt(id,{lang,model:'qwen',root:'https://example.org/self/?test=1#bad'});
      assert.ok(source.includes('https://example.org/self/?m=qwen'));
      assert.doesNotMatch(source,/test=1|#bad/);
      assert.equal(resultOf(source.split('\n').slice(1,4).join('\n').replaceAll('ANS',keys(id))).total,10);
    }
  }
  assert.equal(types.size,40);
});
test('share links only include the paper and language',()=>{
  const id=randomAttempt('P3033001',42);
  const u=new URL(paperURL(id,'en','https://example.org/quiz/?m=gpt#code'));
  assert.equal(u.search,'?paper=P3033001&lang=en');assert.equal(u.hash,'');
  assert.equal(new URL(paperURL(id)).search,'?paper=P3033001&lang=zh');
  assert.equal(new URL(paperURL(fixed,'zh')).search,'?classic=B&lang=zh');
  for(const lang of ['zh','en']){
    const text=prompt(id,{lang,model:'gpt'});
    const resultURL=new URL(text.split('\n')[1].split('](')[1].slice(0,-1));
    assert.equal(resultURL.searchParams.get('lang'),lang);
    assert.equal(resultURL.searchParams.get('m'),'gpt');
  }
  assert.throws(()=>paperURL(id,'zh','javascript:void(0)'));
  assert.throws(()=>createAttempt('Q1'));
});
test('ambiguous codes are rejected, equivalent fractions score exactly',()=>{
  const code=fixed+'-'+keys(fixed)+'-Z';
  const wrong=code.replace('4=5419','4=9145');
  assert.equal(resultOf(code.replace('8=1/11','8=2/22')).total,10);
  assert.equal(resultOf(code.replace('8=1/11','8=0.09')).total,9);
  assert.throws(()=>resultOf(code+'\n'+wrong));
  for(const broken of [code.replace('8=1/11','8=1/0'),code.replace('6=A','5=A'),code.slice(0,-2)])assert.ok(parseSubmission(broken).error);
  assert.equal(record({id:fixed,answers:'oops',time:1}),null);
  assert.equal(setting('<script>Hi</script>').includes('<'),false);
  assert.equal(record({...run(fixed,'x'),model:'constructor'}).model,'unknown');
  assert.equal(record({...run(fixed,'x'),model:['gpt']}).model,'unknown');
  assert.equal(grade(run(fixed,'gpt')).total,10);
});
test('random draws with different seeds cannot be merged',()=>{
  const a=run(randomAttempt('P3000001',7),'gpt');
  const b=run(randomAttempt('P3000002',7),'gpt');
  assert.equal(compare([a,b],a)[0].n,1);
});
