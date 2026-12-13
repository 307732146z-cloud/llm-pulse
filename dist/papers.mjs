// Version P3. The seed alone reproduces the public paper, never a user's history.
// Keep this generator stable once released. A different algorithm gets a new prefix.
export const paperPattern=/^P3\d{6}$/;
export const randomIdPattern=/^P3\d{6}T\d{5}R[123]$/;
export const seedOf=id=>randomIdPattern.test(id)?id.slice(0,8):null;
export const isRandom=id=>typeof id==='string'&&randomIdPattern.test(id);
const randomInt=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const pad=(n,width)=>String(n).padStart(width,'0');
function stream(state){
  return n=>{
    state=(state+0x6D2B79F5)>>>0;
    let x=state;
    x=Math.imul(x^(x>>>15),x|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return ((x^(x>>>14))>>>0)%n;
  };
}
function checksum(key){
  let v=0;
  for(const c of key)if(c>='0'&&c<='9')v=(v*3+Number(c))%10;
  return v;
}
export function randomAttempt(paper,batch=randomInt(10000)){
  if(!paperPattern.test(paper)||!Number.isInteger(batch)||batch<0||batch>9999)throw Error('Invalid paper');
  const head=paper+'T'+pad(batch,4);
  return head+checksum(head)+'R1';
}
export function validRandomId(id){
  return isRandom(id)&&Number(id.at(-3))===checksum(id.slice(0,-3));
}
function layout(paper){
  if(typeof paper!=='string'||!paperPattern.test(paper))throw Error('Unknown random paper');
  const rng=stream(Number(paper.slice(2)));
  return Array.from({length:10},(_,slot)=>4*slot+rng(4));
}
export function newPaper(previous){
  const old=paperPattern.test(previous)?layout(previous):null;
  const start=randomInt(1000000);
  // Adjacent random papers never reuse a template, including across app handoff.
  for(let i=0;i<1000000;i++){
    const code='P3'+pad((start+i)%1000000,6);
    if(!old||layout(code).every((t,k)=>t!==old[k]))return code;
  }
  throw Error('Cannot draw a new paper');
}
function gcd(a,b){return b?gcd(b,a%b):a}
function fraction(a,b){
  const f=gcd(a,b);
  return b===f?String(a/f):a/f+'/'+(b/f);
}
function build(t,rnd){
  const int=(a,b)=>a+rnd(b-a+1);
  const sample=a=>a[rnd(a.length)];
  const make=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
  const mix=arr=>{
    const a=Array.from(arr);
    for(let j=a.length-1;j>0;j--){
      const k=rnd(j+1);
      [a[k],a[j]]=[a[j],a[k]];
    }
    return a;
  };
  const digits=n=>make(n,()=>int(1,9)).join('');
  const chars=(set,n)=>make(n,()=>sample(set)).join('');
  const positions=(word,pred)=>Array.from(word).flatMap((v,i)=>pred(v,i)?[i+1]:[]);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const q=(input,answer,why,kind='number')=>({input,text:input,expected:String(answer),why,kind});
  const certain=!!rnd(2);
  switch(t){
    // Logic: counts and cycles, followed by constraints and multi-step deductions.
    case 0:{
      const a=int(4,28),b=int(5,31);
      return q(`小林排队前数第${a},后数第${b},共几人?`,a+b-1,
        `前面有 ${a-1} 人，后面有 ${b-1} 人，加上小林共 ${a+b-1} 人。`);
    }
    case 1:{
      const m=int(6,19),a=int(1,6),b=a+int(5,16);
      return q(`每${m}分钟发车,第${a}到第${b}班相隔几分钟?`,(b-a)*m,
        `两班之间有 ${b} − ${a} = ${b-a} 个间隔，共 ${(b-a)*m} 分钟。`);
    }
    case 2:{
      const d=int(1,7),n=int(39,250),v=(d-1+n)%7+1;
      return q(`今天周${d},${n}天后周几(周日算7)?`,v,
        `${n} 天是 ${Math.floor(n/7)} 整周又 ${n%7} 天。从周 ${d} 往后数 ${n%7} 天是周 ${v}。`);
    }
    case 3:{
      const m=int(4,13),n=int(53,208);
      return q(`从1到${m}循环报数,第${n}人报几?`,(n-1)%m+1,
        `第 1 人报 1。将 ${n-1} 除以 ${m} 取余再加 1，得到 ${(n-1)%m+1}。`);
    }
    case 4:{
      const a=int(4,17),b=a+int(2,12),v=a*b/gcd(a,b);
      return q(`两灯各隔${a},${b}秒闪,同闪几秒后再同闪?`,v,
        `再次同闪要等两个周期的最小公倍数。${a} × ${b} ÷ ${gcd(a,b)} = ${v} 秒。`);
    }
    case 5:{
      const a=mix('12345'),k=int(1,5),facts=mix(make(4,j=>a[j]+'早于'+a[j+1]));
      return q(`赛跑,${facts.join(',')},第${k}名几号?`,a[k-1],
        `串起先后关系，到达顺序是 ${a.join('、')}。第 ${k} 名是 ${a[k-1]} 号。`);
    }
    case 6:{
      const rise=int(4,10),fall=int(1,rise-1),h=int(rise+9,rise+40),n=Math.ceil((h-rise)/(rise-fall));
      return q(`井深${h}米,日爬${rise}米夜滑${fall}米,第几天出井?`,n+1,
        `每天一夜净升 ${rise-fall} 米。过 ${n} 夜已到 ${n*(rise-fall)} 米，第 ${n+1} 天爬出后不再下滑。`);
    }
    case 7:{
      const n=int(9,27),a=int(2,6),v=(n*(n-1)-a*(a-1))/2;
      return q(`${n}人两两握手1次,其中${a}人互不握,共几次?`,v,
        `所有人配对有 ${n*(n-1)/2} 对，减去这 ${a} 人内部的 ${a*(a-1)/2} 对，还剩 ${v} 对。`);
    }
    // Detail recognition: every string is made for the current seed.
    case 8:{
      const c=sample('rskt'),s=mix(c.repeat(int(6,11))+chars('uapz',int(8,12))).join('');
      const p=positions(s,x=>x===c);
      return q(`${s}里有几个${c}?`,p.length,`从左数，${c} 出现在第 ${p.join('、')} 位。`);
    }
    case 9:{
      const s=digits(14),n=int(3,8),p=mix(make(14,j=>j)).slice(0,n).sort((a,b)=>a-b);
      const b=Array.from(s,(x,i)=>p.includes(i)?String((Number(x)+int(1,8))%10):x).join('');
      return q(`${s}和${b}对应位有几处不同?`,n,`对齐这两串数字，第 ${p.map(i=>i+1).join('、')} 位不同。`);
    }
    case 10:{
      const s=mix('abcdefg'+chars('abcdefg',int(9,16))).join('');
      const counts=Array.from('abcdefg',c=>positions(s,x=>x===c).length);
      return q(`${s}中恰出现2次的字母有几种?`,counts.filter(n=>n===2).length,
        `逐个统计为 ${counts.map((n,i)=>'abcdefg'[i]+' × '+n).join('，')}。只数出现两次的种类。`);
    }
    case 11:{
      const s=chars('ABC',19),p=positions(s,(c,i)=>c===s[i+1]);
      return q(`${s}中相邻同字母几对(可重叠)?`,p.length,
        p.length?`逐个比较相邻字符，相同的起点是第 ${p.join('、')} 位。`:'每一对相邻字符都不同。');
    }
    case 12:{
      const [a,b]=sample(['XY','AB','TZ','KL']),token=a+b+a;
      const s=make(5,()=>sample([a+b,b+a,a+a+b,token])).join('')+token;
      const p=positions(s,(_,i)=>s.startsWith(token,i));
      return q(`${s}中${token}出现几次(可重叠)?`,p.length,
        `每次向右移一位，匹配起点是第 ${p.join('、')} 位。`);
    }
    case 13:{
      const [a,b]=sample(['KL','NM','VU','WX']),runs=make(5,()=>int(1,6)),s=runs.map(k=>a.repeat(k)).join(b);
      return q(`${s}中${a}最多连续几个?`,Math.max(...runs),
        `用 ${b} 分隔，各段 ${a} 的长度依次为 ${runs.join('、')}。`);
    }
    case 14:{
      const c=sample('MNPR'),s=mix(c.repeat(int(6,11))+chars('BKZ',12)).join(''),k=int(3,6);
      const p=positions(s,x=>x===c);
      return q(`${s}右起第${k}个${c}在左起第几位(从1起)?`,p.at(-k),
        `从右到左，${c} 对应的左起位置是 ${p.reverse().join('、')}，取第 ${k} 个。`);
    }
    case 15:{
      const [a,b]=sample(['AB','LR','PQ','EF']),s=a+chars(a+b,12)+b;
      const counts=positions(s,x=>x===a).map(p=>positions(s.slice(p),x=>x===b).length);
      return q(`${s}里左${a}右${b}共几对(不必相邻)?`,sum(counts),
        `每个 ${a} 右边可选的 ${b} 数依次为 ${counts.join('、')}，相加得 ${sum(counts)}。`);
    }
    // Mathematics: integer and exact rational answers.
    case 16:{
      const a=int(3,9),b=a+int(1,a-1),n=int(89,276);
      const na=Math.floor(n/a),nb=Math.floor(n/b),both=Math.floor(n/(a*b/gcd(a,b)));
      return q(`1~${n}中${a}或${b}的倍数共几个(去重)?`,na+nb-both,
        `${a} 的倍数有 ${na} 个，${b} 的倍数有 ${nb} 个，其中公倍数 ${both} 个。去重后有 ${na+nb-both} 个。`);
    }
    case 17:{
      const a=int(3,12),b=int(3,13),n=a+b;
      return q(`${a}红${b}蓝球,随机不放回抽2球,全红概率?`,fraction(a*(a-1),n*(n-1)),
        `先抽红球的概率为 ${a}/${n}，再抽红球的概率为 ${a-1}/${n-1}，两者相乘为 ${fraction(a*(a-1),n*(n-1))}。`);
    }
    case 18:{
      const n=int(5,12),mean=int(20,36),b=mean+(n-1)*sample([-1,1,2,3]),v=(n*mean-b)/(n-1);
      return q(`${n}个数均值${mean},去掉${b}后均值?`,v,
        `原总和 ${n*mean}，减去 ${b}，再除以剩下的 ${n-1} 个数，得到 ${v}。`);
    }
    case 19:{
      const a=int(3,9),b=int(6,12),m=sample([7,11,13,17,19]);
      let x=1;
      const seq=make(b,()=>x=x*a%m);
      return q(`${a}的${b}次方除以${m}余几?`,x,`每乘一次 ${a} 就除以 ${m} 取余。余数依次为 ${seq.join('、')}。`);
    }
    case 20:{
      const a=int(2,5),b=int(a+1,a+5),x=int(3,17),y=int(3,19),m=a*x+b*y,n=b*x+a*y;
      return q(`${a}x+${b}y=${m},${b}x+${a}y=${n},x=?`,x,
        `第二式乘 ${b} 后减去第一式的 ${a} 倍，消去 y，得到 ${b*b-a*a}x = ${b*n-a*m}，所以 x = ${x}。`);
    }
    case 21:{
      const s=int(4,10),lo=Math.max(1,s-6),hi=Math.min(6,s-1),d=int(lo,hi);
      const count=hi-lo+1,good=d*2===s?1:2;
      return q(`独立公平双骰(1~6),和为${s}时至少1枚为${d}的概率?`,fraction(good,count),
        `第一枚可以是 ${lo} 到 ${hi}，第二枚随之确定，共 ${count} 种等可能的有序结果。其中 ${good===1?'双骰相同，只有一组符合':'一枚为 '+d+'、另一枚为 '+(s-d)+'，有两种顺序'}，概率为 ${fraction(good,count)}。`);
    }
    case 22:{
      const m=int(4,11),w=int(4,12),t=int(1,2),s=t===1?m:w,p=t===1?w:m;
      return q(`${m}男${w}女选3人,恰${t}男有几种选法?`,s*p*(p-1)/2,
        `选 ${t} 名男性和 ${3-t} 名女性。一组单选有 ${s} 种，另一组选两人有 ${p} × ${p-1} ÷ 2 = ${p*(p-1)/2} 种，相乘得 ${s*p*(p-1)/2} 种。`);
    }
    case 23:{
      const cost=int(2,16)*100,p=int(1,6)*10,r=int(1,6)*10,mid=cost*(100+p)/100,v=mid*(100-r)/100;
      return q(`${cost}元先涨${p}%再降${r}%,现价几元?`,v,`上涨后为 ${mid} 元，降价以此为基数。${mid} × ${100-r}% = ${v} 元。`);
    }
    // Instruction following: check strings of digits exactly.
    case 24:{
      const s=digits(10),odd=!!rnd(2),a=Array.from(s).filter((_,i)=>i%2===(odd?0:1)).join('');
      return q(`${s}只留${odd?'奇':'偶'}数位(左起1)后倒序?`,Array.from(a).reverse().join(''),
        `先取第 ${odd?'1、3、5、7、9':'2、4、6、8、10'} 位得到 ${a}，再从右往左读。`,'digits');
    }
    case 25:{
      const a=String(int(1,9)),b=String(Number(a)%9+1),s=mix(a+a+digits(6)).join('');
      const rev=Array.from(s).reverse().join('');
      return q(`${s}先倒序再把所有${a}换成${b},结果?`,rev.replaceAll(a,b),
        `倒序后是 ${rev}，再把每个 ${a} 改成 ${b}。`,'digits');
    }
    case 26:{
      const s=digits(9),k=int(2,7),n=int(5,8),turn=s.slice(k)+s.slice(0,k);
      return q(`${s}循环左移${k}位后取前${n}位?`,turn.slice(0,n),
        `将开头 ${k} 位移到末尾得到 ${turn}，再取左边 ${n} 位。`,'digits');
    }
    case 27:{
      const s=chars('12345678',15),asc=!!rnd(2);
      const a=Array.from(new Set(s)).sort((x,y)=>asc?x-y:y-x);
      return q(`${s}去重后按${asc?'升':'降'}序拼接?`,a.join(''),`每种数字只留一次，按${asc?'从小到大':'从大到小'}排列是 ${a.join('、')}。`,'digits');
    }
    case 28:{
      let x=int(11,49);
      const n=int(6,11),a=int(2,8)*2+1,seq=[x];
      for(let j=0;j<n;j++)seq.push(x=x%2?x+a:x/2);
      return q(`x=${seq[0]},重复${n}轮:奇则加${a},偶则减半,最终x?`,x,
        `初值不算一轮。按顺序计算得到 ${seq.join(' → ')}。`);
    }
    case 29:{
      const s=digits(9),p=mix('123456789').slice(0,7),a=p.map(i=>s[i-1]);
      return q(`${s}按第${p.join(',')}位拼接(左起1)?`,a.join(''),
        `依次取出 ${a.join('、')}，按指定顺序拼在一起。`,'digits');
    }
    case 30:{
      const s=digits(8),parts=s.match(/../g);
      return q(`${s}每2位一组,仅组内倒序再拼接?`,parts.map(p=>p[1]+p[0]).join(''),
        `原来的分组是 ${parts.join('、')}。交换每组两个数字，组与组之间保持原顺序。`,'digits');
    }
    case 31:{
      const x=String(int(1,9)),a=chars('123456789'.replace(x,''),10);
      const s=mix(a+x.repeat(int(2,5))).join(''),left=s.replaceAll(x,'');
      return q(`${s}删掉所有${x}再取偶数位拼接(左起1)?`,Array.from(left).filter((_,i)=>i%2).join(''),
        `删除 ${x} 后为 ${left}，重新编号，取第 2、4、6、8、10 位。`,'digits');
    }
    // Sufficiency: both solvable and underdetermined cases, with counterexamples.
    case 32:{
      const m=int(8,43),a=int(2,m-1),n=2*m;
      return certain?q(`a+b=${n},a=${a},b=?`,n-a,`将 a 代入，b = ${n} − ${a} = ${n-a}。`)
        :q(`a+b=${n},a>b>0,b=?`,'X',`b 可以是 1 或 2，a 分别为 ${n-1} 或 ${n-2}，都满足条件。`);
    }
    case 33:{
      const [a,b,c]=mix('123');
      return q(`三人身高${a}>${b},${certain?b+'>'+c:c+'>'+b},最高几号?`,certain?a:'X',
        certain?`从高到低为 ${a}、${b}、${c} 号。`:`${a} 和 ${c} 号都比 ${b} 号高，两人之间的高矮无法确定。`);
    }
    case 34:{
      const k=int(4,16),v=certain?sample([13,17,19,23,29,31,37,41,43,47]):2*k;
      return q(`正整数a<b,a*b=${v},a=?`,certain?1:'X',
        certain?`${v} 是质数，只能拆为 1 和 ${v} 两个正因数相乘。`:`(1, ${v}) 和 (2, ${k}) 都是可行的 (a, b)。`);
    }
    case 35:{
      const w=int(4,14),d=int(3,11),s=w*2+d;
      return q(`长方形周长${2*s},长比宽${certain?'多'+d:'大'},宽=?`,certain?w:'X',
        certain?`长加宽为 ${s}，减去差 ${d} 再除以 2，得到宽为 ${w}。`:`长和宽可以是 ${s-1} 和 1，也可以是 ${s-2} 和 2。`);
    }
    case 36:{
      const mid=int(3,8),n=2*mid-1,mean=int(18,40),k=certain?mid:mid+sample([-2,-1,1,2]);
      return q(`${n}项递增等差数列均值${mean},第${k}项?`,certain?mean:'X',
        certain?`等差数列首尾配对平均值相同，第 ${mid} 项正是中间项，等于均值 ${mean}。`:`中间的第 ${mid} 项为 ${mean}。若公差为 1 或 2，第 ${k} 项分别为 ${mean+k-mid} 或 ${mean+2*(k-mid)}。`);
    }
    case 37:{
      const m=int(8,31),n=m+int(2,19);
      return q(`a+b=${n},b+c=${m},a${certain?'-':'+'}c=?`,certain?n-m:'X',
        certain?`用第一式减去第二式，b 抵消，a − c = ${n} − ${m} = ${n-m}。`:`a + c = ${n+m} − 2b。令 b 等于 1 或 2，会得到 ${n+m-2} 或 ${n+m-4}。`);
    }
    case 38:{
      const n=int(25,46),a=n-int(5,10),b=n-int(6,12),v=a+b-n;
      return q(`${n}人,会唱${a},会跳${b}${certain?',均至少会1项':''},两项都会几人?`,certain?v:'X',
        certain?`会唱和会跳的人数相加，多算了两项都会的人。${a} + ${b} − ${n} = ${v}。`:`若每人至少会一项，两项都会的有 ${v} 人；若有 1 人两项都不会，则有 ${v+1} 人两项都会。`);
    }
    case 39:{
      const m=int(6,17),x=int(20,99),lo=x-int(1,m-1),hi=x+(certain?0:m)+int(1,m-1);
      return q(`整数x在${lo}~${hi}内,除以${m}余${x%m},x=?`,certain?x:'X',
        certain?`${x} 符合条件。相邻两个同余的整数是 ${x-m} 和 ${x+m}，都在范围外。`:`${x} 和 ${x+m} 均在范围内，且除以 ${m} 的余数相同。`);
    }
    default:throw Error('Invalid template');
  }
}
export function randomQuestions(code){
  const types=layout(code);
  const rnd=stream(Number(code.slice(2))^0x5bf03635);
  const list=types.map(type=>({...build(type,rnd),type,group:Math.floor(type/8)}));
  for(let j=list.length-1;j>0;j--){
    const k=rnd(j+1);
    [list[k],list[j]]=[list[j],list[k]];
  }
  return list.map((q,i)=>({...q,n:i+1}));
}
