import {firstRound, nextRound, numOf, isAttempt, paperName, parseSubmission, keyOf, grade, display, isOld, forms, dimensions, groupOf} from './assessment.mjs';
import {newPaper, paperPattern, seedOf, randomAttempt} from './papers.mjs';
import {newId as legacyId} from './quiz.mjs';
import {prompt,modelId,models,locale,setting,paperOf,paperURL,record,compare,rounds,items} from './pulse.mjs?v=9';

const $=s=>document.querySelector(s);
const home=$('#home'),report=$('#report'),modal=$('#dialog'),body=$('#details'),start=$('#start');
const icon=name=>`<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const STORAGE='pulse-results-1', PENDING='pulse-attempts-4', LAST='pulse-last-paper-3';
const urls={claude:'https://claude.ai/new',gemini:'https://gemini.google.com/app',deepseek:'https://chat.deepseek.com/',qwen:'https://chat.qwen.ai/',gpt:'https://chatgpt.com/'};
const params=new URLSearchParams(location.search);
const root=/^https?:$/.test(location.protocol)?new URL('./',location.href).href:undefined;
const shared=params.get('paper')?.toUpperCase();
const fixed=params.get('classic')?.toUpperCase();
const entry=paperPattern.test(shared)?shared:forms.includes(fixed)?fixed:'new';
let memory=[],planned=[],failed=false,current=null,round,mode=entry,context,toastTimer,legacyLetters;
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
// Older shared links were generated in Chinese before the locale option existed.
let lang=locale(params.get('lang')||((shared||fixed||params.has('m'))?'zh':read('pulse-lang',null)));
let model=modelId(params.get('m')||read('pulse-model',null));
if(model==='unknown')model='gpt';
let note=setting(read('pulse-flavor-'+model,''));
const t=(zh,en)=>lang==='en'?en:zh;
const categories=()=>t(dimensions,['Logic','Detail','Math','Rules','Evidence']);
const name=m=>m==='other'?t('其他模型','Other'):models[m]||t('未标注','Unlabeled');
const tag=d=>name(d.model)+(d.setting?' · '+esc(d.setting):'');
const title=id=>t(paperName(id),seedOf(id)?'Paper '+seedOf(id).slice(2):'Paper '+id[0]);
const caption=d=>title(d.id)+' · '+(isOld(d)?t('旧版选择题','Legacy'):t('第 '+numOf(d.id)+' 轮','Round '+numOf(d.id)));
const info=(id,p=model,n=note,l=lang)=>({id,model:p,setting:n,lang:l});
function historyList(){
  if(!failed){
    const data=read(STORAGE,[]);
    if(Array.isArray(data)){
      const seen=new Set();
      memory=data.slice(0,120).map(record).filter(d=>d&&!seen.has(d.id)&&seen.add(d.id));
    }
  }
  return memory;
}
function saveHistory(data){
  memory=data.slice(0,120);
  failed=!save(STORAGE,memory.length?memory:null);
}
function pending(){
  const all=read(PENDING,planned);
  return (Array.isArray(all)?all:[]).filter(x=>x&&isAttempt(x.id)&&x.time>Date.now()-86400000).slice(0,36);
}
function remember(attempt){
  planned=[{...attempt,time:Date.now()},...pending().filter(a=>a.id!==attempt.id)].slice(0,36);
  save(PENDING,planned);
  if(seedOf(attempt.id))save(LAST,seedOf(attempt.id));
}
function fresh(paper){
  const records=historyList().concat(pending());
  let id;
  do{id=forms.includes(paper)?firstRound(paper):randomAttempt(paper)}
  while(records.some(r=>groupOf(r.id)===groupOf(id)));
  return id;
}
function dialog(title,html){
  $('#dialog-title').textContent=title;
  body.innerHTML=html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function toast(msg){
  $('#toast').textContent=msg;$('#toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3000);
}
const btn=(act,label,style='btn',attrs='')=>`<button type="button" class="${style}" data-action="${act}" ${attrs}>${label}</button>`;
const tools=(...children)=>`<div class="choices-line">${children.join('')}</div>`;
const text=(act,label,attrs)=>btn(act,label,'text-link',attrs);
const actions=(...children)=>`<div class="actions">${children.join('')}</div>`;
const goLink=(url,label)=>`<a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const attemptText=a=>prompt(a.id,{lang:a.lang,model:a.model,root});
const deepLink=a=>urls.gpt+'?q='+encodeURIComponent(attemptText(a));
function launchButton(a,label,cl='btn primary'){
  const link=a.model==='gpt'?`href="${esc(deepLink(a))}" target="_blank" rel="noopener noreferrer"`:'';
  const el=a.model==='gpt'?'a':'button';
  return `<${el} class="${cl}" ${link} data-action="launch" data-id="${a.id}" data-model="${a.model}" data-lang="${a.lang}" data-note="${esc(a.setting)}">${label}</${el}>`;
}
function layout(){
  document.documentElement.lang=t('zh-CN','en');
  $('.brand').lastChild.textContent=t('GPT 体检站','LLM Pulse');
  $('.language').textContent=t('EN','中文');
  $('.language').lang=t('en','zh-CN');
  $('.language').setAttribute('aria-label',t('English','切换中文'));
  $('.nav-link').setAttribute('aria-label',t('测试记录','History'));
  $('.nav-link span').textContent=t('测试记录','History');
  $('.profile .wide').textContent=t('关注','Follow');
  $('.profile').setAttribute('aria-label',t('在 X 关注 @Super7268','Follow @Super7268 on X'));
  $('.close').setAttribute('aria-label',t('关闭','Close'));
  $('#papers').setAttribute('aria-label',t('选择试卷','Choose a paper'));
  $('.project').textContent=t('LLM Pulse · 开源项目','LLM Pulse · Open source');
  for(const [action,i,cn,en] of [['help','help','测试说明','Guide'],['copy-quiz','copy','复制题目','Copy test'],['code','key','输入答题码','Enter code']]){
    $('.tools [data-action='+action+']').innerHTML=icon(i)+t(cn,en);
  }
}
function select(paper,avoid=read(LAST,null),keep=false){
  mode=paper;
  if(!keep||!round)round=fresh(paper==='new'?newPaper(avoid):paper);
  const provider=name(model);
  const headline=t('你的 '+provider+' <span class="second">能答对<span class="emph">几题</span>？</span>','How will '+provider+' <span class="second"><span class="emph">score</span>?</span>');
  $('#headline').innerHTML=headline;
  $('#model').innerHTML=provider+' <span>'+t('切换模型','Change model')+'</span>';
  $('#papers').innerHTML=['new',...(paperPattern.test(entry)?[entry]:forms)].map(f=>btn('pick',f==='new'?icon('die')+t('随机卷','Random'):f.length===1?f+t(' 卷',''):t('指定卷 ','Paper ')+f.slice(2),'',`data-mode="${f}" aria-pressed="${f===mode}"`)).join('');
  $('.tagline').textContent=mode==='new'?t('每次随机 10 题，答完自动出分','10 random questions, scored instantly'):t('同一套 10 题，方便和朋友比较','Compare the same 10 questions');
  const a=info(round);
  const play=start.querySelector('.play').outerHTML;
  start.innerHTML=play+(model==='gpt'?t('免费测试','Start free'):t('复制题目并测试','Copy & test'));
  if(model==='gpt')start.href=deepLink(a);
  else start.href='#copy';
  start.dataset.action='start';
  start.removeAttribute('aria-disabled');
  $('#how').textContent=model==='gpt'?t('在 ChatGPT 发送题目，答完点「查看成绩」','Send the quiz in ChatGPT, then tap “View score”.'):t('粘贴到新对话，答完点「查看成绩」','Paste in a new chat, then tap “View score”.');
  document.title=t('GPT 体检站 · 10 题测测你的 AI','LLM Pulse · A 10-question AI check');
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);return true}catch{}
  const el=document.createElement('textarea');
  el.style.cssText='position:fixed;left:-200vw;top:0';el.value=value;
  (modal.open?body:document.body).appendChild(el);
  el.focus();el.select();el.setSelectionRange(0,value.length);
  let copied=false;
  try{copied=document.execCommand('copy')}catch{}
  el.remove();return copied;
}
async function copyOrShow(value,label,msg){
  if(await copyText(value)){toast(msg);return}
  dialog(label,`<p>${t('长按全选后复制。','Select all and copy.')}</p><textarea id="manual" rows="6" readonly></textarea>`);
  $('#manual').value=value;$('#manual').select();
}
function modelPicker(action='set',choice=model){
  const selected=action==='edit'?current:info(round);
  context={action,choice};
  const buttons=Object.keys(models).map(m=>btn('choose',name(m),'',`data-m="${m}" aria-pressed="${choice===m}"`)).join('');
  dialog(action==='compare'?t('用同一套题对比','Test another model'):action==='edit'?t('标注本组模型','Label this series'):t('选择答题模型','Choose a model'),`
    <p class="small">${action==='compare'?title(current.id)+' · '+t('题目、顺序和语言保持一致。','Same questions, order and language.'):t('模型由你选择，网站不会读取账号或聊天记录。','Labels are yours. We cannot read your account or chats.')}</p>
    <div class="model-grid">${buttons}</div>
    <label class="field-label">${t('版本或模式（选填，仅保存在本机）','Version or mode (optional, stored locally)')}<input id="flavor" maxlength="36" placeholder="${t('例如：快速、思考、35B','e.g. Thinking, 35B')}" autocomplete="off"></label>
    <p class="small">${t('默认 ChatGPT 会打开新对话。其他模型请复制后粘贴，选「其他模型」也能测本地模型。','ChatGPT opens with the quiz. Paste it manually in other chats. Choose Other for local models.')}</p>
    ${btn('apply-model',action==='compare'?t('开始同卷对比','Start comparison'):t('确定','Done'),'btn primary full')}`);
  $('#flavor').value=choice===selected.model?selected.setting:setting(read('pulse-flavor-'+choice,''));
}
function applyModel(){
  const {action,choice}=context,description=setting($('#flavor').value);
  modal.close();
  if(action==='edit'){
    const group=groupOf(current.id);
    const rows=historyList().map(d=>groupOf(d.id)===group?{...d,model:choice,setting:description}:d);
    saveHistory(rows);score(current);return;
  }
  model=choice;note=description;save('pulse-model',model);save('pulse-flavor-'+model,note);
  if(action==='compare'){
    const a=info(fresh(paperOf(current.id)),model,note,current.lang);
    if(model==='gpt')dialog(t('同卷对比','Same paper'),`<p>${title(a.id)} · ${tag(a)}</p>${launchButton(a,t('打开 ChatGPT','Open ChatGPT'),'btn primary full')}`);
    else launch(a);
  }else select(mode,null,true);
}
function codeFields(){
  return `<form id="code-form" novalidate>
    <textarea id="code" rows="3" aria-label="${t('答题码','Answer code')}" autocapitalize="off" autocomplete="off" maxlength="4096" placeholder="${t('粘贴回复、备用码或成绩链接，自动查分','Paste a reply, code or score link')}"></textarea>
    <div id="legacy-select" hidden><p>${t('选择旧版试卷','Select your original paper')}</p>${actions(...forms.map(f=>btn('legacy',f,'btn','data-form="'+f+'"')))}</div>
    <p id="code-error" role="alert" class="error"></p>
    <button class="btn primary full" type="submit" id="submit-code">${t('查看成绩','View score')}</button></form>`;
}
function codeEntry(error=''){
  dialog(t('输入答题码','Enter code'),`<p class="small">${t('可粘贴整条回复。只需试卷编号和答案，请勿粘贴个人信息。','Paste just the reply with the paper ID and answers. Leave out personal details.')}</p>${codeFields()}`);
  $('#code-error').textContent=error;$('#code').focus();
}
function launch(a,copyOnly=false){
  remember(a);
  const manual=a.model!=='gpt'||copyOnly;
  const copied=manual?copyText(attemptText(a)):null;
  const target=urls[a.model];
  const open=target?goLink(target,t('打开 ','Open ')+name(a.model)):'';
  const same=`<a class="btn primary" href="${esc(deepLink(a))}" rel="noreferrer">${t('本页打开','Open here')}</a>`;
  const show=()=>{
    dialog(t('完成测试','Finish the test'),`<p><strong>${title(a.id)} · ${tag(a)}</strong></p>
    <p>${manual?t('粘贴到新对话并发送，再点回复中的「查看成绩」。','Paste in a new chat, send, then tap “View score”.'):t('在 ChatGPT 点发送，答完点回复里的「查看成绩」。','Send in ChatGPT and tap “View score” in the reply.')}</p>
    <div id="copy-state" role="status"></div>
    ${actions(btn('copy-again',icon('copy')+t('复制题目','Copy quiz')),manual?open:same)}
    <details id="preview"><summary>${t('查看完整题目','Preview questions')}</summary><textarea id="prompt" readonly rows="6" aria-label="${t('题目','Quiz')}"></textarea></details>
    <h3>${t('成绩链接打不开？','Link doesn’t work?')}</h3>${codeFields()}`);
    $('#prompt').value=attemptText(a);
    if(copied)copied.then(ok=>{if($('#prompt')?.value===attemptText(a))copyStatus(ok)});
  };
  if(manual)show();else setTimeout(show,0);
  if(!current&&round===a.id)select(mode);
}
function copyStatus(ok){
  if(!$('#prompt'))return;
  $('#copy-state').innerHTML=`<p class="note">${ok?t('题目已复制。','Copied to clipboard.'):t('请长按下方题目复制。','Select the quiz below and copy it.')}</p>`;
  if(!ok){$('#preview').open=true;$('#prompt').select()}
}
function errorText(err){
  if(lang==='zh')return err;
  if(/不一致/.test(err))return 'The two codes disagree. Paste one complete code.';
  if(/重复/.test(err))return 'Duplicate question number. Check the original reply.';
  if(/缺少/.test(err))return 'Missing answers. All 10 numbers are required.';
  if(/格式有误/.test(err))return 'Invalid answer format. Use digits, valid fractions, permitted letters or X.';
  return 'Incomplete or invalid code. Paste the entire reply including the paper ID and -Z.';
}
function openResult(code){
  if(modal.open)modal.close();
  if(location.hash==='#'+code)route();else location.hash=code;
}
function confirmCode(d){
  dialog(t('核对 10 个答案','Confirm all 10 answers'),`<p>${t('末尾格式有变化，请核对答案是否完整。','The end marker changed. Make sure no answer is cut off.')}</p><p class="note" style="overflow-wrap:anywhere">${esc(d.answers.replaceAll(',','　'))}</p>${actions(btn('code',t('重新粘贴','Paste again')),btn('view',t('确认查分','Confirm'),'btn primary','data-result="'+keyOf(d)+'"'))}`);
}
function inputResult(explicit){
  const el=$('#code');if(!el)return;
  const data=parseSubmission(el.value);
  if(data.confirm&&explicit)return confirmCode(data.confirm);
  legacyLetters=data.legacyLetters;$('#legacy-select').hidden=!legacyLetters;$('#submit-code').hidden=!!legacyLetters;
  $('#code-error').textContent=explicit&&data.error?errorText(data.error):'';
  if(data.result){
    const m=el.value.match(/[?&]m=(gpt|claude|gemini|qwen|deepseek|other)(?:[&#\s]|$)/i);
    if(m&&!pending().some(a=>a.id===data.result.id))remember(info(data.result.id,m[1].toLowerCase(),'',/[?&]lang=en/i.test(el.value)?'en':'zh'));
    openResult(keyOf(data.result));
  }
}

function resultsPanel(s){
  if(isOld(s))return `<p class="note">${t('旧版选择题，按原规则单独计分。','Legacy multiple choice, scored separately.')}</p>`;
  if(s.conflict)return `<p class="note">${t('相同轮次已有不同答案，本次单独显示，不覆盖记录。','This round already has different answers. This result is separate and will not overwrite it.')}</p>`;
  const r=s.series;
  const chosen=btn('edit-model',tag(s)+' <span>'+t('修改标注','Edit label')+'</span>','switch-label');
  if(!r||r.number<2)return chosen+`<p class="small">${t('同卷复测时，请保持账号、模型和思考模式一致。','For retests, keep the same account, model and settings.')}</p>`;
  const trials=r.trials.map((d,i)=>d?btn('view',`<span>${t('第 '+(i+1)+' 轮','Round '+(i+1))}</span><strong>${d.total*10} / 100</strong>`,'trial'+(d.id===s.id?' chosen':''),'data-result="'+keyOf(d)+'"'):`<span class="trial">${t('待测','Pending')}</span>`).join('');
  return chosen+`<section class="series"><div class="row wrap"><strong>${t('同卷 '+r.number+' 轮 · 平均 '+r.mean,r.number+' runs · Mean '+r.mean)}</strong><span>${r.min}–${r.max}</span></div>
    <div class="trials">${trials}</div>
    <p>${t('每轮都对 '+r.always.length+' 题，始终答错 '+r.miss.length+' 题。',r.always.length+' always right, '+r.miss.length+' always wrong.')}</p>
    <p>${r.mixed.length?t('正误发生变化的题号 ','Changed on questions ')+r.mixed.join(', '):t('每题的正误结果一致。','No changes in correctness.')}</p></section>`;
}
function matrix(rows,ref,compact=false){
  const sets=compare(rows,ref);
  if(!sets.length||compact&&sets.length<2)return '';
  return `<section class="series"><strong>${t('同卷成绩对比','Same-paper results')}</strong><p class="small">${title(ref.id)} · ${ref.lang==='en'?'English':'中文'} · ${t('仅本浏览器，模型由使用者标注','Local records, self-reported models')}</p>`+
    sets.map(g=>{
      const now=g.runs.at(-1);
      return `<div class="matrix"><div class="row wrap"><div class="title">${tag(g)}</div><strong>${t('平均 ','Mean ')}${g.mean}</strong></div>
      <p class="small">${g.n} ${t('次',g.n===1?'run':'runs')} · ${g.n>1?g.min+'–'+g.max+' · ':''}${t('最近一次 ','Latest ')}${now.score}</p>
      <div class="tiles">${g.hits.map((n,j)=>`<span class="${n===0?'never':n<g.n?'mixed':''}">${j+1}<small>${n}/${g.n}</small></span>`).join('')}</div>
      ${!compact&&g.n>1?chart(g.runs):''}</div>`;
    }).join('')+`<p class="small">${t('每格上方是题号，下方是答对次数 / 总次数。只比较同卷同语言，轮数少时请谨慎解读。','Each tile shows question number and hits / attempts. Only the same paper and language are compared. Small samples vary.')}</p></section>`;
}
function chart(data){
  const runs=data.slice(-8);
  return `<p class="small">${t('同卷趋势 · 从早到晚','Score trend · oldest first')}</p><div class="chart">${runs.map(x=>{
    const dt=new Date(x.time);
    return btn('view',`<b>${x.score}</b><i style="height:${x.score*.76}px"></i><small>${dt.getMonth()+1}/${dt.getDate()}</small>`,'','data-result="'+keyOf(x)+'"');
  }).join('')}</div>`;
}
function showHistory(){
  const all=historyList(),live=all.filter(d=>!isOld(d));
  const ref=live.find(d=>d.id===current?.id)||live[0];
  const listing=all.map(row=>{
    const dt=new Date(row.time).toLocaleString(t('zh-CN','en'),{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    return btn('view',`<span><strong>${caption(row)} · ${tag(row)}</strong><br>${dt} · ${row.lang==='en'?'EN':'中文'}</span><b>${grade(row).total*10} / 100</b>`,'history-row','data-result="'+keyOf(row)+'"');
  }).join('');
  dialog(t('测试记录','History'),all.length?`<p class="small">${t('本机最近 120 次。打开任一成绩可查看该卷的对比和趋势。','Last 120 runs in this browser. Open a score to inspect that paper.')}</p>
    ${ref?matrix(all,ref):''}
    ${tools(text('export',t('导出 JSON','Export JSON')),text('clear',t('清空记录','Clear history')))}
    ${listing}`:`<p>${t('这里还没有成绩。测完第一轮，回来查看同卷对比和趋势。','Start a quiz to see results and trends here.')}</p>${btn('code',t('输入答题码','Enter code'),'btn full')}`);
}
function details(s){
  const englishQuestions=!isOld(s)&&s.lang==='en'?items(s.id,'en'):null;
  return s.questions.map((q,i)=>{
    const item=englishQuestions?.[i]||q;
    const show=v=>esc(lang==='en'&&!q.options?v:display(q,v));
    return `<details class="details-row" ${q.right?'':'open'}><summary>${t('第 '+q.n+' 题　','Q'+q.n+' · ')}${categories()[q.group]}<span class="verdict ${q.right?'':'bad'}">${q.right?t('答对','Correct'):t('答错','Missed')}</span></summary>
      <div class="detail-in"><p>${esc(item.text)}</p>
      <p>${t('本次作答　','Response ')}<strong>${show(q.reply)}</strong></p>
      ${q.right?'':`<p>${t('正确答案　','Answer ')}<strong>${show(q.expected)}</strong></p>`}
      <p class="solution">${esc(item.why)}</p></div></details>`;
  }).join('');
}
function score(data){
  const rows=historyList(),g=grade(data),id=g.id,old=isOld(g);
  const stored=rows.find(r=>r.id===id), conflict=!!stored&&stored.answers!==g.answers;
  const prior=pending().find(a=>a.id===id);
  const origin=stored||prior||(!old&&rows.find(r=>groupOf(r.id)===groupOf(id)))||{model:params.get('m'),lang:params.get('lang')||lang};
  const row=record({id,answers:g.answers,time:stored?.time||Date.now(),model:origin.model,lang:origin.lang,setting:origin.setting});
  if(!stored)saveHistory([row,...rows]);
  if(seedOf(id))save(LAST,seedOf(id));
  const series=!old&&!conflict?rounds(memory,row):null;
  current={...g,...row,series,conflict};
  const next=series?.next?nextRound(id,series.next):fresh(paperOf(id));
  const routeModel=row.model==='unknown'?model:row.model;
  const repeat=info(next,routeModel,row.setting,row.lang);
  const different=info(fresh(newPaper(seedOf(id)||read(LAST,null))),routeModel,row.setting,row.lang);
  const repeatName=old?t('体验新版','Try new quiz'):series?.next?t('同卷复测','Retest'):t('再测一组','New series');
  const wrong=g.questions.filter(q=>!q.right).map(q=>q.n);
  const verdict=g.total===10?t('本轮 10 题全对','All 10 correct'):t('答对 '+g.total+' 题，错在第 '+wrong.join('、')+' 题',g.total+' correct. Missed '+wrong.join(', '));
  const stats=g.counts.map((n,i)=>`<div><b>${categories()[i]}</b><div class="bar" aria-hidden="true"><i class="${n?'filled':''}"></i><i class="${n===2?'filled':''}"></i></div><strong>${n}/2</strong></div>`).join('');
  home.hidden=true;report.hidden=false;document.body.classList.add('report-mode');
  const compareUI=old||conflict?'':matrix(memory,row,true)+btn('compare',t('换个模型测同一卷','Compare another model'),'btn alt full');
  report.innerHTML=`<div class="result-top"><img src="./${g.total>=8?'bot-smile':'bot'}.png" alt=""><div><h2>${caption(g)}</h2><div class="score">${g.total*10}<small> / 100</small></div></div></div>
    <p class="analysis">${verdict}</p><div class="stats">${stats}</div>${resultsPanel(current)}
    ${failed?`<p class="note">${t('浏览器无法保存记录，请在当前页输入备用码。','Storage unavailable. Paste codes in this tab.')}</p>`:''}
    ${actions(launchButton(repeat,repeatName),launchButton(different,t('换一套题','New quiz'),'btn'))}
    ${compareUI}
    <div class="sharing">${btn('copy-score',icon('copy')+t('复制成绩','Copy score'))}${btn('image',t('生成成绩图','Score image'))}</div>
    ${old?'':tools(text('share-paper',icon('link')+t('复制试卷链接','Share paper')),text('history',t('历史趋势','History & trends')))}
    <div class="row wrap"><h3>${t('逐题解析','Answers')}</h3>${text('toggle',g.total===0?t('全部收起','Collapse all'):t('全部展开','Expand all'))}</div>
    ${details(current)}
    ${tools(text('home',t('返回首页','Home')),text('code',t('输入答题码','Enter code')),text('about',t('开源项目','Source')))}
    <div class="creator">${goLink('https://x.com/Super7268','𝕏 @Super7268')}</div>`;
  document.title=`${g.total*10}/100 · LLM Pulse`;
  window.scrollTo(0,0);report.focus({preventScroll:true});
}
function route(){
  if(modal.open)modal.close();
  const raw=location.hash.slice(1);
  const parsed=raw&&raw!=='_=_'?parseSubmission(raw):null;
  if(parsed?.result)return score(parsed.result);
  current=null;home.hidden=false;report.hidden=true;report.innerHTML='';
  document.body.classList.remove('report-mode');
  select(entry);
  if(parsed?.confirm)confirmCode(parsed.confirm);
  else if(parsed)codeEntry(errorText(parsed.error||'请核对试卷编号。'));
  else if(params.has('paper')&&!paperPattern.test(shared))toast(t('试卷编号不完整，已改为随机出题','Invalid paper ID. Drew a new paper.'));
}
function help(){
  dialog(t('测试说明','Guide'),t(`<h3>怎么测？</h3><p>默认点「免费测试」会在新窗口打开 ChatGPT。必要时点发送，答完点「查看成绩」。其他模型或本地模型请先复制题目，在新对话粘贴并发送。链接打不开就粘贴完整回复查分。</p>
    <h3>怎么选模型？</h3><p>用平时的设置就可以，免费用户也能测。套餐、可选模型和思考档位可能不同。模型名称由你标注，网站不会识别实际运行的版本。比较时用相同试卷、语言和工具设置，每次另开新对话。</p>
    <h3>怎么算分？</h3><p>40 种随机题型，五类各两题，每题 10 分，按题号核对。等值分数也算对，数字串要保留顺序，信息不足用 X。遇到缺题、重复编号或两份答案冲突会先提示。</p>
    <h3>怎么复测？</h3><p>同卷一组最多 3 轮，记录里可以看多组同卷的趋势。点「换个模型测同一卷」即可对比。试卷分享链接只含试卷和语言。题量小，分数只描述本次表现。</p>
    <h3>隐私</h3><p>不需要 API Key。答题在你选择的模型里完成，可能消耗对话额度。成绩链接的 # 后包含编号和答案，最近 120 条记录保存在当前浏览器。可随时导出或清空。</p>`,
    `<h3>Start with your usual settings</h3><p>ChatGPT opens in a new tab. Send the quiz, then tap View score. For another service or a local model, paste the quiz into a fresh chat. If a link fails, enter the complete reply here.</p>
    <h3>How scoring works</h3><p>Two questions per category, 10 points each. Numbered responses can arrive in any order. Equivalent fractions count. Digit strings are exact. X means insufficient information. Missing or conflicting answers require review.</p>
    <h3>Compare like with like</h3><p>Choose another model on the report, or run up to three rounds in a series. Use the same paper, language and settings. Model labels are self-reported. Scores describe only these questions. The share link omits answers.</p>
    <h3>Privacy</h3><p>No API key required. Your chat service may count a message. Score links contain answers after #. The last 120 runs stay in this browser. Export or clear them from History.</p>`)+tools(text('copy-quiz',t('查看题目','View test')),text('code',t('输入答题码','Enter code')),text('about',t('开源项目','Source'))));
}
function about(){
  const repo='https://github.com/307732146z-cloud/llm-pulse';
  const workLink=(url,label)=>`<a class="btn" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  dialog(t('关于体检站','About LLM Pulse'),`<h3>LLM Pulse 1.0 · MIT</h3>
    <p>${t('同一卷号会生成相同的题目和顺序。开发者可以在本地复用出题、判分和对比模块，或用命令行验证结果。','A paper ID reproduces the same questions in the same order. Reuse the generator, scorer and comparison module locally or run the CLI.')}</p>
    <p class="small">${t('独立开源项目，由 @Super7268 维护。反馈问题时请只附卷号、题号和预期答案，勿附账号信息。','An independent project by @Super7268. To report a problem, share the paper, item number and expected answer only.')}</p>
    ${actions(goLink(repo,t('查看 GitHub','GitHub')),workLink(repo+'/issues/new/choose',t('反馈问题','Report issue')))}
    <a class="btn full" href="./llm-pulse-source.zip" download>${t('下载源码和测试','Download source & tests')}</a>
    ${tools(`<a class="text-link" href="https://x.com/Super7268" target="_blank" rel="noreferrer">@Super7268</a>`,text('help',t('测试说明','Guide')))}`);
}

function homePage(){
  history.pushState(null,'',location.pathname+(lang==='en'?'?lang=en':''));
  if(modal.open)modal.close();current=null;home.hidden=false;report.hidden=true;report.innerHTML='';
  document.body.classList.remove('report-mode');select('new');window.scrollTo(0,0);
}
function sharePaper(){return copyOrShow(paperURL(current.id,current.lang,root),t('复制试卷链接','Share paper'),t('已复制同卷链接，不含答案','Paper link copied without answers'))}
function shareScore(){
  const d=current, r=d.series;
  const suffix=r?.number>1?t('同卷 '+r.number+' 轮，平均 '+r.mean+' 分',r.number+' rounds, mean '+r.mean):d.total+' / 10';
  const url=isOld(d)?(root||location.origin):paperURL(d.id,d.lang,root);
  const message=`LLM Pulse · ${name(d.model)} · ${title(d.id)}\n${suffix}\n${t('试试同一卷','Try the quiz')} ${url}`;
  return copyOrShow(message,t('成绩','Score'),t('成绩已复制','Score copied'));
}
function download(){
  const data=historyList().map(d=>({...d,score:grade(d).total*10,paper:paperOf(d.id)}));
  const blob=new Blob([JSON.stringify({schema:'llm-pulse/1',results:data},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='llm-pulse-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
document.addEventListener('click',async event=>{
  const b=event.target.closest('[data-action]');if(!b)return;
  const {action,id,result}=b.dataset;
  switch(action){
    case 'language':lang=t('en','zh');save('pulse-lang',lang);layout();if(current)score(current);else select(mode,null,true);break;
    case 'model':modelPicker();break;
    case 'choose':{
      const value=b.dataset.m;
      if(value!==context.choice){context.choice=value;$('#flavor').value=setting(read('pulse-flavor-'+value,''))}
      for(const item of body.querySelectorAll('[data-m]'))item.setAttribute('aria-pressed',String(item===b));break;
    }
    case 'apply-model':applyModel();break;
    case 'edit-model':modelPicker('edit',current.model==='unknown'?model:current.model);break;
    case 'compare':modelPicker('compare',current.model==='gpt'?'claude':'gpt');break;
    case 'pick':if(mode!==b.dataset.mode)select(b.dataset.mode);break;
    case 'start':if(model!=='gpt')event.preventDefault();launch(info(round));break;
    case 'launch':launch(info(id,b.dataset.model,b.dataset.note,b.dataset.lang));break;
    case 'copy-quiz':launch(info(round),true);break;
    case 'copy-again':copyStatus(await copyText($('#prompt').value));break;
    case 'close':modal.close();break;
    case 'code':codeEntry();break;
    case 'view':openResult(result);break;
    case 'legacy':{
      const f=b.dataset.form;
      if(legacyLetters)openResult(keyOf(historyList().find(r=>isOld(r)&&r.id[0]===f&&r.answers===legacyLetters)||{id:legacyId(f),answers:legacyLetters}));break;
    }
    case 'help':help();break;
    case 'about':about();break;
    case 'home':homePage();break;
    case 'history':showHistory();break;
    case 'export':download();break;
    case 'share-paper':sharePaper();break;
    case 'copy-score':shareScore();break;
    case 'image':scoreCard();break;
    case 'toggle':{
      const all=Array.from(report.querySelectorAll('details'));
      const open=all.some(el=>!el.open);
      all.forEach(el=>el.open=open);b.textContent=open?t('全部收起','Collapse all'):t('全部展开','Expand all');break;
    }
    case 'clear':dialog(t('清空测试记录？','Clear history?'),`<p>${t('将删除本浏览器保存的成绩和模型标注。','This removes scores and model labels in this browser.')}</p>`+actions(btn('history',t('保留','Cancel')),btn('confirm-clear',t('确认清空','Clear all'),'btn dark')));break;
    case 'confirm-clear':saveHistory([]);planned=[];[PENDING,LAST,'pulse-model',...Object.keys(models).map(m=>'pulse-flavor-'+m)].forEach(k=>save(k,null));note='';model='gpt';homePage();toast(t('已清空本机记录','History cleared'));break;
  }
});
document.addEventListener('submit',e=>{if(e.target.id==='code-form'){e.preventDefault();inputResult(true)}});
document.addEventListener('input',e=>{if(e.target.id==='code'&&!e.isComposing)inputResult(e.inputType==='insertFromPaste'||e.data?.length>9)});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{
  if(e.key!==STORAGE||!current||current.conflict)return;
  if(historyList().some(row=>keyOf(row)===keyOf(current)))score(current);else homePage();
});
layout();route();

async function scoreCard(){
  const s=current;
  const load=src=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
  });
  dialog(t('我的成绩图','Score image'),'<div id="rendered">…</div>');
  try{
    const [bot,cloud,heart,mountains]=await Promise.all([load(s.total>=8?'bot-smile.png':'bot.png'),load('cloud.png'),load('heart.png'),load('meadow-small.png')]);
    const c=document.createElement('canvas');c.width=1080;c.height=1180;
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    const gradient=g.createLinearGradient(0,0,0,1080);
    gradient.addColorStop(0,'#a7dcff');gradient.addColorStop(1,'#f6ffff');
    g.fillStyle=gradient;g.fillRect(0,0,1080,1180);
    g.drawImage(cloud,-60,175,348,124);g.drawImage(cloud,830,118,261,93);
    g.drawImage(mountains,0,730,1080,450);
    const label=(text,x,y,size,weight=700,color='#102a44',align='center')=>{
      g.font=weight+' '+size+'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      g.textAlign=align;g.fillStyle=color;g.fillText(text,x,y);
    };
    g.drawImage(heart,50,44,76,68);
    label(t('GPT 体检站','LLM Pulse'),137,90,39,800,'#102a44','left');
    label('@Super7268',1020,89,32,700,'#254f6d','right');
    g.drawImage(bot,404,130,272,252);
    label(name(s.model)+' · '+t('本轮答对','Correct answers'),540,471,51,800);
    label(s.total+' / 10',540,636,148,900);
    for(let i=0;i<5;i++){
      const x=168+i*186;
      label(categories()[i],x,742,34,650);
      label(s.counts[i]+' / 2',x,803,39,750,'#0d7560');
    }
    if(s.series?.number>1)label(t('同卷 '+s.series.number+' 轮  ·  平均 '+s.series.mean+' 分',s.series.number+' runs · Mean '+s.series.mean),540,866,32,650);
    label(title(s.id)+'  ·  '+(s.lang==='en'?'EN':'中文')+t('  ·  本次答题表现','  ·  Quiz results'),540,934,29,500,'#30516a');
    const url=c.toDataURL('image/png');
    if(!$('#rendered'))return;
    body.innerHTML=`<img class="score-image" alt="${s.total}/10"><p class="small">${t('长按图片即可保存，不含答题码。','Touch and hold the image to save. No codes included.')}</p><a class="btn primary full" id="download" download="GPT-${s.total*10}.png">${t('保存成绩图','Download PNG')}</a>`;
    $('.score-image').src=url;$('#download').href=url;
  }catch{
    if($('#rendered'))body.innerHTML=btn('copy-score',t('无法生成图片，复制成绩','Image unavailable. Copy score'),'btn full');
  }
}
