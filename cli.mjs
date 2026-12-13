#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {createAttempt,prompt,resultOf,items,compare,record,randomAttempt} from './dist/pulse.mjs';
const [cmd,arg,lang='zh']=process.argv.slice(2);
const print=value=>console.log(JSON.stringify(value,null,2));
const stdin=()=>readFileSync(0,'utf8');
try{
  switch(cmd){
    case 'quiz':{
      if(!['zh','en'].includes(lang))throw Error('Language must be zh or en');
      const id=createAttempt(arg);
      console.log(prompt(id,{lang}));break;
    }
    case 'score':{
      const {id,total,counts,questions}=resultOf(arg||stdin());
      print({id,score:total*10,counts,incorrect:questions.filter(q=>!q.right).map(q=>q.n)});break;
    }
    case 'compare':{
      const data=JSON.parse(stdin());
      if(data.schema!=='llm-pulse/1'||!Array.isArray(data.results)||data.results.length>120)throw Error('Expected a browser history export');
      const rows=data.results.map(record);
      if(!rows.length||rows.some(r=>!r))throw Error('Invalid history');
      const ref=arg?rows.find(r=>r.id===arg):rows[0];
      if(!ref||!ref.id.includes('R'))throw Error('Choose a valid numbered response ID');
      print(compare(rows,ref).map(({model,setting,n,mean,min,max,hits})=>({model,setting,n,mean,min,max,hits})));break;
    }
    case 'example':{
      const id=randomAttempt('P3010623',17);
      console.log(id+'-'+items(id).map(q=>q.n+'='+(q.n===4?'X':q.expected)).join(',')+'-Z');break;
    }
    default:console.log('llm-pulse quiz [A|B|C|P3010623] [zh|en]\nllm-pulse score < reply.txt\nllm-pulse example | llm-pulse score\nllm-pulse compare [attemptID] < llm-pulse-history.json');if(cmd)process.exitCode=1;
  }
}catch(error){console.error(error.message);process.exitCode=1}
