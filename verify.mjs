import assert from 'node:assert/strict';
import {base,forms,letters,grade,readCode,paper,promptFor,targetFor,newId} from './dist/quiz.mjs';
import fs from 'node:fs';
const fixedKeys=['CBADDACBAC','ADCACABDCC','DABCADDACB'];
const dit=(qs,i)=>qs[i].options[letters.indexOf(qs[i].correct)];
const permutations=s=>s.length<=1?[s]:Array.from(s).flatMap(ch=>permutations(s.replace(ch,'')).map(rest=>ch+rest));
for(const [i,f] of forms.entries()) {
  const id=newId(f);
  const info=paper(f);
  const prompt=promptFor(id),link=targetFor(id);
  assert.equal(new URL(link).searchParams.get('q'),prompt);
  assert(link.length<2000);
  assert.equal(new URL(link).origin,'https://chatgpt.com');
  const rows=prompt.split('\n').slice(4);
  assert.equal(rows.length,10);
  assert(prompt.includes('[查看成绩]('+base+'#'+id+'-ANS)'));
  rows.forEach((row,k)=>{
    assert(row.startsWith(k+1+') '));
    info[k].options.forEach((c,j)=>assert(row.includes(letters[j]+'.'+c.replace('无法确定','不定'))));
  });
  assert.equal(dit(info,0),String([9,17,33][i]));
  const str=rows[1].split(' ')[1];
  assert.equal(Number(dit(info,1)),str.split(['r','t','s'][i]).length-1);
  let count=0;
  for(let n=1;n<=[120,150,180][i];n++)if(String(n).includes('1'))count++;
  assert.equal(Number(dit(info,2)),count);
  const digits=rows[3].substring(3,11);
  assert.equal(dit(info,3),[6,4,2,0].map(j=>digits[j]).join(''));
  const [p,q,r]=['甲乙丙','丙丁乙','乙甲丁'][i];
  const orders=permutations('甲乙丙丁').filter(o=>o.includes(r+p) && o.indexOf(q)-o.indexOf(p)>=2);
  assert.equal(orders.length,1);
  assert.equal(dit(info,5),orders[0][[1,2,0][i]]);
  const word=rows[6].split(' ')[1];
  assert.equal(Number(dit(info,6)),word.match([/(?=ABA)/g,/(?=TAT)/g,/(?=XYX)/g][i]).length);
  let pairs=0,good=0;
  const face=[4,3,5][i],sum=[10,6,8][i];
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a===face||b===face){pairs++;if(a+b===sum)good++}
  assert.equal(dit(info,7),good+'/'+pairs);
  assert.equal(Number(dit(info,8)),[13,52,20][i]);
  assert.equal(dit(info,9),['20','无法确定','无法确定'][i]);
  const answers=fixedKeys[i];
  assert.equal(info.map(q=>q.correct).join(''),answers);
  for(const s of [id+'-'+answers,'备用码 '+id+'-'+answers,base+'?utm_source=chatgpt.com#'+id+'-'+answers,encodeURIComponent('#'+id+'-'+answers),'备用码 '+id+'-'+answers+'\n[查看成绩]('+base+'#'+id+'-'+answers+')',id+'-'+answers.slice(0,4)+' '+answers.slice(4),answers.toLowerCase()])assert.deepEqual(readCode(s,id),{id,answers});
  for(const s of ['','#'+id+'-ANS',id+'-BBBBB','AAAAAAAABBCC','0001010101',id+'-XXXXXXXXXX','BADACABC',id+'-'+answers+'X',id+'-'+answers+' '+id+'-AAAAAAAAAA'])assert.equal(readCode(s,id),null);
  const x=grade({id,answers});
  assert.equal(x.total,10);assert.deepEqual(x.counts,[2,2,2,2,2]);
  for(let j=0;j<1024;j++){
    let correct=0;
    let reply=Array.from(answers,(a,k)=>{
      if((1<<k)&j){correct++;return a}
      return a==='B'?'A':'B';
    }).join('');
    let r=grade({id,answers:reply});
    assert.equal(r.total,correct);
    assert.equal(r.counts.reduce((a,b)=>a+b),correct);
  }
  console.log('Passed',f,10,'items,',link.length,'URL characters, all 1024 score patterns');
}
const index=fs.readFileSync('dist/index.html','utf8');
assert(index.includes(base+'cover.png'));
for (const [,filename] of index.matchAll(/(?:src|href)="\.\/([^"]+)"/g))assert(fs.existsSync('dist/'+filename.split('?')[0]));
const banner=fs.readFileSync('dist/cover.png');assert.equal(banner.readUInt32BE(16),1200);assert.equal(banner.readUInt32BE(20),630);
console.log('Complete');
