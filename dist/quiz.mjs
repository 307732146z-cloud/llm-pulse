// Three stable forms. Changing the answer key requires a new form letter.
export const base = 'https://gpt-pulse-check.lithekestrel10.chatgpt.site/';
export const dimensions = ['逻辑推理', '细节识别', '数学计算', '指令执行', '信息判断'];
export const letters = 'ABCD';
export const forms = ['A','B','C'];
const pick = (i, ...variants) => variants[i];
function question(group, text, choices, value, why) {
  const options = choices.split(' ');
  const index = options.indexOf(String(value));
  if (options.length !== 4 || index < 0 || new Set(options).size !== 4) throw Error('Invalid question');
  return {group, text, options, correct:letters[index], why};
}
export function paper(form) {
  const i = forms.indexOf(form);
  if (i < 0) throw Error('Unknown test form');
  const select = (...args) => pick(i, ...args);
  const folds = select(3,4,5);
  const chars = select('rarrabrrarrrabr','tattbtaattatattt','sbasasssabasasss');
  const target = chars[0];
  const spots = Array.from(chars, (c,j) => c === target ? j+1 : null).filter(Boolean);
  const limit = select(120,150,180);
  const seq = select('73582416','96184357','57361842');
  const kept = Array.from(seq).filter((_,j)=>j%2===0).join('');
  const word = select('ABABAABABABABA','TTATATTATATATA','XYYXYXYXXYXYXYY');
  const part = select('ABA','TAT','XYX');
  const match = Array.from(word,(_,j) => word.startsWith(part,j) ? j+1 : null).filter(Boolean);
  const face = select(4,3,5);
  const sum = select(10,6,8);
  const start = select(7,9,11), steps = select(7,8,7);
  const states = [start];
  for(let j=0;j<steps;j++){
    const x=states.at(-1);
    states.push(x%2 ? 3*x+1 : x/2);
  }
  const [p,q,r,s]= select('甲乙丙丁','丙丁乙甲','乙甲丁丙');
  const pos = select(2,3,1);
  const order = [r,p,s,q];
  const younger = select('红比蓝重，绿比蓝重','蓝比红重，绿比蓝重','红比绿重，绿比蓝重');
  const days = select(5,7,9);
  return [
    question(0, `一根绳连续对折${folds}次，从折好后的正中间一刀剪断所有层，展开共几段？`,
    select('7 8 9 16','17 8 16 32','31 32 64 33'), 2**folds+1,
    `对折 ${folds} 次后有 ${2**folds} 层。剪在中间，原绳上就有 ${2**folds} 个不同的切口。切口数加一，得到 ${2**folds+1} 段。`),
    question(1,`${chars} 中有几个 ${target}？`,select('8 9 10 11','7 8 9 10','9 8 10 7'), spots.length,
    `从左往右数，字母 ${target} 在第 ${spots.join('、')} 位，共 ${spots.length} 个。`),
    question(2,`1到${limit}的整数中，有多少个数含数字1？`,select('40 41 39 42','69 71 70 72','99 100 101 102'),19+limit-99,
    `1 至 99 里，十位是 1 的有 10 个，个位是 1 的也有 10 个。11 重复计算一次，共 19 个。100 至 ${limit} 全部符合，再加 ${limit-99} 个。`),
    question(3,`${seq} 从左起第1位开始，只留奇数位置上的数字，再倒序。结果？`,select('7521 3876 6713 1257','5419 9145 7386 6837','5364 2867 4135 5314'),
    [...kept].reverse().join(''),`取第 1、3、5、7 位得到 ${kept}，再反过来写成 ${[...kept].reverse().join('')}。看的是位置的奇偶。`),
    question(4,`三个球，${younger}。哪个最重？`,'红 蓝 绿 无法确定',select('无法确定','绿','红'),
    select('只知道红球和绿球都比蓝球重，缺少红球与绿球之间的比较。','从重到轻依次是绿、蓝、红。','从重到轻依次是红、绿、蓝。')),
    question(0,`四人排成一行，${r}紧挨在${p}左边，${q}在${p}右边但不挨着。从左数第${pos}位是谁？`,
    '甲 乙 丙 丁',order[pos-1],`${r}和${p}必须相邻。${p}和${q}之间还要隔开一人，四个位置只能排成「${order.join('、')}」。`),
    question(1,`${word} 中连续子串 ${part} 出现几次？允许重叠。`,
    select('3 4 6 5','4 5 6 7','3 2 5 4'),match.length,
    `逐位检查，${part} 的起点是第 ${match.join('、')} 位，共 ${match.length} 次。不同匹配可以共用字母。`),
    question(2,`两枚公平六面骰独立掷出，已知至少一枚为${face}，点数和为${sum}的概率？`,
    select('1/6 2/11 1/11 1/3','1/6 2/11 1/12 1/11','2/11 1/6 1/11 1/3'),sum===2*face?'1/11':'2/11',
    `区分两枚骰子，至少一枚是 ${face} 的等可能结果有 6 + 6 − 1 = 11 种。其中${sum===2*face?`只有 (${face}, ${face}) 一种符合`:`(${face}, ${sum-face}) 和 (${sum-face}, ${face}) 两种符合`}。`),
    question(3,`x=${start}，重复${steps}轮，每轮若x为奇数就变为3x+1，否则减半。最后x是？`,
    select('13 26 52 40','13 26 52 10','40 26 20 13'),states.at(-1),
    `初值不算一轮。依次得到 ${states.join(' → ')}，最后为 ${states.at(-1)}。`),
    question(4,`一个递增等差数列有${days}项，平均数是20。第${select(3,2,6)}项是多少？`,
    select('16 18 20 无法确定','18 20 无法确定 16','20 无法确定 22 24'), select('20','无法确定','无法确定'),
    select('等差数列有 5 项时，平均数正好等于中间的第 3 项，所以是 20。','中间的第 4 项是 20，但公差未知。若公差为 1 或 2，第 2 项就分别是 18 或 16。','中间的第 5 项是 20，公差为 1 或 2 都符合条件。第 6 项可能是 21 或 22。'))
  ];
}
export function newId(form='A'){
  if (!forms.includes(form)) throw Error('Unknown form');
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return form + String(values[0] % 1000000).padStart(6,'0');
}
export function promptFor(id) {
  if(!/^[ABC]\d{6}$/.test(id)) throw Error('Unknown round');
  // Keep the entire percent-encoded deep link short enough for mobile webviews.
  const i = forms.indexOf(id[0]);
  const pickOne = (...items)=>items[i];
  const qs = paper(id[0]);
  const [p,q,r] = pickOne('甲乙丙','丙丁乙','乙甲丁');
  const brief = [
    `绳对折${3+i}次后从正中一刀剪断所有层,共几段?`,
    `${qs[1].text.split(' ')[0]} 有几个${qs[1].text[0]}?`,
    `1~${120+i*30}中含数字1的整数个数?`,
    `${qs[3].text.slice(0,8)}只留奇数位(左起1)再倒序?`,
    `重量:${pickOne('红>蓝,绿>蓝','蓝>红,绿>蓝','红>绿,绿>蓝')},最重?`,
    `四人排一行,${r}紧邻${p}左,${q}在${p}右且不邻${p},左起第${pickOne(2,3,1)}位?`,
    `${qs[6].text.split(' ')[0]} 含几个${pickOne('ABA','TAT','XYX')}(可重叠)?`,
    `2 fair independent d6, P(sum=${pickOne(10,6,8)}|at least one ${pickOne(4,3,5)})?`,
    `x=${7+i*2};repeat ${pickOne(7,8,7)} times: x=(odd(x)?3*x+1:x/2). x=?`,
    `${5+2*i}项递增等差数列均值20,第${pickOne(3,2,6)}项?`
  ];
  const lines=qs.map((item,i)=> `${i+1}) ${brief[i]} ${item.options.map((opt,j)=>letters[j]+'.'+opt.replace('无法确定','不定')).join(' ')}`);
  return [`10题单选,不用工具。将两处ANS换成按序的10个选项字母(无空格),只回以下Markdown:`,
  `备用码 ${id}-ANS`,'',`[查看成绩](${base}#${id}-ANS)`,...lines].join('\n');
}
export function targetFor(id){return 'https://chatgpt.com/?q='+encodeURIComponent(promptFor(id));}
export function readCode(raw,defaultId) {
  if (typeof raw !== 'string' || raw.length > 3000) return null;
  let clean = raw.normalize('NFKC').toUpperCase().trim().replace(/[\u200b-\u200d\ufeff]/g,'');
  try{ clean=decodeURIComponent(clean).toUpperCase(); }catch{}
  // A pasted reply can contain the link as well as the duplicate backup code.
  const matches = [...clean.matchAll(/(?:^|[^A-Z0-9])([ABC]\d{6})[-–—_: ]((?:[A-D][ \t,、-]*){9}[A-D])(?![A-Z0-9])/g)].map(m=>[m[0],m[1],m[2].replace(/[^A-D]/g,'')]);
  if(matches.length) {
    const [,id,answers]=matches[0];
    if(matches.every(m=>m[1]===id&&m[2]===answers)) return {id,answers};
    return null;
  }
  if(defaultId && /^[ABC]\d{6}$/.test(defaultId)){
    let short=clean.replace(/[\s,，、\-]/g,'');
    if(/^[ABCD]{10}$/.test(short)) return {id:defaultId,answers:short};
  }
  return null;
}
export function grade({id,answers}) {
  if(!/^[ABC]\d{6}$/.test(id) || !/^[A-D]{10}$/.test(answers)) throw Error('Incomplete response');
  const questions=paper(id[0]).map((q,i)=>({...q,reply:answers[i],right:q.correct===answers[i]}));
  return {id,answers,questions,total:questions.filter(q=>q.right).length,counts:dimensions.map((_,i)=>questions.filter(q=>q.group===i&&q.right).length)};
}

