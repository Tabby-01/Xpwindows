
const $=s=>document.querySelector(s);
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const btn=(t,f,cls='')=>el('button',{textContent:t,onclick:f,className:cls});
const row=(...k)=>el('div',{className:'row'},...k);
const icon=n=>el('img',{src:n.startsWith('data:')?n:`xp icons/${n}.png`,alt:'',draggable:false});
const WALL={
  'По умолчанию':'url("defwallpaper.png") center/cover, url("xp icons/defwallpaper.png") center/cover, #245edb',
  'Безмятежность (Зелёный)':'linear-gradient(180deg,#2b6cd4 0%,#7cb4f5 52%,#7cb82e 54%,#4c8f1a 100%)',
  'Бирюза':'radial-gradient(circle at 75% 20%,#8fe0cf,#17807a 40%,#10283c)',
  'Янтарь':'linear-gradient(160deg,#2b2140,#a4506a 55%,#f0b15a)',
  'Ночь':'linear-gradient(#05070f,#25345c)'
};
const DOCS='C:/Мои документы',PICS='C:/Мои рисунки',DESK='C:/Рабочий стол';
let D={fs:{'C:':0,[DOCS]:0,[PICS]:0,'C:/Моя музыка':0,[DESK]:0,[DOCS+'/Привет.txt']:'Добро пожаловать в Windors XP!'},bin:{},pos:{},users:[{name:'Пользователь',pass:''}],cfg:{wallpaper:WALL['По умолчанию'],accent:'#0054e3',user:'Пользователь',sound:'вкл'}};
try{if(localStorage.tamager)D=JSON.parse(localStorage.tamager);else Object.entries(JSON.parse(localStorage.lazur).docs).forEach(([k,v])=>D.fs[DOCS+'/'+k]=v)}catch{}
D.fs??={'C:':0,[DOCS]:0,[PICS]:0,'C:/Моя музыка':0,[DESK]:0};D.bin??={};D.pos??={};D.users??=[{name:'Пользователь',pass:''}];
D.cfg??={};D.cfg.accent??='#0054e3';D.cfg.user??='Пользователь';D.cfg.sound??='вкл';
if(!D.v3){D.cfg.wallpaper=WALL['По умолчанию'];D.v3=1}
const save=()=>{try{localStorage.tamager=JSON.stringify(D)}catch{msg('Не хватает места в хранилище браузера')}};
const snd=n=>{if(D.cfg.sound==='вкл')new Audio(`xp sounds/${n}.mp3`).play().catch(()=>{})};
D.cfg.bar??='30';D.cfg.icon??='32';D.cfg.minimizeAnim??='taskbar';D.cfg.restoreAnim??='taskbar';D.cfg.animSpeed??=480;
const barH=()=>Math.min(64,Math.max(30,+D.cfg.bar||30)),iconS=()=>Math.min(64,Math.max(32,+D.cfg.icon||32));
const apply=()=>{document.body.style.background=D.cfg.wallpaper;const R=document.documentElement.style;R.setProperty('--bh',barH()+'px');R.setProperty('--is',iconS()+'px')};
let z=10,n=0;const wins=new Set();

function syncTaskActive(){
  let topWin=null,topZ=-1;
  wins.forEach(w=>{if(!w.hidden&&+w.style.zIndex>topZ){topZ=+w.style.zIndex;topWin=w}});
  wins.forEach(w=>w.taskBtn?.classList.toggle('active',w===topWin));
}

function open_(id,arg){
  const [name,ic,w,h,fn]=APPS[id];$('#menu').hidden=true;snd('restore');
  const body=el('div',{className:'body'});
  const task=el('button',{title:name},icon(ic),el('span',{textContent:name,style:'overflow:hidden;text-overflow:ellipsis'}));
  const W=el('div',{className:'win'});W.name_=name;W.taskBtn=task;
  let windowMotion=null;
  const motionTarget=()=>{
    const r=task.getBoundingClientRect(), w=W.getBoundingClientRect();
    return {dx:r.left-w.left,dy:r.top-w.top,
      sx:Math.max(.06,Math.min(1,r.width/Math.max(1,w.width))),
      sy:Math.max(.06,Math.min(1,r.height/Math.max(1,w.height)))};
  };
  const playWindowMotion=(restore)=>{
    const type=D.cfg[restore?'restoreAnim':'minimizeAnim']||'taskbar';
    const duration=+(D.cfg.animSpeed||480);
    const t=motionTarget();
    const from={transform:'translate(0,0) scale(1,1)',opacity:1,filter:'blur(0px)',transformOrigin:'center center'};
    let to;
    if(type==='taskbar') to={transform:`translate(${t.dx}px,${t.dy}px) scale(${t.sx},${t.sy})`,opacity:.12,filter:'blur(2px)',transformOrigin:'top left'};
    else if(type==='zoom') to={transform:'scale(.04)',opacity:0,filter:'blur(3px)',transformOrigin:'center center'};
    else if(type==='fade') to={transform:'scale(.88)',opacity:0,filter:'blur(5px)',transformOrigin:'center center'};
    else if(type==='slide') to={transform:'translateY(90px) scale(.86)',opacity:0,filter:'blur(2px)',transformOrigin:'center center'};
    else to={transform:'scaleY(.025)',opacity:.35,filter:'blur(1px)',transformOrigin:'top center'};
    const frames=restore?[to,from]:[from,to];
    W.classList.add(restore?'is-restoring':'is-minimizing');
    windowMotion=W.animate(frames,{duration,easing:restore?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.55,.05,.8,.4)',fill:'both'});
    windowMotion.onfinish=()=>{
      W.classList.remove('is-minimizing','is-restoring');
      if(!restore)W.hidden=true;
      W.style.transform='';W.style.opacity='';W.style.filter='';W.style.transformOrigin='';
      windowMotion=null;
    };
  };
  const front=()=>{
    const wasHidden=W.hidden;
    if(windowMotion){windowMotion.cancel();windowMotion=null}
    W.hidden=false;W.classList.remove('is-minimizing','is-restoring');
    W.style.transform='';W.style.opacity='';W.style.filter='';W.style.transformOrigin='';
    W.style.zIndex=++z;syncTaskActive();
    if(wasHidden){snd('restore');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)playWindowMotion(true)}
  };
  const mini=()=>{
    if(W.hidden||W.classList.contains('is-minimizing'))return;
    snd('minimize');syncTaskActive();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){W.hidden=true;return}
    playWindowMotion(false);
  };
  W.close=()=>{if(windowMotion)windowMotion.cancel();W.remove();task.remove();wins.delete(W);body.querySelectorAll('video').forEach(v=>v.pause());syncTaskActive()};
  const bar=el('div',{className:'tb'},
    icon(ic),
    el('span',{textContent:name}),
    btn('_',mini),
    btn('□',()=>W.classList.toggle('max')),
    btn('✕',W.close,'close-btn')
  );
  bar.onpointerdown=e=>{if(e.target.tagName==='BUTTON')return;const x=e.clientX-W.offsetLeft,y=e.clientY-W.offsetTop;bar.setPointerCapture(e.pointerId);
    bar.onpointermove=m=>{if(bar.hasPointerCapture(m.pointerId)){W.style.left=m.clientX-x+'px';W.style.top=Math.max(0,m.clientY-y)+'px'}}};
  const k=n++%8;Object.assign(W.style,{width:w+'px',height:h+'px',left:100+k*26+'px',top:24+k*24+'px'});
  W.append(bar,body);document.body.append(W);wins.add(W);
  W.addEventListener('pointerdown',front);
  task.onclick=()=>{if(W.hidden||!task.classList.contains('active'))front();else mini()};
  $('#tasks').append(task);front();fn(body,arg,W);
}
function msg(text,s='exclamation'){
  snd(s);
  const W=el('div',{className:'win'});
  Object.assign(W.style,{left:'35vw',top:'30vh',width:'320px',height:'150px',zIndex:99998});
  W.append(
    el('div',{className:'tb'},el('span',{textContent:'Сообщение'}),btn('✕',()=>W.remove(),'close-btn')),
    el('div',{className:'body',style:'justify-content:space-between;padding:12px'},el('p',{textContent:text,style:'font-size:12px'}),el('div',{style:'text-align:center'},btn('ОК',()=>W.remove())))
  );
  document.body.append(W);
}

const isDir=p=>D.fs[p]===0,base=p=>p.split('/').pop(),parent=p=>p.slice(0,p.lastIndexOf('/'));
const kids=d=>Object.keys(D.fs).filter(p=>p.startsWith(d+'/')&&!p.slice(d.length+1).includes('/'));
const sub=p=>Object.keys(D.fs).filter(k=>k===p||k.startsWith(p+'/'));
const views=new Set();let clip;
const changed=()=>{save();desktop();views.forEach(v=>v())};
const fileIcon=p=>isDir(p)?'Folder Closed':/\.(png|jpe?g)$/i.test(p)?'My Pictures':/\.html$/i.test(p)?'HTML':'Generic Text Document';
const openFile=p=>open_(isDir(p)?'computer':/\.(png|jpe?g)$/i.test(p)?'view':/\.html$/i.test(p)?'word':'note',p);
const free=(d,n)=>{let p=d+'/'+n,i=2;const dot=n.lastIndexOf('.');while(p in D.fs){p=d+'/'+(dot>0?n.slice(0,dot)+` (${i})`+n.slice(dot):n+` (${i})`);i++}return p};
const copyTree=(a,c)=>sub(a).forEach(k=>D.fs[c+k.slice(a.length)]=D.fs[k]);
const drop=p=>sub(p).forEach(k=>delete D.fs[k]);
const trash=p=>{if(p===DESK||p===DOCS||p===PICS)return msg('Это системная папка');D.bin[p+'|'+Date.now()]=Object.fromEntries(sub(p).map(k=>[k,D.fs[k]]));drop(p);snd('recycle-bin');changed()};
const create=(d,dir)=>{D.fs[free(d,dir?'Новая папка':'Новый файл.txt')]=dir?0:'';changed()};
function rename(p){if(p===DESK||p===DOCS||p===PICS)return msg('Это системная папка');const n=prompt('Новое имя',base(p));if(!n||n.includes('/')||n===base(p))return;const to=parent(p)+'/'+n;if(to in D.fs)return msg('Такое имя уже есть');copyTree(p,to);drop(p);changed()}
function paste(d){if(!clip||!(clip[0]in D.fs))return;const[a,cutting]=clip;if((d+'/').startsWith(a+'/'))return msg('Нельзя вставить папку в саму себя','critical-stop');if(cutting&&parent(a)===d)return;copyTree(a,free(d,base(a)));if(cutting){drop(a);clip=null}changed()}
function menu(e,items){e.preventDefault();e.stopPropagation();const C=$('#ctx');C.replaceChildren(...items.map(([t,f])=>el('div',{textContent:t,onclick:()=>{C.hidden=true;f()}})));C.hidden=false;C.style.left=Math.min(e.clientX,innerWidth-C.offsetWidth-4)+'px';C.style.top=Math.min(e.clientY,innerHeight-C.offsetHeight-4)+'px'}
const fileMenu=p=>[['Открыть',()=>openFile(p)],['Вырезать',()=>clip=[p,true]],['Копировать',()=>clip=[p,false]],...(isDir(p)?[['Вставить в папку',()=>paste(p)]]:[]),['Переименовать',()=>rename(p)],['Удалить',()=>trash(p)],['Свойства',()=>msg(`${p} — ${isDir(p)?'объектов: '+(sub(p).length-1):'символов: '+D.fs[p].length}`,'notify')]];
const dirMenu=d=>[['Создать папку',()=>create(d,true)],['Создать текстовый файл',()=>create(d)],['Вставить',()=>paste(d)]];

function editor(rich){return(b,file)=>{
  const dir=file?parent(file):DOCS,name=el('input',{value:file?base(file):rich?'Документ.html':'Заметка.txt'});
  const t=el(rich?'div':'textarea',{className:'grow',contentEditable:rich});
  if(file)t[rich?'innerHTML':'value']=D.fs[file];
  const bar=row(name,btn('Сохранить',()=>{D.fs[dir+'/'+name.value.replace(/\//g,'-')]=t[rich?'innerHTML':'value'];changed();snd('notify')}));
  if(rich){for(const[l,c]of[['Ж','bold'],['К','italic'],['Ч','underline'],['⇤','justifyLeft'],['↔','justifyCenter'],['⇥','justifyRight'],['• Список','insertUnorderedList']]){const x=btn(l,()=>document.execCommand(c));x.onmousedown=e=>e.preventDefault();bar.append(x)}
    bar.append(el('input',{type:'color',oninput:e=>{t.focus();document.execCommand('foreColor',false,e.target.value)}}))}
  b.append(bar,t)}}

function explorer(b,start){
  let cur=start&&isDir(start)?start:'C:',hist=[cur],h=0;
  const addr=el('input',{style:'flex:1'}),tree=el('div',{className:'grow tree'}),list=el('div',{className:'grow tiles'}),stat=el('small');
  const go=p=>{if(!isDir(p))return msg('Папка не найдена','critical-stop');hist.splice(++h,1e9,p);cur=p;draw()};
  const step=d=>{const p=hist[h+d];if(p&&isDir(p)){h+=d;cur=p;draw()}};
  addr.onkeydown=e=>{if(e.key==='Enter')go(addr.value.replace(/\/$/,''))};
  function draw(){if(!b.isConnected)return views.delete(draw);if(!isDir(cur))cur='C:';addr.value=cur;
    tree.replaceChildren(...Object.keys(D.fs).filter(isDir).sort().map(p=>el('div',{textContent:'📁 '+base(p),className:p===cur?'on':'',style:`padding-left:${p.split('/').length*12-12}px`,onclick:()=>go(p)})));
    const L=kids(cur).sort((a,c)=>isDir(c)-isDir(a)||a.localeCompare(c));
    list.replaceChildren(...L.map(p=>{const d=el('div',{className:'tile'},icon(fileIcon(p)),base(p));
      d.onclick=()=>{[...list.children].forEach(c=>c.classList.remove('on'));d.classList.add('on')};
      d.ondblclick=()=>isDir(p)?go(p):openFile(p);d.oncontextmenu=e=>menu(e,fileMenu(p));return d}));
    stat.textContent='Объектов: '+L.length}
  list.oncontextmenu=e=>menu(e,dirMenu(cur));
  b.append(row(btn('←',()=>step(-1)),btn('→',()=>step(1)),btn('↑',()=>cur!=='C:'&&go(parent(cur))),addr),row(btn('Новая папка',()=>create(cur,true)),btn('Новый файл',()=>create(cur)),btn('Вставить',()=>paste(cur))),
    el('div',{style:'display:flex;flex:1;gap:4px;min-height:0'},tree,list),stat);views.add(draw);draw()}

function bin(b){
  const list=el('div',{className:'grow list'});
  const restore=k=>{const root=k.split('|')[0],T=D.bin[k],up=parent(root),to=free(isDir(up)?up:DOCS,base(root));for(const p in T)D.fs[to+p.slice(root.length)]=T[p];delete D.bin[k];snd('notify');changed()};
  function draw(){if(!b.isConnected)return views.delete(draw);list.replaceChildren(...Object.keys(D.bin).map(k=>el('div',{},k.split('|')[0]+' ',btn('Восстановить',()=>restore(k)))))}
  b.append(row(btn('Очистить корзину',()=>{D.bin={};snd('notify');changed()})),list);views.add(draw);draw()}

function calc(b){
  const out=el('input',{readOnly:true,value:'0',style:'text-align:right;font-size:20px;padding:4px 6px'}),g=el('div',{style:'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1'});
  const press=k=>{let v=out.value==='0'||out.value==='Ошибка'?'':out.value;
    const ev=s=>+(+Function('return('+s.replace(/(^|[-+*/])0+(?=\d)/g,'$1').replace(/-/g,' - ')+')')()).toFixed(10);
    try{if(k==='C')v='';else if(k==='←')v=v.slice(0,-1);else if(k==='=')v=ev(v||'0');else if(k==='√')v=Math.sqrt(ev(v||'0'));else if(k==='%')v=ev(v||'0')/100;else v+=k;
      v=String(v);if(/NaN|Infinity/.test(v))v='Ошибка'}catch{v='Ошибка'}out.value=v||'0'};
  for(const k of ['C','←','√','%','7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+'])g.append(btn(k,()=>press(k)));
  b.append(out,g)}

function cmd(b,_,W){
  const out=el('pre',{style:'white-space:pre-wrap'}),inp=el('input',{style:'background:#000;color:#c0c0c0;border:0;outline:0;width:100%'});
  const box=el('div',{className:'grow',style:'background:#000;color:#c0c0c0;font-family:Consolas,monospace'},out,inp);b.append(box);
  let cwd=DOCS;const say=s=>out.append(s+'\n');say('Windows XP [Версия 5.1.2600]\nВведите help для списка команд.\n');box.onclick=()=>inp.focus();
  inp.onkeydown=e=>{if(e.key!=='Enter')return;const s=inp.value.trim(),[c,...a]=s.split(' '),f=a.join(' ');inp.value='';say('C:\\> '+s);
    const path=cwd+'/'+f;
    const C={help:()=>'help, dir, cd, md, type, del, echo, cls, date, time, ver, color, start, exit',dir:()=>kids(cwd).map(p=>(isDir(p)?'<DIR> ':'      ')+base(p)).join('\n'),
      cd:()=>{const to=f==='..'?parent(cwd)||'C:':path;if(!isDir(to))return'Папка не найдена';cwd=to;return cwd},
      md:()=>{if(!f||f.includes('/')||path in D.fs)return'Неверное имя';D.fs[path]=0;changed()},
      type:()=>D.fs[path]||'Файл пуст или не найден',del:()=>{if(!(path in D.fs))return'Не найдено';trash(path);return'Перемещено в корзину'},
      echo:()=>f,cls:()=>{out.textContent=''},date:()=>new Date().toLocaleDateString('ru'),time:()=>new Date().toLocaleTimeString('ru'),ver:()=>'Windows XP 1.0',
      color:()=>{box.style.color=inp.style.color=f||'#c0c0c0'},start:()=>{if(!APPS[f])return'Доступно: '+Object.keys(APPS).join(', ');open_(f)},exit:()=>W.close()};
    if(s){const r=C[c.toLowerCase()]?C[c.toLowerCase()]():'Неизвестная команда';if(r)say(r)}box.scrollTop=1e9};
  setTimeout(()=>inp.focus())}

function paint(b){
  const cv=el('canvas',{width:640,height:400}),g=cv.getContext('2d',{willReadFrequently:true}),frame=el('div',{className:'frame',hidden:true});
  const T={pencil:['✏️','Карандаш'],brush:['🖌️','Кисть'],spray:['💨','Распылитель'],erase:['🧽','Ластик'],fill:['🪣','Заливка'],pick:['💧','Пипетка'],text:['🔤','Текст'],line:['╱','Линия'],curve:['〰️','Кривая'],rect:['▭','Прямоугольник'],round:['▢','Скруглённый'],oval:['◯','Овал'],poly:['⬠','Многоугольник'],select:['⬚','Выделение'],zoom:['🔍','Лупа']};
  let tool='pencil',c1='#000000',c2='#ffffff',col,alt,s,last,snap,curve,bend,poly,sel,drag,zm=1,timer,undo=[];
  const name=el('input',{value:'Рисунок.png'}),size=el('input',{type:'range',min:1,max:40,value:3}),solid=el('input',{type:'checkbox'}),stat=el('small'),now=el('div',{style:'height:26px;border:5px solid;border-radius:3px'}),tools=el('div',{className:'grid'});
  const show=()=>{now.style.borderColor=c1;now.style.background=c2;stat.textContent=T[tool][1]};
  const wipe=()=>{g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height)};
  const grab=()=>g.getImageData(0,0,cv.width,cv.height),put=i=>g.putImageData(i,0,0);
  const keep=()=>{undo.push(grab());if(undo.length>20)undo.shift()};
  const reset=()=>{s=curve=bend=poly=sel=drag=null;frame.hidden=true;clearInterval(timer)};
  const zoom=()=>{cv.style.width=cv.width*zm+'px';reset()};
  const resize=(w,h)=>{cv.width=w;cv.height=h;wipe();zoom()};
  const back=()=>{const u=undo.pop();if(!u)return;cv.width=u.width;cv.height=u.height;put(u);zoom()};
  const box=(a,z)=>[Math.min(a[0],z[0]),Math.min(a[1],z[1]),Math.abs(z[0]-a[0]),Math.abs(z[1]-a[1])];
  const mark=([x,y,w,h])=>{frame.hidden=false;Object.assign(frame.style,{left:x*zm+'px',top:y*zm+'px',width:w*zm+'px',height:h*zm+'px'})};
  const style=()=>{g.lineCap=g.lineJoin='round';g.lineWidth=tool==='pencil'?1:tool==='erase'?size.value*3:+size.value;g.strokeStyle=g.fillStyle=tool==='erase'?c2:col};
  const finish=()=>{if(solid.checked){g.fillStyle=alt;g.fill()}g.stroke()};
  const pos=e=>[Math.floor(e.offsetX/zm),Math.floor(e.offsetY/zm)];
  function fill(x,y){const w=cv.width,im=grab(),p=new Uint32Array(im.data.buffer),from=p[y*w+x],c=parseInt(col.slice(1),16),to=(0xff000000|(c&255)<<16|(c&0xff00)|c>>16)>>>0;
    if(from===to)return;const q=[y*w+x];while(q.length){const i=q.pop();if(p[i]!==from)continue;p[i]=to;if(i%w)q.push(i-1);if(i%w<w-1)q.push(i+1);q.push(i-w,i+w)}put(im)}
  cv.onpointerdown=e=>{if(e.button===1)return;const q=pos(e),r=e.button===2;col=r?c2:c1;alt=r?c1:c2;b.focus({preventScroll:true});
    if(tool==='zoom'){zm=r?Math.max(1,zm/2):Math.min(8,zm*2);return zoom()}
    if(tool==='pick'){const d=g.getImageData(...q,1,1).data,h='#'+[0,1,2].map(i=>d[i].toString(16).padStart(2,'0')).join('');r?c2=h:c1=h;return show()}
    if(tool==='text'){const t=prompt('Текст');if(t){keep();style();g.font=`${12+size.value*2}px Tahoma`;g.fillText(t,...q)}return}
    if(tool==='fill'){keep();return fill(...q)}
    if(tool==='poly'){if(!poly){keep();snap=grab();poly=[]}poly.push(q);put(snap);style();g.beginPath();poly.forEach(v=>g.lineTo(...v));g.lineTo(...q);g.stroke();return}
    cv.setPointerCapture(e.pointerId);s=last=q;
    if(tool==='curve'&&curve){bend=true;return}
    if(tool==='select'&&sel&&q[0]>=sel[0]&&q[0]<sel[0]+sel[2]&&q[1]>=sel[1]&&q[1]<sel[1]+sel[3]){keep();drag=g.getImageData(...sel);g.fillStyle=c2;g.fillRect(...sel);snap=grab();return}
    if(tool!=='select')keep();snap=grab();style();
    if(tool==='spray')timer=setInterval(()=>{if(!cv.isConnected)return clearInterval(timer);for(let i=0;i<14;i++){const a=Math.random()*7,d=Math.random()*size.value*3;g.fillRect(last[0]+Math.cos(a)*d,last[1]+Math.sin(a)*d,1,1)}},30);
    else if(/pencil|brush|erase/.test(tool)){g.beginPath();g.moveTo(...q);g.lineTo(...q);g.stroke()}};
  cv.onpointermove=e=>{const q=pos(e);stat.textContent=`${T[tool][1]} · ${q[0]}, ${q[1]} · ×${zm}`;if(!s)return;
    if(tool==='spray')return last=q;
    if(/pencil|brush|erase/.test(tool)){style();g.beginPath();g.moveTo(...last);g.lineTo(...q);g.stroke();return last=q}
    if(drag){const x=sel[0]+q[0]-s[0],y=sel[1]+q[1]-s[1];put(snap);g.putImageData(drag,x,y);last=[x,y];return mark([x,y,sel[2],sel[3]])}
    if(tool==='select'){last=q;return mark(box(s,q))}
    put(snap);style();g.beginPath();
    if(bend){g.moveTo(...curve[0]);g.quadraticCurveTo(...q,...curve[1]);return g.stroke()}
    last=q;const[x,y,w,h]=box(s,q);
    if(tool==='line'||tool==='curve'){g.moveTo(...s);g.lineTo(...q);return g.stroke()}
    if(tool==='oval')g.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);else if(tool==='round')g.roundRect(x,y,w,h,Math.min(18,w/2,h/2));else g.rect(x,y,w,h);
    finish()};
  cv.onpointerup=()=>{if(!s)return;clearInterval(timer);
    if(drag){sel=[...last,sel[2],sel[3]];drag=null}
    else if(tool==='select'){sel=box(s,last);if(!sel[2]||!sel[3]){sel=null;frame.hidden=true}}
    else if(tool==='curve'){if(bend){curve=bend=null}else curve=[s,last]}
    s=null};
  cv.ondblclick=()=>{if(!poly)return;put(snap);style();g.beginPath();poly.forEach(v=>g.lineTo(...v));g.closePath();finish();poly=null};
  cv.oncontextmenu=e=>e.preventDefault();
  const file=el('input',{type:'file',accept:'image/*',hidden:true,onchange:e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{keep();resize(Math.min(i.width,1600),Math.min(i.height,1200));g.drawImage(i,0,0,cv.width,cv.height);name.value=f.name.replace(/\.\w+$/,'.png')};i.src=URL.createObjectURL(f);file.value=''}});
  const store=()=>{D.fs[PICS+'/'+name.value.replace(/\//g,'-').replace(/(\.png)?$/,'.png')]=cv.toDataURL();changed();snd('notify')};
  const M={'Файл':[['Новый',()=>{keep();wipe();reset()}],['Открыть картинку',()=>file.click()],['Сохранить',store]],
    'Правка':[['Отменить (Ctrl+Z)',back],['Очистить',()=>{keep();wipe();reset()}]],
    'Картинка':[['Отразить',()=>{keep();const c=el('canvas',{width:cv.width,height:cv.height});c.getContext('2d').drawImage(cv,0,0);g.save();g.scale(-1,1);g.drawImage(c,-cv.width,0);g.restore()}],
      ['Инвертировать цвета',()=>{keep();g.save();g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.restore()}],
      ['Размер холста',()=>{const v=(prompt('Ширина x высота',cv.width+'x'+cv.height)||'').match(/^(\d+)\D+(\d+)$/);if(v){keep();const old=grab();resize(Math.max(1,Math.min(+v[1],1600)),Math.max(1,Math.min(+v[2],1200)));put(old)}}]]};
  for(const k in T){const x=btn(T[k][0],()=>{tool=k;reset();[...tools.children].forEach(c=>c.classList.toggle('on',c===x));show()});x.title=T[k][1];if(k===tool)x.className='on';tools.append(x)}
  const pal=el('div',{className:'grid pal'},...['#000000','#5b6470','#ffffff','#7a1f2b','#e2483d','#e9a23b','#f6d365','#2f7d46','#8fd16a','#14746f','#5fd0c5','#24507a','#6aa9e9','#5b4b8a','#d96fa8'].map(c=>{const x=btn('',()=>{c1=c;show()});x.style.backgroundColor=c;x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();c2=c;show()};return x}));
  b.tabIndex=0;b.onkeydown=e=>{if(e.ctrlKey&&e.code==='KeyZ'&&e.target.tagName!=='INPUT'){e.preventDefault();back()}};
  wipe();show();
  b.append(row(...Object.entries(M).map(([k,items])=>btn(k,e=>menu(e,items))),name,file),
    el('div',{className:'pt'},el('div',{className:'area'},el('div',{},cv,frame)),el('div',{className:'side'},tools,'Толщина',size,el('label',{},solid,' С заливкой'),now,pal,el('input',{type:'color',oninput:e=>{c1=e.target.value;show()}}))),stat)}

function viewer(b,file){
  const img=el('img',{style:'max-width:100%'}),cap=el('span');let L=Object.keys(D.fs).filter(f=>f.endsWith('.png')&&D.fs[f]).map(f=>[f,D.fs[f]]),i=Math.max(0,L.findIndex(x=>x[0]===file)),zm=1;
  const show=()=>{const x=L[i];if(x){img.src=x[1];cap.textContent=x[0]}else cap.textContent='Нет картинок';img.style.zoom=zm};
  const go=d=>{if(L.length){i=(i+d+L.length)%L.length;show()}};
  b.append(row(btn('◀',()=>go(-1)),btn('▶',()=>go(1)),btn('+',()=>{zm*=1.25;show()}),btn('−',()=>{zm/=1.25;show()}),
    el('input',{type:'file',accept:'image/*',multiple:true,onchange:e=>{L=[...e.target.files].map(f=>[f.name,URL.createObjectURL(f)]);i=0;show()}}),cap),el('div',{className:'grow'},img));show()}

function player(b){
  const v=el('video',{controls:true,style:'width:100%;height:160px;background:#111;flex:none'}),list=el('div',{className:'grow list'});let cur=0;
  const L=['startup','shutdown','notify','insert','exclamation','critical-stop'].map(x=>[x+'.mp3',`xp sounds/${x}.mp3`]);
  const play=i=>{cur=(i+L.length)%L.length;v.src=L[cur][1];v.play();draw()};
  const draw=()=>list.replaceChildren(...L.map((x,i)=>el('div',{textContent:'♪ '+x[0],className:i===cur?'on':'',onclick:()=>play(i)})));
  v.onended=()=>play(cur+1);
  b.append(v,row(btn('⏮',()=>play(cur-1)),btn('⏭',()=>play(cur+1)),el('input',{type:'file',accept:'audio/*,video/*',multiple:true,onchange:e=>{for(const f of e.target.files)L.push([f.name,URL.createObjectURL(f)]);snd('insert');draw()}})),list);draw()}

function web(b){
  const url=el('input',{style:'flex:1;min-width:160px',placeholder:'Вставьте ссылку или введите запрос и нажмите Enter'}),f=el('iframe',{className:'grow',allow:'autoplay; fullscreen; encrypted-media',allowFullscreen:true});
  const find=el('input',{style:'width:70%;padding:6px',placeholder:'Ссылка или запрос'});
  const home=el('div',{className:'grow',style:'flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#222'},el('h2',{textContent:'Домашняя страница'}),find,el('p',{textContent:'Если сайт пишет, что отказывает в подключении, нажмите ↗.'}));
  let hist=[],h=-1;
  const link=v=>{
    if(!/^https?:\/\//i.test(v)){
      if(/^(localhost(:\d+)?|[^\s\/]+\.[^\s\/.]{2,})([\/?#]\S*)?$/.test(v))v=(v.startsWith('localhost')?'http://':'https://')+v;
      else return'https://www.google.com/search?igu=1&q='+encodeURIComponent(v)}
    const yt=v.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
    if(yt)return'https://www.youtube.com/embed/'+yt[1];
    if(/^https?:\/\/(www\.)?google\.[a-z.]+\/?$/i.test(v))return'https://www.google.com/webhp?igu=1';
    return v};
  const view=page=>{f.style.display=page?'':'none';home.style.display=page?'none':'flex'};
  const show=([v,u])=>{view(true);f.src=u;url.value=v};
  const go=v=>{v=v.trim();if(!v)return;hist.splice(++h,1e9,[v,link(v)]);show(hist[h])};
  const step=d=>{if(hist[h+d]){h+=d;show(hist[h])}};
  url.onkeydown=e=>{if(e.key==='Enter')go(url.value)};
  find.onkeydown=e=>{if(e.key==='Enter')go(find.value)};
  b.append(row(btn('←',()=>step(-1)),btn('→',()=>step(1)),btn('⟳',()=>h>=0&&show(hist[h])),btn('⌂',()=>{view(false);url.value=''}),url,btn('Перейти',()=>go(url.value)),btn('↗',()=>url.value&&window.open(link(url.value.trim())))),row(btn('Википедия',()=>go('ru.wikipedia.org')),btn('Google',()=>go('google.com'))),home,f);
  view(false);setTimeout(()=>url.focus())}

function registry(b){
  const list=el('div',{className:'grow list'});
  const draw=()=>list.replaceChildren(el('p',{textContent:'📂 HKEY_CURRENT_USER\\Windows XP (двойной щелчок — изменить)'}),
    ...Object.entries(D.cfg).map(([k,v])=>el('div',{textContent:`${k}  =  ${String(v).slice(0,60)}`,ondblclick:()=>{const x=prompt(k,v);if(x!==null){D.cfg[k]=x;save();apply();draw()}}})));
  b.append(row(btn('Новый параметр',()=>{const k=prompt('Имя параметра');if(k){D.cfg[k]??='';save();draw()}}),btn('Обновить',draw)),list);draw()}

function tasks(b){
  const list=el('div',{className:'grow list'}),info=el('span');let old;
  const draw=()=>{const key=[...wins].map(w=>w.name_).join();info.textContent='Процессов: '+wins.size;if(key===old)return;old=key;
    list.replaceChildren(...[...wins].map(w=>el('div',{},w.name_+' ',btn('Снять задачу',()=>{w.close();draw()}))))};
  b.append(info,list);draw();const t=setInterval(()=>b.isConnected?draw():clearInterval(t),700)}

function settings(b){
  const C=D.cfg,set=(k,v)=>{C[k]=v;save();apply()};
  const shell=el('div',{className:'cp-shell'}),side=el('aside',{className:'cp-side'}),main=el('main',{className:'cp-main'});
  const categories=[
    ['appearance','Appearance.png','Оформление и темы'],
    ['network','Entire Network.png','Сеть и подключения'],
    ['users','User Accounts.png','Учётные записи'],
    ['regional','Date and Time.png','Дата, время и язык'],
    ['access','Accessibility.png','Специальные возможности'],
    ['performance','Performance.png','Производительность'],
    ['security','Security Center.png','Центр безопасности']
  ];
  const link=(txt,fn)=>{const a=el('a',{textContent:txt,onclick:fn});return a};
  const drawHome=()=>{
    main.replaceChildren(el('h1',{className:'cp-title',textContent:'Выберите категорию'}));
    const grid=el('div',{className:'cp-grid'});
    categories.forEach(([id,ico,name])=>grid.append(el('div',{className:'cp-category',onclick:()=>drawCategory(id)},el('span',{className:'cp-ico'},el('img',{src:'xp icons/'+ico,alt:name})),el('b',{textContent:name}))));
    main.append(grid);
  };
  const control=(label,node)=>row(el('label',{textContent:label}),node);
  const select=(value,items,change)=>el('select',{value,onchange:e=>change(e.target.value)},...items.map(([v,t])=>el('option',{value:v,textContent:t,selected:String(v)===String(value)})));
  const drawCategory=id=>{
    const cat=categories.find(x=>x[0]===id);main.replaceChildren(btn('← Все категории',drawHome,'cp-back'),el('h1',{className:'cp-title',textContent:cat[2]}));
    const panel=el('section',{className:'cp-detail'});main.append(panel);
    if(id==='appearance'){
      panel.append(el('h3',{textContent:'Экран и оформление'}),el('p',{textContent:'Настройте внешний вид рабочего стола Windows XP.'}));
      const wall=select(Object.keys(WALL).find(k=>WALL[k]===C.wallpaper)||'По умолчанию',Object.keys(WALL).map(k=>[k,k]),v=>set('wallpaper',WALL[v]));
      panel.append(control('Фоновый рисунок:',wall),control('Свои обои:',el('input',{type:'file',accept:'image/*',onchange:e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>set('wallpaper',`url(${r.result}) center/cover`);r.readAsDataURL(f)}})),control('Высота панели задач:',el('input',{type:'range',min:30,max:64,value:barH(),oninput:e=>{set('bar',e.target.value);desktop()}})),control('Размер значков:',select(C.icon||'32',[['32','Обычные'],['48','Крупные'],['64','Огромные']],v=>{set('icon',v);desktop()})));
      panel.append(el('h3',{textContent:'Анимация окон',style:'margin-top:15px'}),control('Сворачивание:',select(C.minimizeAnim||'taskbar',[['taskbar','В панель задач (XP)'],['zoom','Уменьшение к центру'],['fade','Плавное исчезновение'],['slide','Скольжение вниз'],['classic','Сворачивание полоской']],v=>set('minimizeAnim',v))),control('Разворачивание:',select(C.restoreAnim||'taskbar',[['taskbar','Из панели задач (XP)'],['zoom','Увеличение из центра'],['fade','Плавное появление'],['slide','Выезд снизу'],['classic','Разворачивание полоской']],v=>set('restoreAnim',v))),control('Скорость:',select(String(C.animSpeed||480),[['850','Очень медленная'],['650','Медленная'],['480','Обычная'],['320','Быстрая']],v=>set('animSpeed',v))));
    }else if(id==='users'){
      panel.append(el('h3',{textContent:'Учётные записи пользователей'}),el('p',{textContent:'Текущий пользователь: '+(C.user||'Пользователь')}),control('Имя пользователя:',el('input',{value:C.user||'Пользователь',onchange:e=>{set('user',e.target.value);desktop()}})));
    }else if(id==='performance'||id==='access'){
      panel.append(el('h3',{textContent:id==='access'?'Специальные возможности':'Параметры быстродействия'}),el('p',{textContent:'Настройте визуальные эффекты и скорость работы интерфейса.'}),control('Скорость анимации:',select(String(C.animSpeed||480),[['850','Очень медленная'],['650','Медленная'],['480','Обычная'],['320','Быстрая']],v=>set('animSpeed',v))));
      panel.append(control('Эффект сворачивания:',select(C.minimizeAnim||'taskbar',[['taskbar','Windows XP'],['zoom','Масштабирование'],['fade','Исчезновение'],['slide','Скольжение'],['classic','Полоска']],v=>set('minimizeAnim',v))));
    }else{
      const info={network:'Настройки сетевых подключений и параметров Интернета.',regional:'Региональные параметры, дата, время и язык системы.',security:'Состояние защиты и основные параметры безопасности компьютера.'};
      panel.append(el('h3',{textContent:cat[2]}),el('p',{textContent:info[id]||'Раздел панели управления Windows XP.'}),el('p',{textContent:'Этот раздел пока содержит только основные параметры симулятора.'}));
    }
  };
  side.append(el('div',{className:'cp-side-head',textContent:'🖥  Панель управления'}));
  const box1=el('div',{className:'cp-side-card'});box1.append(el('b',{textContent:'См. также'}),link('Переключиться к классическому виду',drawHome));
  const box2=el('div',{className:'cp-side-card'});box2.append(el('b',{textContent:'См. также'}),link('Справка и поддержка',()=>msg('Справка Windows XP')) ,link('Центр обновления Windows',()=>msg('Обновления недоступны в этой локальной симуляции.')));
  side.append(box1,box2);shell.append(side,main);b.style.padding='0';b.style.gap='0';b.append(shell);drawHome();
}

function mines(b){
  const lvl=el('select',{},el('option',{value:'9,10',textContent:'Новичок'}),el('option',{value:'16,40',textContent:'Любитель'})),info=el('span'),g=el('div',{className:'cells'});
  let S,N,M,C,first,over,t=0,timer;
  const near=i=>[-1,0,1].flatMap(y=>[-1,0,1].map(x=>{const r=(i/S|0)+y,c=i%S+x;return(x||y)&&r>=0&&r<S&&c>=0&&c<S?r*S+c:-1})).filter(j=>j>=0);
  const stat=()=>info.textContent=`💣 ${M-C.filter(c=>c.f).length}  ⏱ ${t}`;
  const openC=i=>{const c=C[i];if(c.o||c.f)return;c.o=1;c.e.disabled=true;const k=near(i).filter(j=>C[j].m).length;c.e.textContent=k||'';if(!k)near(i).forEach(openC)};
  const end=()=>{over=1;clearInterval(timer)};
  const click=i=>{if(over||C[i].f||C[i].o)return;
    if(first){first=0;const free=[...C.keys()].filter(j=>j!==i&&!near(i).includes(j));for(let k=0;k<M;k++)C[free.splice(Math.random()*free.length|0,1)[0]].m=1;timer=setInterval(()=>{if(!b.isConnected)return clearInterval(timer);t++;stat()},1000)}
    if(C[i].m){end();C.forEach(c=>c.m&&(c.e.textContent='💣'));msg('Бум! Вы проиграли.','critical-stop');return}
    openC(i);if(C.filter(c=>c.o).length===N-M){end();msg('Победа!','notify')}stat()};
  const start=()=>{clearInterval(timer);[S,M]=lvl.value.split(',').map(Number);N=S*S;first=1;over=0;t=0;g.style.gridTemplateColumns=`repeat(${S},28px)`;
    C=Array.from({length:N},(_,i)=>{const c={e:btn('',()=>click(i))};c.e.oncontextmenu=e=>{e.preventDefault();if(!over&&!c.o){c.f=!c.f;c.e.textContent=c.f?'🚩':'';stat()}};return c});
    g.replaceChildren(...C.map(c=>c.e));stat()};
  lvl.onchange=start;b.append(row(lvl,btn('Новая игра',start),info),g);start()}

function chess(b){
  const G={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'},R=[[1,0],[-1,0],[0,1],[0,-1]],X=[[1,1],[1,-1],[-1,1],[-1,-1]],N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const col=p=>p?(p<'a'?'w':'b'):'',opp=c=>c==='w'?'b':'w';
  let B,turn,sel,ep,cr,over,half,seen;
  function pseudo(B,i,ep){const p=B[i],t=p.toLowerCase(),me=col(p),r=i>>3,c=i&7,out=[];
    const inB=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
    const add=(r,c)=>{if(!inB(r,c))return false;const j=r*8+c;if(col(B[j])===me)return false;out.push(j);return!B[j]};
    if(t==='p'){const d=me==='w'?-1:1;if(inB(r+d,c)&&!B[i+8*d]){out.push(i+8*d);if(r===(me==='w'?6:1)&&!B[i+16*d])out.push(i+16*d)}
      for(const x of[-1,1])if(inB(r+d,c+x)){const j=i+8*d+x;if(B[j]&&col(B[j])!==me||j===ep)out.push(j)}}
    else if(t==='n')N.forEach(([y,x])=>add(r+y,c+x));
    else for(const[y,x]of t==='r'?R:t==='b'?X:[...R,...X])for(let k=1;add(r+y*k,c+x*k)&&t!=='k';k++);
    return out}
  const attacked=(B,s,by)=>{const T=[...B];T[s]=by==='w'?'p':'P';return T.some((p,i)=>col(p)===by&&pseudo(T,i,-1).includes(s))};
  function moved(i,j,pr='q'){const T=[...B],p=T[i],t=p.toLowerCase(),w=col(p)==='w';T[j]=p;T[i]='';
    if(t==='p'){if(j===ep)T[j+(w?8:-8)]='';if(j<8||j>55)T[j]=w?pr.toUpperCase():pr}
    if(t==='k'&&Math.abs(j-i)===2){const[a,c]=j>i?[j+1,j-1]:[j-2,j+1];T[c]=T[a];T[a]=''}return T}
  function legal(i){const me=col(B[i]),o=opp(me),m=pseudo(B,i,ep),K=me==='w'?'K':'k';
    if(B[i]===K&&i===(me==='w'?60:4)&&!attacked(B,i,o)){const rook=me==='w'?'R':'r';
      if(cr.includes(K)&&!B[i+1]&&!B[i+2]&&B[i+3]===rook&&!attacked(B,i+1,o))m.push(i+2);
      if(cr.includes(me==='w'?'Q':'q')&&!B[i-1]&&!B[i-2]&&!B[i-3]&&B[i-4]===rook&&!attacked(B,i-1,o))m.push(i-2)}
    return m.filter(j=>{const T=moved(i,j);return!attacked(T,T.indexOf(K),o)})}
  const all=()=>B.flatMap((p,i)=>col(p)===turn?legal(i).map(j=>[i,j]):[]);
  const g=el('div',{className:'cells chess'}),info=el('b'),bot=el('input',{type:'checkbox'});
  function move(i,j,auto){const p=B[i],t=p.toLowerCase();let pr='q';
    if(t==='p'&&(j<8||j>55)&&!auto){const a=(prompt('Превращение: q — ферзь, r — ладья, b — слон, n — конь','q')||'q').toLowerCase();if('qrbn'.includes(a)&&a.length===1)pr=a}
    half=t==='p'||B[j]?0:half+1;const T=moved(i,j,pr),rights={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
    for(const x of(rights[i]||'')+(rights[j]||''))cr=cr.replace(x,'');
    ep=t==='p'&&Math.abs(j-i)===16?(i+j)/2:-1;B=T;turn=opp(turn);sel=null;
    const key=B.join()+turn+cr+ep;seen[key]=(seen[key]||0)+1;
    const check=attacked(B,B.indexOf(turn==='w'?'K':'k'),opp(turn)),rest=B.filter(x=>x&&x.toLowerCase()!=='k').join('').toLowerCase();
    let end='';if(!all().length)end=check?'Мат! Победили '+(turn==='w'?'чёрные':'белые'):'Пат — ничья';else if(half>=100)end='Ничья: правило 50 ходов';else if(seen[key]>=3)end='Ничья: троекратное повторение';else if(!rest||rest==='n'||rest==='b')end='Ничья: не хватает фигур';
    over=!!end;info.textContent=end||(turn==='w'?'Ход белых':'Ход чёрных')+(check?' — шах!':'');draw();if(end)msg(end,'notify');
    else if(bot.checked&&turn==='b')setTimeout(()=>{if(!b.isConnected||turn!=='b'||over)return;const v={p:1,n:3,b:3,r:5,q:9},m=all().map(m=>[m,(v[B[m[1]].toLowerCase()]||0)+Math.random()]).sort((a,c)=>c[1]-a[1]);move(...m[0][0],true)},400)}
  function draw(){const m=sel!=null?legal(sel):[];g.replaceChildren(...B.map((p,i)=>{
    const e=btn(p?G[p.toLowerCase()]+'\uFE0E':'',()=>{if(over||bot.checked&&turn==='b')return;if(m.includes(i))return move(sel,i);sel=col(p)===turn?i:null;draw()});
    e.style.cssText=`background:${i===sel?'#f6d365':m.includes(i)?'#9fd58a':((i>>3)+i)%2?'#7d6b91':'#eee4d4'};color:${col(p)==='w'?'#fff':'#111'};text-shadow:0 0 3px ${col(p)==='w'?'#000':'#fff'}`;return e}))}
  const start=()=>{B=[...'rnbqkbnr','pppppppp'.split(''),Array(32).fill(''),'PPPPPPPP'.split(''),...'RNBQKBNR'].flat();turn='w';sel=null;ep=-1;cr='KQkq';over=false;half=0;seen={};info.textContent='Ход белых';draw()};
  b.append(row(btn('Новая партия',start),el('label',{},bot,' против компьютера'),info),g);start()}

function solitaire(b){
  const table=el('div',{className:'sol'}),S='♠♥♣♦',V=['','A',2,3,4,5,6,7,8,9,10,'J','Q','K'];let P,sel,won;
  const start=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<14;r++)d.push({r,s});for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
    P=Array.from({length:13},()=>[]);for(let t=0;t<7;t++){P[6+t]=d.splice(0,t+1);P[6+t][t].up=1}P[0]=d;sel=null;won=0;draw()};
  function move(p,i,q){const c=P[p][i],top=P[q].at(-1);if(p===q||q<2)return false;
    const ok=q<6?i===P[p].length-1&&(top?top.s===c.s&&c.r===top.r+1:c.r===1):top?top.up&&top.s%2!==c.s%2&&c.r===top.r-1:c.r===13;
    if(ok){P[q].push(...P[p].splice(i));if(p>5&&P[p].length)P[p].at(-1).up=1}return ok}
  function click(p,i){
    if(p===0){if(P[0].length){const c=P[0].pop();c.up=1;P[1].push(c)}else{P[0]=P[1].reverse();P[0].forEach(c=>c.up=0);P[1]=[]}sel=null}
    else if(sel&&sel[0]===p&&sel[1]===i){[2,3,4,5].some(q=>move(p,i,q));sel=null}
    else if(sel&&move(...sel,p))sel=null;else sel=P[p][i]?.up?[p,i]:null;
    draw();if(!won&&[2,3,4,5].every(q=>P[q].length===13)){won=1;msg('Пасьянс сошёлся!','notify')}}
  function card(c,p,i,x,y){const e=el('div',{className:'card'+(!c?' slot':!c.up?' back':'')+(sel&&sel[0]===p&&sel[1]===i?' sel':''),textContent:c?.up?V[c.r]+S[c.s]:'',onclick:()=>click(p,i)});
    e.style.cssText=`left:${x}px;top:${y}px;color:${c&&c.s%2?'#c22':'#111'}`;table.append(e)}
  function draw(){table.replaceChildren();
    for(let p=0;p<6;p++){const x=8+(p<2?p:p+1)*78,i=P[p].length-1;card(P[p][i],p,Math.max(i,0),x,8)}
    for(let t=0;t<7;t++){const p=6+t,x=8+t*78;card(null,p,0,x,110);let y=110;P[p].forEach((c,i)=>{card(c,p,i,x,y);y+=c.up?22:10})}}
  b.append(row(btn('Новая раздача',start)),table);start()}

const about=b=>b.append(el('img',{src:'xp icons/superW.png',className:'big'}),el('h2',{textContent:'Windows XP'}),el('p',{textContent:'Версия 1.0 · Пользователь: '+D.cfg.user}),el('p',{textContent:'© Microsoft'}));
const CLOCK_ICON='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#14746f" stroke-width="3"/><path d="M16 7v9l6 4" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/></svg>');
function clock(b){
  const cv=el('canvas',{width:400,height:400,style:'width:100%;flex:1;min-height:0;object-fit:contain'}),g=cv.getContext('2d'),txt=el('div',{style:'text-align:center;font-size:20px'});
  const line=(a,from,to,w,c)=>{g.beginPath();g.moveTo(200+Math.sin(a)*from,200-Math.cos(a)*from);g.lineTo(200+Math.sin(a)*to,200-Math.cos(a)*to);g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.stroke()};
  const dot=(r,c)=>{g.beginPath();g.arc(200,200,r,0,7);g.fillStyle=c;g.fill()};
  function draw(){if(!cv.isConnected)return;
    const d=new Date(),sec=d.getSeconds()+d.getMilliseconds()/1000,min=d.getMinutes()+sec/60,hr=d.getHours()%12+min/60,T=Math.PI*2;
    g.clearRect(0,0,400,400);dot(196,'#14746f');dot(182,'#fffdf8');
    for(let i=0;i<60;i++)line(i/60*T,i%5?170:158,175,i%5?2:6,'#333');
    g.fillStyle='#222';g.font='bold 30px Tahoma';g.textAlign='center';g.textBaseline='middle';
    for(let i=1;i<=12;i++)g.fillText(i,200+Math.sin(i/12*T)*132,200-Math.cos(i/12*T)*132);
    line(hr/12*T,-18,90,11,'#222');line(min/60*T,-22,135,7,'#222');line(sec/60*T,-34,155,3,'#d2452f');dot(9,'#d2452f');
    txt.textContent=d.toLocaleTimeString('ru');requestAnimationFrame(draw)}
  b.append(cv,txt);draw()}
const APPS={
  clock:['Часы',CLOCK_ICON,320,370,clock],
  computer:['Мой компьютер','My Computer',660,430,explorer],
  docs:['Мои документы','My Documents',660,430,b=>explorer(b,DOCS)],
  bin:['Корзина','Recycle Bin (empty)',460,320,bin],
  solitaire:['Косынка','Freecell',600,540,solitaire],
  mines:['Сапёр','Minesweeper',500,420,mines],
  chess:['Шахматы','Chess',390,460,chess],
  paint:['Рисовалка','Paint',760,540,paint],
  view:['Просмотр картинок','My Pictures',520,400,viewer],
  player:['Медиаплеер','MP3 player',440,440,player],
  web:['Браузер','Internet Explorer 6',760,500,web],
  reg:['Редактор реестра','Key',500,340,registry],
  tasks:['Диспетчер задач','Task Manager',340,320,tasks],
  settings:['Панель управления','Control Panel',780,540,settings],
  note:['Блокнот','Notepad',460,340,editor(false)],
  word:['Текстовый редактор','Generic Text Document',600,420,editor(true)],
  calc:['Калькулятор','Calculator',260,330,calc],
  cmd:['Командная строка','Command Prompt',540,340,cmd],
  about:['О системе','superW',320,300,about]};

function desktop(){
  const CW=iconS()+56,CH=iconS()+50;
  const rows=Math.max(1,(innerHeight-barH())/CH|0),used={};
  const items=[...Object.entries(APPS).filter(([id])=>!['cmd','settings','word','tasks','reg'].includes(id)).map(([id,a])=>[id,a[0],id==='bin'&&Object.keys(D.bin).length?'Recycle Bin (full)':a[1]]),...kids(DESK).map(p=>[p,base(p),fileIcon(p)])];
  const place={};
  for(const[id]of items){const c=D.pos[id];if(c&&c[0]<(innerWidth/CW|0)&&c[1]<rows&&!used[c]){used[c]=id;place[id]=c}}
  let i=0;for(const[id]of items)if(!place[id]){let c;do{c=[i/rows|0,i%rows];i++}while(used[c]);used[c]=id;place[id]=c}
  $('#desk').replaceChildren(...items.map(([id,name,ic])=>{
    const app=APPS[id],c=place[id],e=el('div',{className:'ic'},icon(ic),name),open=()=>app?open_(id):openFile(id);
    e.style.left=c[0]*CW+4+'px';e.style.top=c[1]*CH+4+'px';e.ondblclick=open;
    e.oncontextmenu=v=>menu(v,app?[['Открыть',open],...(id==='bin'?[['Очистить корзину',()=>{D.bin={};changed()}]]:[])]:fileMenu(id));
    e.onpointerdown=v=>{if(v.button)return;document.querySelectorAll('.ic').forEach(x=>x.classList.remove('on'));e.classList.add('on');
      const x=v.clientX-e.offsetLeft,y=v.clientY-e.offsetTop;let drag;e.setPointerCapture(v.pointerId);
      e.onpointermove=m=>{if(!drag&&Math.hypot(m.clientX-v.clientX,m.clientY-v.clientY)<6)return;drag=1;e.style.left=m.clientX-x+'px';e.style.top=m.clientY-y+'px';e.style.zIndex=5};
      e.onpointerup=()=>{e.onpointermove=e.onpointerup=null;if(!drag)return;
        const to=[Math.max(0,Math.min((innerWidth/CW|0)-1,Math.round((e.offsetLeft-4)/CW))),Math.max(0,Math.min(rows-1,Math.round((e.offsetTop-4)/CH)))],other=used[to];
        if(other===id)return desktop();
        if(!app&&other==='bin')return trash(id);
        if(!app&&other&&!APPS[other]&&isDir(other)){copyTree(id,free(other,base(id)));drop(id);return changed()}
        for(const k in place)D.pos[k]=place[k];D.pos[id]=to;if(other)D.pos[other]=c;save();desktop()}};
    return e}))}

const closeAll=()=>{[...wins].forEach(w=>w.close());$('#menu').hidden=true};
const fade=mid=>{const f=el('div',{style:'position:fixed;inset:0;z-index:100002;background:#000;opacity:0;transition:opacity .8s'});document.body.append(f);f.offsetWidth;f.style.opacity=1;
  setTimeout(()=>{mid();f.style.opacity=0;setTimeout(()=>f.remove(),800)},1100)};
const off=()=>{snd('shutdown');$('#menu').hidden=true;fade(()=>{closeAll();lock()})};

function welcome(){
  if(D.welcomed)return;
  setTimeout(()=>{if(D.welcomed)return;D.welcomed=1;save();snd('exclamation');
    const t=el('div',{id:'toast'},icon('superW'),el('div',{},el('b',{textContent:'Обновление Windows XP'}),el('p',{textContent:'Добро пожаловать! Спасибо, что выбрали нашу ОС.'})),btn('✕',()=>t.remove()));
    document.body.append(t)},2000)}

/* Двухколоночное меню Пуск Windows XP */
function startMenu(){
  const M=$('#menu');
  const find=el('input',{placeholder:'Поиск программы…'});
  const leftList=el('div',{className:'xp-menu-left'});
  const appsWrap=el('div',{style:'display:flex;flex-direction:column;gap:2px'});

  const drawApps=()=>{
    appsWrap.replaceChildren(...Object.entries(APPS)
      .filter(([id,a])=>!['docs','computer','settings'].includes(id)&&a[0].toLowerCase().includes(find.value.toLowerCase()))
      .map(([id,a])=>el('div',{className:'xp-menu-item',onclick:()=>open_(id)},icon(a[1]),el('span',{textContent:a[0]}))));
  };
  find.oninput=drawApps;
  drawApps();
  leftList.append(find,appsWrap);

  const rightItem=(label,ic,fn)=>el('div',{className:'xp-menu-item',onclick:()=>{M.hidden=true;fn()}},icon(ic),el('span',{textContent:label}));
  const rightList=el('div',{className:'xp-menu-right'},
    rightItem('Мои документы','My Documents',()=>open_('docs')),
    rightItem('Мои рисунки','My Pictures',()=>open_('computer',PICS)),
    rightItem('Моя музыка','MP3 player',()=>open_('computer','C:/Моя музыка')),
    rightItem('Мой компьютер','My Computer',()=>open_('computer')),
    el('div',{className:'xp-sep'}),
    rightItem('Настройки','Additional Settings',()=>open_('settings')),
    rightItem('Диспетчер задач','Task Manager',()=>open_('tasks')),
    rightItem('Редактор реестра','Key',()=>open_('reg')),
    el('div',{className:'xp-sep'}),
    rightItem('Командная строка','Command Prompt',()=>open_('cmd')),
    rightItem('О системе','superW',()=>open_('about'))
  );

  const head=el('div',{className:'xp-menu-head'},icon('superW'),el('span',{textContent:D.cfg.user}));
  const body=el('div',{className:'xp-menu-body'},leftList,rightList);
  const foot=el('div',{className:'xp-menu-foot'},
    el('button',{onclick:()=>{snd('logoff');$('#menu').hidden=true;fade(()=>{closeAll();lock()})}},el('span',{className:'xp-foot-icon xp-logoff',textContent:'🔑'}),'Выход из системы'),
    el('button',{onclick:off},el('span',{className:'xp-foot-icon xp-shutdown',textContent:'⏻'}),'Выключение')
  );

  M.replaceChildren(head,body,foot);
  M.hidden=false;
  find.focus();
}

$('#go').onclick=()=>$('#menu').hidden?startMenu():$('#menu').hidden=true;
$('#desk').onpointerdown=()=>$('#menu').hidden=true;
$('#desk').oncontextmenu=e=>menu(e,[['Обновить',desktop],['Упорядочить значки',()=>{D.pos={};save();desktop()}],...dirMenu(DESK),['Персонализация',()=>open_('settings')]]);
$('#bar').oncontextmenu=e=>menu(e,[['Свернуть все окна',()=>{if([...wins].some(w=>!w.hidden))snd('minimize');wins.forEach(w=>w.hidden=true);syncTaskActive()}],['Закрыть все окна',closeAll],['Диспетчер задач',()=>open_('tasks')]]);
document.addEventListener('pointerdown',e=>{if(!$('#ctx').contains(e.target))$('#ctx').hidden=true});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,[contenteditable=true]'))e.preventDefault()});
onresize=desktop;
setInterval(()=>$('#clock').textContent=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}),1000);
apply();desktop();

// ===== Экран входа =====
function lock(){
 const L=$('#lock');L.hidden=false;
 const enter=u=>{snd('logon');D.cfg.user=u.name;save();fade(()=>{L.hidden=true;$('#menu').hidden=true;snd('startup');setTimeout(welcome,1400)})};
 const userList=el('div',{className:'xp-lock-right'},...D.users.map(u=>{
  const info=el('div',{className:'xp-user-info'},el('b',{textContent:u.name}));
  const card=el('div',{className:'xp-user'},icon('superW'),info);
  if(D.users.length>1)card.append(el('button',{className:'user-del',textContent:'✕',title:'Удалить пользователя',onclick:e=>{e.stopPropagation();if(u.pass&&prompt('Пароль пользователя '+u.name)!==u.pass)return snd('critical-stop');if(!confirm('Удалить пользователя '+u.name+'?'))return;D.users.splice(D.users.indexOf(u),1);if(D.cfg.user===u.name)D.cfg.user=D.users[0].name;save();lock()}}));
  card.onclick=()=>{if(!u.pass)return enter(u);if(card.querySelector('input'))return;const inp=el('input',{type:'password',placeholder:'Введите пароль'});const check=()=>{if(inp.value===u.pass)enter(u);else{snd('critical-stop');inp.value='';inp.placeholder='Неверный пароль';inp.focus()}};inp.onkeydown=e=>{if(e.key==='Enter')check()};const go=el('button',{className:'xp-go-btn',textContent:'→',onclick:e=>{e.stopPropagation();check()}});info.append(el('div',{className:'xp-pass-row'},inp,go));inp.focus()};
  return card;
 }),el('button',{className:'xp-add-user',textContent:'+ Новый пользователь',onclick:()=>{const name=prompt('Имя пользователя');if(!name)return;D.users.push({name,pass:prompt('Пароль (можно оставить пустым)')||''});save();lock()}}));
 const left=el('div',{className:'xp-lock-left'},el('div',{style:'display:inline-flex;flex-direction:column;align-items:flex-start'},el('img',{src:'xp icons/superW.png'},),el('small',{textContent:'Microsoft©'})),el('h1',{},'Windows ',el('span',{textContent:'xp'})),el('p',{textContent:'Чтобы начать работу, выберите имя пользователя'}));
 const top=el('div',{className:'xp-lock-top'});
 const center=el('div',{className:'xp-lock-center'},el('div',{className:'xp-lock-wrap'},left,userList));
 const bot=el('div',{className:'xp-lock-bot'},el('button',{className:'xp-lock-off',onclick:()=>{snd('shutdown');alert('Компьютер можно выключить.')}},el('span',{className:'xp-foot-icon xp-shutdown',textContent:'⏻'}),'Выключить компьютер'),el('div',{className:'xp-lock-hint'},el('div',{textContent:'После входа в систему можно добавить или изменить учетные записи.'}),el('div',{textContent:'Для этого откройте «Панель управления» → «Настройки».'})));
 L.replaceChildren(top,center,bot);
}

// ===== Границы экрана =====
// Окна и значки не выходят за пределы рабочего стола
(()=>{
  const area=()=>innerHeight-(document.querySelector('#bar')?.offsetHeight||0);
  const set=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v};
  const fit=e=>{
    if(!e.isConnected||e.hidden||e.matches('[class*=max]'))return;
    const W=innerWidth,H=area();
    if(e.offsetWidth>W)set(e,'width',W+'px');
    if(e.offsetHeight>H)set(e,'height',H+'px');
    const x=Math.max(0,Math.min(e.offsetLeft,W-e.offsetWidth)),y=Math.max(0,Math.min(e.offsetTop,H-e.offsetHeight));
    if(x!==e.offsetLeft)set(e,'left',x+'px');
    if(y!==e.offsetTop)set(e,'top',y+'px');
  };
  new MutationObserver(list=>list.forEach(m=>(m.type==='childList'?[...m.addedNodes]:[m.target]).forEach(n=>{if(n.matches?.('.win,.ic'))fit(n)})))
    .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden']});
  // растягивание за уголок ограничено краями экрана
  document.addEventListener('pointerdown',e=>{
    const w=e.target.closest?.('.win');if(!w)return;
    const free=e.target.closest('.tb,[class*=title]')||w.matches('[class*=max]');
    w.style.maxWidth=free?'':innerWidth-w.offsetLeft+'px';
    w.style.maxHeight=free?'':area()-w.offsetTop+'px';
  },true);
  const all=()=>document.querySelectorAll('.win,.ic').forEach(w=>{w.style.maxWidth=w.style.maxHeight='';fit(w)});
  addEventListener('resize',all);all();
})();

lock();
