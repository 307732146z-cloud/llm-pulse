import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const image=(name,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" style="image-rendering:optimizeSpeed" xlink:href="data:image/png;base64,${fs.readFileSync('dist/'+name+'.png').toString('base64')}"/>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a7dcff"/><stop offset=".92" stop-color="#f0fcff"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#sky)"/>
${image('cloud',555,49,174,62)}
${image('cloud2',1055,278,209,74)}
${image('meadow',0,419,1200,211)}
${image('heart',71,65,57,51)}
<g font-family="Noto Sans CJK SC" fill="#102a44" font-weight="bold">
<text x="143" y="102" font-size="34">GPT 体检站</text>
<text x="1110" y="100" font-family="Liberation Sans" text-anchor="end" font-size="28">@Super7268</text>
<path fill="#ffd44d" d="M348 361h27v-5h80v-4h68v6h16v24h-60v4H84Z"/>
<g stroke="#102a44" stroke-width="2.5" font-size="89" letter-spacing="-3">
<text x="80" y="252">你的 <tspan font-family="Liberation Sans">ChatGPT</tspan></text><text x="80" y="365">能答对几题？</text>
</g>
<text x="87" y="450" font-size="34" font-weight="normal" fill="#30516a">10 道题 · 同卷复测 · 多模型对比</text>
</g>
${image('bot',735,168,306,284)}
${image('question',1016,147,85,105)}
${image('star',657,249,52,52)}
${image('star',712,206,26,26)}
${image('star',1044,404,39,39)}
</svg>`;
const dir=fs.mkdtempSync(join(tmpdir(),'gpt-preview-')),source=join(dir,'cover.svg');
fs.writeFileSync(source,svg);
const p=spawnSync('inkscape',[source,'--export-type=png','--export-filename='+process.cwd()+'/dist/cover.png']);
fs.rmSync(dir,{recursive:true,force:true});
if(p.status)throw Error(String(p.stderr));

