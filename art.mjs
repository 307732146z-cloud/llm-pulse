// Original pixel sprites for the site. Draw at one source pixel per grid cell.
import fs from 'node:fs';
import zlib from 'node:zlib';
let w,h,grid;
const init=(width,height)=>{w=width;h=height;grid=Array.from({length:h},()=>Array(w).fill(null))};
function rect(x,y,a,b,c) {
  x=Math.round(x);y=Math.round(y);
  for(let j=Math.max(y,0);j<Math.min(y+b,h);j++)if(x+a>0)grid[j].fill(c,Math.max(0,x),Math.min(x+a,w));
}
function box(x,y,a,b,k,c){
  for(let j=0;j<b;j++){
    const d=Math.min(j,b-j-1), cut=d<k.length?k[d]:0;
    rect(x+cut,y+j,a-2*cut,1,c);
  }
}
function dot(x,y,c){rect(x,y,1,1,c)}
function pattern(x,y,rows,colors,zoom=1){
  rows.forEach((row,j)=>[...row].forEach((letter,i)=>{if(colors[letter])rect(x+i*zoom,y+j*zoom,zoom,zoom,colors[letter])}));
}
function png(name) {
  const word=n=>{const a=Buffer.alloc(4);a.writeUInt32BE(n>>>0);return a};
  const part=(type,data)=>{const rest=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([word(data.length),rest,word(zlib.crc32(rest))])};
  const buf=Buffer.alloc(h*(w*4+1));
  let idx=0;
  for(const row of grid){
    idx++;
    for(const color of row) {
      if(color)buf.writeUInt32BE(parseInt(color+'ff',16),idx);
      idx+=4;
    }
  }
  fs.writeFileSync('dist/'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),part('IHDR',Buffer.concat([word(w),word(h),Buffer.from([8,6,0,0,0])])),part('IDAT',zlib.deflateSync(buf,{level:9})),part('IEND',Buffer.alloc(0))]));
}
const ink='112c48',white='ffffff', shade='c6e4ef',blue='86b3cf',teal='09c6a0',mint='69ffca',forest='037e79',glass='143551',yellow='ffcc37',blush='ff9693';
const heart=['..###...###..','.#####.#####.','#############','#############','#############','.###########.','..#########..','...#######...','....#####....','.....###.....','......#......'];
init(19,17);
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)pattern(x+3,y+3,heart,{'#':ink});
pattern(3,3,heart,{'#':'13d89a'});rect(5,4,2,1,'a2ffcc');rect(4,5,1,2,white);
for(let y=8;y<15;y++) for(let x=0;x<w;x++) if(grid[y][x]==='13d89a'&&grid[y+1][x]===ink) grid[y][x]='088870';
png('heart');
function robot(mode){
  init(68,63);
  // Antenna and receiver
  rect(30,6,5,10,ink);rect(32,6,1,9,blue);
  box(27,0,11,11,[3,1,1],ink);
  box(29,2,7,7,[2,1],forest);box(29,2,7,5,[2,1],teal);
  rect(31,2,3,2,mint);rect(30,4,2,2,white);
  // Ear capsules
  for(const x of [2,54]){
    box(x,21,12,17,[3,1],ink);
    box(x+2,23,8,13,[2,1],forest);box(x+2,23,8,10,[2,1],teal);
    rect(x+3,24,6,2,mint);
    rect(x+3,27,2,4,mint);
  }
  // Hovering boots
  for (const x of [17,37]) {
    const d=x===17?1:0;
    box(x,51+d,14,10,[3,1],ink);box(x+2,53+d,10,6,[1],blue);
    box(x+2,53+d,10,4,[1],white);rect(x+3,53+d,7,1,shade);
  }
  // Body
  box(17,37,34,20,[6,3,2,1],ink);
  box(19,39,30,16,[5,3,1],blue);
  box(19,39,28,14,[5,3,1],shade);
  box(20,39,24,13,[5,3,1],white);
  rect(24,43,20,2,shade);
  pattern(29,46,['.##.##.','#######','#######','.#####.','..###..','...#...'],{'#':forest});
  pattern(29,45,['.##.##.','#######','#######','.#####.','..###..','...#...'],{'#':'15db9a'});
  rect(30,46,2,1,'adffe1');
  // Left hand 
  box(9,40,12,14,[4,2,1],ink);
  box(11,42,8,10,[3,1],blue);
  box(11,42,7,8,[2,1],white);
  rect(11,46,2,3,shade);
  // Right hand
  box(47,39,12,13,[3,1],ink);box(49,41,8,9,[2],blue);
  box(49,41,8,7,[2],white);
  box(53,35,10,13,[3,1],ink);
  box(55,37,6,9,[1],shade);box(55,37,6,6,[1],white);
  // Shell, lit on the left
  box(8,12,52,32,[7,4,3,2,1,1,1],ink);
  box(10,14,48,28,[5,3,2,1,1],blue);
  box(10,14,46,26,[5,3,2,1,1],shade);
  box(10,14,44,24,[5,3,2,1,1],white);
  rect(14,17,2,2,'e0f5fa');
  rect(16,16,4,1,'e0f5fa');
  rect(46,15,6,1,shade);rect(50,16,4,1,shade);
  rect(55,19,2,6,white);
  // Visor
  box(14,19,39,21,[5,3,1,1],shade);
  box(14,18,39,21,[5,3,1,1],ink);
  box(16,20,35,17,[4,2,1],glass);rect(19,20,29,1,'315570');
  for(let j=0;j<5;j++)rect(20-j,21+j,4,1,'214761');
  for(let j=0;j<4;j++)rect(26-j,21+j,2,1,'214761');
  for(const x of [22,40]){
    if(mode==='smile')pattern(x-1,25,['..###..','.#####.','##...##','##...##'],{'#':mint});
    else if(mode==='blink')rect(x,28,5,2,mint);
    else {
      box(x,24,5,7,[1],teal);
      box(x,24,5,6,[1],mint);
      rect(x+1,24,2,2,'c3fff1');
    }
    rect(x===22?19:43,31,5,2,blush);
    rect(x===22?20:44,31,1,1,'ffe1ce');
  }
  pattern(29,30,mode==='smile'?['##.....##','#########','.#######.','..#####..']:['##.....##','##.....##','.#######.','..#####..'],{'#':mint});
  png(mode==='neutral'?'bot':'bot-'+mode);
}
robot('neutral');robot('blink');robot('smile');
init(17,21);
const qmark=['...#######...','..#########..','.###########.','####.....####','####.....####','.........####','.......#####.','......#####..','.....#####...','.....###.....','.....###.....','.............','.....###.....','.....###.....','.....###.....'];
for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)pattern(2+a,3+b,qmark,{'#':ink});
pattern(2,3,qmark,{'#':'f39320'});pattern(2,2,qmark,{'#':yellow});
rect(5,3,4,1,'fff28c');rect(4,4,2,1,'fff28c');png('question');
init(13,13);
const spark=['.....#.....','.....#.....','....###....','....###....','..#######..','###########','..#######..','....###....','....###....','.....#.....','.....#.....'];
for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a*b===0)pattern(1+a,1+b,spark,{'#':ink});
pattern(1,1,spark,{'#':yellow});rect(6,5,1,2,'fff4af');png('star');
function cloud(name,spec){
  init(87,31);
  const paint=(dy,fill)=>{
    for(const [x,y,a,b] of spec)box(x,y+dy,a,b,[6,4,2,1,1],fill);
    box(1,21+dy,82,6,[4,2],fill);
  };
  paint(3,'b6e3f8');paint(2,'dff6ff');paint(0,'ffffff');
  box(9,25,18,3,[2],white);box(49,22,18,3,[2],'f0fbff');
  rect(63,26,16,2,white);rect(9,18,6,2,'f7ffff');
  png(name);
}
cloud('cloud',[[6,16,18,10],[14,11,23,14],[24,2,26,24],[43,8,23,17],[55,15,20,10]]);
cloud('cloud2',[[9,17,22,8],[18,9,24,17],[39,12,24,14],[55,17,18,9]]);


// Parallax depth in a small meadow scene. A separate composition keeps both banks on phones.
let seed=2173;
function rand(a=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a*seed/4294967296}
const rr=a=>Math.floor(rand(a));
function oval(x,y,rx,ry,c) {
  for(let j=-ry;j<=ry;j++){
    const t=Math.round(rx*Math.sqrt(1-(j/(ry+.3))**2));
    rect(x-t,y+j,2*t+1,1,c);
  }
}
function foliage(x,y,r,colors){
  const [c1,c2,c3,c4] = colors;
  oval(x,y,r,r,c1);
  oval(x,y-1,r-1,r-1,c2);
  oval(x-1,y-Math.ceil(r*.34),r-2,Math.ceil(r*.62),c3);
  oval(x-1,y-Math.ceil(r*.58),Math.ceil(r*.51),Math.ceil(r*.32),c4);
  for(let i=0;i<r;i++){
    const dx=rr(r*1.45)-r*.74,dy=rr(r*1.2)-r*.64;
    rect(x+dx,y+dy,1+rr(3),1,dy>1?c2:dy<-1?c4:c3);
  }
}
const lime=['198d81','33b77d','63d583','9fe376'];
const treeColors=['18877a','22a879','58cc74','88e373'];
function tree(x,y,t){
  const r=Math.floor(t*.23);
  const half=Math.floor(t*.076);
  rect(x-half,y-t*.74,2*half+1,t*.74,'34685c');
  rect(x-half+1,y-t*.74,Math.max(1,half),t*.7,'b38559');
  rect(x,y-t*.53,half,t*.53,'84684b');
  for(let j=0;j<t*.20;j++) {
    rect(x-j,y-t*.23-j*.89,3,2,'526c50');
    rect(x+j,y-t*.16-j,2,2,'436d55');
  }
  for(const [a,b,c] of [[-.17,.46,.85],[.16,.4,.79],[.29,.55,.78],[-.28,.57,.78],[0,.51,1.16],[.13,.7,.85],[-.12,.72,.86],[.02,.86,.77]]){
    foliage(Math.round(x+a*t),Math.round(y-b*t),Math.round(c*r),treeColors);
  }
}
function daisies(x,y){
  const color=['fffdf2','fffdf2','fff793','ff9e83','fffdf2'][rr(5)];
  rect(x,y-3,1,4,'3aad68');rect(x-1,y-1,1,1,'44b460');rect(x+1,y-2,1,1,'fcffe6');
  rect(x-1,y-4,3,1,color);rect(x,y-5,1,3,color);dot(x,y-4,'ffb621');
}
function meadow(width,name) {
  init(width,90);
  let short=w<300;
  const span=short?.73:1;
  // Distant mist, staggered hills, sky between the hills.
  for(let j=0;j<2;j++){
    for(let i=0;i<w/4;i++){
      let x=rr(w),u=x/w-.5;
      oval(x,Math.round(58-29*Math.abs(u)+j*6),rr(11)+4,rr(10)+1,j?'f8fffe':'f4fdff');
    }
  }
  function hill(x,j){
    const u=x/w;
    let d=Math.abs(u-.5)*2;
    return Math.floor(59 + j*4 - d*(j===0?29:22)+ Math.sin(22*u+2+j*3)*5+2.5*Math.sin(34*u+j*5)+Math.sin(x*.29)+Math.sin(x*.59)*.45);
  }
  for(let j=0;j<3;j++)for(let x=0;x<w;x++){
    const top=hill(x,j);
    rect(x,top,1,h-top,['b3e5f4','88d4e1','6ac7bc'][j]);
    if (rr(4)===1)rect(x,top+1+rr(6),rr(5)+1,1,['c5eefa','9fe0e9','8bd7c4'][j]);
    if(j===2)rect(x,top+3-rr(6),1,10,'6ac7bc');
  }
  // Water with bands of reflections
  rect(0,61,w,29,'94e8ed');
  rect(0,61,w,2,'cefbf4');
  for(let j=0;j<w/2;j++)rect(rr(w),63+rr(18),rr(13)+1,1,['bcfbf3','e0ffff','67dbe8'][rr(3)]);
  const shore=x=>Math.round(80-Math.abs(x/w-.5)*58+2*Math.sin(x*.077));
  for(let x=0;x<w;x++){
    const y=shore(x);
    rect(x,y,1,90-y,'56c689');rect(x,y,1,1,'a1e87b');
    if(x<w*.33||x>w*.68)rect(x,y+1-rr(5),1,8,'57c486');
  }
  const ground=x=>Math.floor(82-Math.pow(Math.abs(x/w-.5)*2,1.6)*17+Math.sin(x/w*19)*1.2);
  for(let x=-3;x<w+8;x+=4+rr(5)) if(Math.abs(x/w-.5)>.19){
    foliage(x,ground(x)-3,rr(5)+4,['2bb28b','55c783','80d783','9ee888']);
  }
  if (!short) {
    tree(60,ground(60)+1,25);
    tree(w-56,ground(w-56)+2,35);
    tree(w-32,ground(w-32),39);
  }
  // Sunlit turf
  for(let x=0;x<w;x++){
    const g=ground(x);
    rect(x,g,1,h-g,'91df63');rect(x,g,1,2,'d5f68b');
    rect(x,g+2,1,2,'b6ed73');rect(x,g+5+rr(2),1,28,'7bd567');
    if(rr(3)===0)rect(x,g-rr(3),1,3,'b4ec70');
  }
  for(let i=0;i<w*.8;i++){
    const x=rr(w),g=ground(x)+3;
    const y=g+rr(h-g);
    rect(x,y,rr(3)+1,1,['5dc567','d5fa75','a9e961','50b873'][rr(4)]);
  }
  const tx=short?7:20,ty=short?w-5:w-9;
  tree(tx,ground(tx)+4,Math.round(58*span));
  tree(ty,ground(ty)+6,Math.round(52*span));
  for(let j=0;j<2;j++)for(let x=-2;x<w+4;x+=rr(5)+5)if(Math.abs(x/w-.5)>.29+rand(.08)){
    const y=ground(x)+4+j*10;
    foliage(x,y,Math.round(4+rand(6)+(Math.abs(x/w-.5)-.38)*25),lime);
  }
  for(let x=0;x<w;x++){
    const distance=Math.abs(x/w-.5);
    let start=Math.floor(98-36*distance + 1.8*Math.cos(x*.15)+2*Math.sin(x*.058));
    let step=rr(3);
    rect(x,start-step,1,30,'46bd74');
    rect(x,start+3-step,1,25,'29aa74');
    if(step===2)rect(x,start-2,1,2,'b2ea52');
    if(rr(8)===0) {
      rect(x,start-3,1,2,'53c561');rect(x-1,start-2,1,1,'64c75d');
    }
  }
  for(let i=0;i<w/10;i++){
    let x=rr(w);if(Math.abs(x/w-.5)<.17)continue;
    let g=ground(x)+5+rr(8);
    if(x<w*.15 || x>w*.85)g=83+rr(7);
    if(i%3===0 || x<w*.12 || x>w*.88) daisies(x,g);
    else rect(x,g-1,2,1,['fff486','fffbfa','ffb189'][rr(3)]);
  }
  png(name);
}
meadow(512,'meadow');meadow(216,'meadow-small');

