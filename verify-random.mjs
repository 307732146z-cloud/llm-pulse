import assert from 'node:assert/strict';
import {randomQuestions,newPaper,randomAttempt,validRandomId,seedOf} from './dist/papers.mjs';
import {grade,numOf,nextRound,promptFor,parseSubmission,targetFor,paperLink,paperName,validRecord,keyOf,seriesFor,display} from './dist/assessment.mjs';

import {prompt as livePrompt} from './dist/pulse.mjs';

const seq=(from,to)=>Array.from({length:to-from+1},(_,k)=>from+k);
const count=(s,c)=>s.split(c).length-1;
function ratio(x,y){
  for(let k=y;k>0;k--)if(x%k===0&&y%k===0)return k===y?String(x/y):(x/k)+'/'+(y/k);
}
function peers(n,cb){let v=0;for(let i=1;i<=n;i++)for(let j=i+1;j<=n;j++)if(cb(i,j))v++;return v}
// Derive the answers again using only the human-facing prompt and task family.
// In particular, don't rely on the answer key when checking solvability.
function solve({type,input:s}){
  const nums=s.match(/\d+/g)||[],[a,b,c,d,e,f]=nums.map(Number);
  const s0=nums[0],w=s.match(/^[A-Za-z]+/)?.[0];
  let i=0,v=0;
  switch(type){
    case 0:return seq(1,100).find(n=>n-a+1===b);
    case 1:return seq(b,c-1).reduce(n=>n+a,0);
    case 2:i=a;for(let j=0;j<b;j++)i=i%7+1;return i;
    case 3:return seq(1,c).map(j=>j%b||b).at(-1);
    case 4:return seq(1,a*b).find(j=>!(j%a)&&!(j%b));
    case 5:{
      const edges=Array.from(s.matchAll(/(\d)早于(\d)/g),m=>m.slice(1,3));
      let x='12345'.split('').find(k=>!edges.some(y=>y[1]===k));
      for(let j=1;j<Number(nums.at(-1));j++)x=edges.find(edge=>edge[0]===x)[1];
      return x;
    }
    case 6:while(++i<=100){v+=b;if(v>=a)return i;v-=c}break;
    case 7:return peers(a,(x,y)=>x>c||y>c);
    case 8:return count(w,s.match(/几个([a-z])/)[1]);
    case 9:return [...s0].filter((x,j)=>x!==nums[1][j]).length;
    case 10:return [...new Set(w)].filter(x=>count(w,x)===2).length;
    case 11:return [...w].filter((x,j)=>j&&x===w[j-1]).length;
    case 12:return [...w.matchAll(new RegExp('(?='+s.match(/中([A-Z]+)/)[1]+')','g'))].length;
    case 13:return Math.max(...w.match(new RegExp(s.match(/中([A-Z])/)[1]+'+','g')).map(x=>x.length));
    case 14:for(i=w.length-1;i>=0;i--)if(w[i]===s.match(/个([A-Z])/)[1]&&++v===a)return i+1;break;
    case 15:return peers(w.length,(i,j)=>w[i-1]===s.match(/左([A-Z])/)[1]&&w[j-1]===s.match(/右([A-Z])/)[1]);
    case 16:return seq(a,b).filter(x=>!(x%c)||!(x%d)).length;
    case 17:return ratio(peers(a+b,(x,y)=>y<=a),peers(a+b,()=>true));
    case 18:return seq(1,100).find(x=>x*(a-1)+c===a*b);
    case 19:return Number(BigInt(a)**BigInt(b)%BigInt(c));
    case 20:for(let x=1;x<20;x++)for(let y=1;y<20;y++)if(a*x+b*y===c&&d*x+e*y===f)return x;break;
    case 21:{
      const pairs=seq(1,6).flatMap(x=>seq(1,6).map(y=>[x,y])).filter(([x,y])=>x+y===c);
      return ratio(pairs.filter(([x,y])=>x===e||y===e).length,pairs.length);
    }
    case 22:{
      for(let x=1;x<=a+b;x++)for(let y=x+1;y<=a+b;y++)for(let z=y+1;z<=a+b;z++)
        if([x,y,z].filter(j=>j<=a).length===d)v++;
      return v;
    }
    case 23:return Math.round(a*(1+b/100)*(1-c/100));
    case 24:return [...s0].reverse().filter((_,j)=>j%2===(s.includes('奇')?1:0)).join('');
    case 25:return [...s0.split(nums[1]).join(nums[2])].reverse().join('');
    case 26:{const A=[...s0];for(i=0;i<b;i++)A.push(A.shift());return A.slice(0,c).join('')}
    case 27:{const u=seq(1,8).filter(i=>s0.includes(String(i)));return (s.includes('升')?u:u.reverse()).join('')}
    case 28:v=a;for(i=0;i<b;i++)v=(v&1)?v+c:v>>1;return v;
    case 29:return nums.slice(1,-1).map(n=>s0[+n-1]).join('');
    case 30:return s0.replace(/(\d)(\d)/g,'$2$1');
    case 31:return s0.split(nums[1]).join('').replace(/\d(\d)/g,'$1');
    case 32:return s.includes('a>b')?'X':a-b;
    case 33:return b===d?'X':a;
    case 34:{const choices=seq(1,a).filter(n=>n*n<a&&a%n===0);return choices.length>1?'X':choices[0]}
    case 35:{const widths=seq(1,a).filter(x=>2*(a/2-x) > a/2 && (b===undefined||a/2-x===x+b));return widths.length===1?widths[0]:'X'}
    case 36:{const terms=[1,2].map(k=>b+k*(c-(a+1)/2));return terms[0]===terms[1]?terms[0]:'X'}
    case 37:{
      const possible=[1,2].map(y=>s.includes('a+c')?(a-y)+(b-y):(a-y)-(b-y));
      return possible[0]===possible[1]?possible[0]:'X';
    }
    case 38:{
      const possible=seq(0,Math.min(b,c)).filter(x=>b+c-x<=a&&(!s.includes('至少')||b+c-x===a));
      return possible.length===1?possible[0]:'X';
    }
    case 39:{const possible=seq(a,b).filter(x=>x%c===d);return possible.length===1?possible[0]:'X'}
  }
  throw Error('Missing solution: '+s);
}
const codes=Array.from({length:2000},(_,i)=>'P3'+String((i*9973)%1000000).padStart(6,'0'));
const types=new Map();
let max=0,previous,covered=false;
for(const paper of codes){
  const take=randomAttempt(paper),qs=randomQuestions(paper);
  assert(validRandomId(take));
  assert.equal(numOf(take),1);
  assert.equal(new URL(paperLink(take)).searchParams.get('paper'),paper);
  assert(!paperLink(take).includes('#'));
  assert.equal(new Set(qs.map(q=>q.input)).size,10);
  const patterns=qs.map(q=>q.type>>2).sort((x,y)=>x-y);
  assert.deepEqual(patterns,seq(0,9));
  for(const q of qs){
    types.set(q.type,(types.get(q.type)||0)+1);
    assert.equal(q.expected,String(solve(q)),paper+' '+q.input);
    assert(q.why.length>5);
    assert(!display(q,q.expected).includes('undefined'));
  }
  const answers=qs.map(q=>q.n+'='+q.expected).join(',');
  const input={id:take,answers},source=promptFor(take);
  const liveLength=('https://chatgpt.com/?q='+encodeURIComponent(livePrompt(take,{model:'gpt'}))).length;
  max=Math.max(max,liveLength,targetFor(take).length);
  assert(liveLength<2000);
  assert(targetFor(take).length<2000);
  assert(!source.includes(answers));
  const actual=source.split('\n').slice(1,4).join('\n').replaceAll('ANS',answers);
  assert(actual.startsWith('[查看成绩]('));
  assert.deepEqual(parseSubmission(actual.split('\n')[0]).result,input);
  assert.deepEqual(parseSubmission(actual.split('\n').at(-1)).result,input);
  assert.deepEqual(parseSubmission(actual).result,input);
  assert(validRecord({...input,time:Date.now()}));
  assert.deepEqual(grade(input).counts,[2,2,2,2,2]);
  const r2=nextRound(take,2),r3=nextRound(take,3);
  assert.equal(promptFor(r2).replaceAll(r2,take),source);
  assert.equal(promptFor(r3).replaceAll(r3,take),source);
  const swapped=newPaper(paper);
  assert(!randomQuestions(swapped).some(q=>qs.some(p=>p.type===q.type||p.input===q.input)));
  const bad=keyOf(input).replace(/^(P3)(\d)/,(_,p,n)=>p+((+n+1)%10));
  assert(!parseSubmission(bad).result);
  if(qs.some(q=>q.kind==='digits')){
    const n=qs.find(q=>q.kind==='digits').n;
    assert.equal(grade({...input,answers:answers.replace(new RegExp('(^|,)'+n+'='),'$&0')}).total,9);
    covered=true;
  }
  if(previous){
    const answers2=qs.map(q=>q.n+'='+(q.n===1?(q.expected==='X'?'1':'X'):q.expected)).join(',');
    const series=seriesFor([previous,input,{...input,id:r2,answers:answers2},input],r2);
    assert.equal(series.number,2);
    assert.deepEqual(series.mixed,[1]);
    assert.equal(series.mean,95);
  }
  previous=input;
}
assert(covered);
assert.equal(types.size,40);assert(Math.min(...types.values())>300);
console.log('Checked 20,000 answers against independent solvers, 40 types, retests, share URLs, no repeated type on redraw. Max URL length sampled:',max);
const seed='P3010623', id=randomAttempt(seed,17),q=randomQuestions(seed);
console.log(paperName(id),keyOf({id,answers:q.map(item=>item.n+'='+item.expected).join(',')}));
assert.equal(seedOf(id),seed);
const moved='P3504619T95004R2-ANS-1=8,2=88156,3=2/5,4=130,5=26,6=21,7=3,8=119,9=X,10=16';
const valid=parseSubmission(moved.replace('-ANS-','-')+'-Z').result;
assert.deepEqual(parseSubmission(moved),{confirm:valid});
assert.equal(grade(valid).total,8);
assert.deepEqual(parseSubmission(moved+'-Z'),{result:valid});
assert.deepEqual(parseSubmission(moved+'\n备用码 '+moved),{result:valid});
assert(parseSubmission(moved.replace('2=88156,','')).error);
assert(parseSubmission(moved.replace('2=88156','1=88156')).error);
assert(parseSubmission(moved+'\n备用码 '+moved.replace('5=26','5=X')).error);

