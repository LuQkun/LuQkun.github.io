/* © 2026 Luqmanul Hafiz Ahmad Fairul · https://luqkun.github.io · All rights reserved (see LICENSE). */
{
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;
const safeUrl=u=>{if(!u)return'';if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;try{const x=new URL(u);return x.protocol==='https:'||x.protocol==='http:'?x.href:''}catch(e){return''}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const HOOK={};
/* In-page jumps re-aim if the layout shifts mid-scroll (GitHub data arriving above the target). */
let JMP=null;
const jump=el=>{if(!el)return;JMP={el,t:performance.now()};el.scrollIntoView({behavior:RM?'auto':'smooth'})};
const reJump=()=>{if(JMP&&performance.now()-JMP.t<3000)JMP.el.scrollIntoView({behavior:RM?'auto':'smooth'})};
['wheel','touchstart','pointerdown'].forEach(t=>addEventListener(t,()=>{JMP=null},{passive:true}));
addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| $)/.test(e.key)&&!e.target.closest('input,textarea'))JMP=null});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'), el=a&&document.getElementById(a.getAttribute('href').slice(1));if(el)JMP={el,t:performance.now()}},true);
/* Clipboard with a fallback for frames where the async API is blocked. */
const copyText=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const f=document.activeElement, ta=document.createElement('textarea');ta.value=t;ta.readOnly=true;ta.className='sr';ta.tabIndex=-1;ta.setAttribute('aria-hidden','true');
  document.body.append(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();if(f&&f.focus)f.focus({preventScroll:true});return ok};
const rand=(a,b)=>a+Math.random()*(b-a);

/* ================= EDIT HERE ================= */
const ME={
  github:'LuQkun', // GitHub username: GitHub buttons, live repos and activity
  email:'',        // public email address; leave empty to hide email everywhere
  cv:'',           // CV file next to this page, e.g. 'cv.pdf'; empty hides the download
  photo:''         // portrait next to this page, e.g. 'photo.jpg'; empty shows the LH monogram
};
/* keep only usable values: a real-looking address, a PDF next to the page or an http(s) link */
ME.email=/^[^\s@<>"'`]+@[^\s@<>"'`]+\.[a-z]{2,}$/i.test(String(ME.email).trim())?String(ME.email).trim():'';
ME.cv=typeof ME.cv==='string'&&/^(?!\/\/)[\w./-]+\.pdf$/i.test(ME.cv)&&!ME.cv.includes('..')?ME.cv:safeUrl(ME.cv);
const LINKS=[
  {id:'linkedin',n:'LinkedIn',d:'Message me here',u:'https://www.linkedin.com/in/luqmanul-hafiz-ahmad-fairul-4256b7325',c:'#0a66c2',t:'#fff',i:'linkedin'},
  {id:'github',n:'GitHub',d:'Code and repos',u:ME.github&&'https://github.com/'+ME.github,c:'var(--ink)',t:'var(--bg)',i:'github'},
  {id:'email',n:'Email',d:ME.email,u:ME.email&&'mailto:'+ME.email,c:'var(--red)',t:'#fff',i:'mail'},
  {id:'cv',n:'Résumé',d:'PDF',u:ME.cv,c:'var(--blue)',t:'#fff',i:'file'}
];
const STACK=[['HTML','HTML and CSS','var(--red)','#111'],['JS','JavaScript and Node.js','var(--yel)','#111'],['PHP','PHP','var(--blue)','#111'],['PY','Python','var(--ink)','#111'],['SQL','MySQL and SQLite','var(--card2)','var(--ink)'],['FL','Flutter','var(--blue)','#fff']];
/* Skills: [name, what it is, optional link on this site, what that link shows].
   A category with no items stays hidden (AI / ML and Networking, until you add some). */
const SKILLS=[
  {id:'cybersecurity',n:'Cybersecurity',mk:'m-tri',c:'var(--red)',items:[
    ['OWASP Top 10','The OWASP Foundation’s list of the most critical web application security risks, such as broken access control and injection.','#lab','The password lab: weak and breached passwords fall under A07, identification and authentication failures.'],
    ['Penetration testing basics','Authorised, simulated attacks that find weaknesses before real attackers do: recon, scanning, exploitation and reporting.'],
    ['SAST and DAST','Static testing reads source code for flaws. Dynamic testing probes the running application from the outside.','#spot','Spot the vulnerability: find the flawed line in short snippets of code, the kind of bug static analysis looks for, then see the fix.'],
    ['Risk assessment','Identifying assets, threats and vulnerabilities, then rating likelihood and impact to decide what to fix first.','#tp-cvss','The CVSS 3.1 calculator rates how severe a vulnerability is: one input when rating risk.'],
    ['CIA triad','Confidentiality, integrity and availability: the three goals that most security controls protect.','#how','The breach-check story: how a password stays confidential while it is checked against a public breach list.']]},
  {id:'programming',n:'Programming',mk:'',c:'var(--yel)',items:[
    ['JavaScript','The language of the web, running in every browser.','#terminal','Everything interactive here, from the terminal to the password lab, is plain JavaScript.'],
    ['Python','General-purpose language used for scripting, automation and security tooling.'],
    ['PHP','Server-side scripting language behind many web applications.'],
    ['HTML & CSS','Structure and styling for the web.','#case-this-site','This site is plain HTML and CSS with no framework.'],
    ['SQL','Designing relational schemas and writing queries to store and retrieve data.']]},
  {id:'tools',n:'Tools & platforms',mk:'m-circ',c:'var(--blue)',items:[
    ['Node.js','JavaScript runtime for servers and command-line tools.'],
    ['Flutter','Google’s UI toolkit for building mobile, web and desktop apps from one Dart codebase.'],
    ['MySQL','Open-source relational database server, common in PHP web stacks.'],
    ['SQLite','Serverless SQL database that lives in a single file inside an app.']]},
  {id:'aiml',n:'AI / ML',mk:'m-circ',c:'var(--yel)',items:[]},
  {id:'network',n:'Networking',mk:'m-tri',c:'var(--blue)',items:[]}
];
const SK=SKILLS.filter(c=>c.items.length);

/* Education and certifications: both sections stay hidden while these are empty.
   EDU:   {from:'2024', to:'2028', title:'...', org:'...', notes:['...']}
   CERTS: {name:'...', issuer:'...', date:'2025-06', img:'certs/name.jpg', url:'https://verify-link'} */
const EDU=[];
const CERTS=[];

/* Projects with a case study on this page (more come in live from GitHub) */
const PROJECTS=[
  {id:'pyvuln',n:'PyVuln Detector',y:'2026',stack:['Python','CodeBERT','PyTorch','scikit-learn','SQLite'],sum:'Final-year project, in progress: a fine-tuned CodeBERT model that flags vulnerable Python functions by CWE.',gh:'https://github.com/LuQkun/pyvuln-detector'},
  {id:'securetask',n:'SecureTask',y:'2026',stack:['Django','MySQL','Django REST Framework','django-axes'],sum:'Task manager built against the OWASP Top 10. Team of four; I was lead developer and security architect.',gh:'https://github.com/iqbal-labqi/secure-task-management-system'},
  {id:'coldchain',n:'Cold-chain monitor',y:'2026',stack:['Node-RED','MQTT','ESP32','Raspberry Pi','OpenSSL'],sum:'IoT vaccine-fridge monitor, in progress. Team of four; I built the dashboards and security detection rules.',gh:'https://github.com/arffimrxn/secure-coldchain-monitor-iot-security'},
  {id:'password-lab',n:'Password lab',y:'2026',stack:['JavaScript','Web Crypto API','zxcvbn','Have I Been Pwned API'],sum:'Password strength estimate plus a breach check that only ever sends a five-character hash prefix.',href:'#lab'},
  {id:'shadowfit',n:'ShadowFit',y:'2026',stack:['Flutter','Dart','SQLite'],sum:'Gamified Flutter workout tracker. Team of four; I designed the interface.',gh:'https://github.com/LuQkun/shadowfit'},
  {id:'face-analysis',n:'Face recognition analysis',y:'2026',stack:['Python','pandas','scikit-learn'],sum:'Accuracy analysis of face recognition results: 80% on 10 samples, and why the two misses happened.',gh:'https://github.com/LuQkun/face-biometric-recognition-project'},
  {id:'this-site',n:'This site',y:'2026',stack:['HTML','CSS','JavaScript','GitHub REST API'],sum:'Static portfolio with a security toolbox, a terminal, a command palette, live GitHub data and a strict Content Security Policy.',href:'#top'}
];

const P={
  linkedin:'<path stroke="none" fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  arrow:'<path d="M7 17 17 7M8 7h9v9"/>',
  right:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  lock:'<rect x="4" y="11" width="16" height="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  term:'<path d="m4 17 6-6-6-6M12 19h8"/>',
  tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  down:'<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>',
  xc:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  okc:'<circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
  half:'<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/>',
  warn:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M16 7l3 3M13.5 9.5l2 2"/>',
  hash:'<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  code:'<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
  scan:'<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><path stroke-width="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>',
  gauge:'<path d="M4.6 18.4a9 9 0 1 1 14.8 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.6"/>',
  bug:'<path d="M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z"/><path d="M12 11v8M4 12h4M16 12h4M5 7l3 2M19 7l-3 2M5 18l3-2M19 18l-3-2M10 6 9 4M14 6l1-2"/>'
};
const I=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const OK='<svg class="okc" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" pathLength="1"/><path d="M15 27l7 7 15-16" pathLength="1"/></svg>';
const BAD='<svg class="okc bad" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" pathLength="1"/><path d="M19 19l14 14M33 19 19 33" pathLength="1"/></svg>';

/* ---------- shared micro-interactions ---------- */
const swap=(el,t)=>{if(el.dataset.v===t)return;el.dataset.v=t;
  if(RM){el.innerHTML='';const s=document.createElement('span');s.textContent=t;el.append(s);return}
  el.querySelectorAll('span').forEach(o=>{o.classList.add('out');setTimeout(()=>o.remove(),320)});
  const s=document.createElement('span');s.className='in';s.textContent=t;el.append(s)};
const setNum=(el,s)=>{const p=el.dataset.v??'';if(p===s)return;el.dataset.v=s;el.textContent='';
  const off=s.length-p.length;let k=0,w=null;
  [...s].forEach((ch,i)=>{if(ch===' '){el.append(' ');w=null;return}
    if(!w){w=document.createElement('span');w.className='w';el.append(w)}
    const sp=document.createElement('span');sp.textContent=ch;if(!RM&&p[i-off]!==ch){sp.className='p';sp.style.setProperty('--i',k++)}w.append(sp)})};
const shake=el=>{if(RM)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),500)};
const confetti=(src,o={})=>{if(RM||!src)return;
  const {n=48,v=[140,360],g=300,size=[6,14]}=o, r=src.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
  const C=['#ff4b36','#5b84ff','#ffc21a','#ecebe6'];
  for(let i=0;i<n;i++){
    const p=document.createElement('i'), sz=rand(size[0],size[1]);p.className='cf '+'cst'[i%3];
    Object.assign(p.style,{left:x-sz/2+'px',top:y-sz/2+'px',width:sz+'px',height:sz+'px',background:C[i%4]});
    document.body.append(p);
    const a=rand(0,Math.PI*2), sp=rand(v[0],v[1]), dx=Math.cos(a)*sp, dy=Math.sin(a)*sp-(g?sp*.45:0), rot=rand(-540,540);
    p.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.7}px,${dy*.7}px) rotate(${rot*.5}deg)`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy+g}px) rotate(${rot}deg)`,opacity:0}],{duration:rand(g?1200:600,g?1900:850),easing:'cubic-bezier(.15,.6,.35,1)',fill:'forwards'}).onfinish=()=>p.remove();
  }};
const toast=(msg,ok=true)=>{
  const box=$('#toasts'), t=document.createElement('div');t.className='toast';
  t.innerHTML=`<div><div class="tb">${ok?OK:""}<span></span></div></div>`;t.querySelector('span').textContent=msg;
  box.append(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')));
  const close=()=>{t.classList.remove('on');t.classList.add('off');setTimeout(()=>t.remove(),450)};
  setTimeout(close,2600);if(box.children.length>3)box.firstElementChild.remove()};
const dissolve=inp=>{const v=inp.value;if(!v)return;
  if(!RM){const cs=getComputedStyle(inp), r=inp.getBoundingClientRect(), g=document.createElement('div');g.className='ghost';
    Object.assign(g.style,{left:r.left+'px',top:r.top+'px',height:r.height+'px',paddingLeft:(parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth))+'px',fontFamily:cs.fontFamily,fontSize:cs.fontSize,fontWeight:cs.fontWeight,letterSpacing:cs.letterSpacing,color:cs.color,transform:`translateX(${-inp.scrollLeft}px)`});
    const txt=inp.type==='password'?'•'.repeat(v.length):v;
    [...txt].forEach(ch=>{const s=document.createElement('span');s.textContent=ch;g.append(s)});
    document.body.append(g);
    [...g.children].forEach((s,i)=>s.animate([{transform:'none',opacity:1},{transform:`translate(${rand(-6,26)}px,${rand(-34,-10)}px) rotate(${rand(-120,120)}deg) scale(.15)`,opacity:0}],{duration:rand(520,820),delay:i*16,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}));
    setTimeout(()=>g.remove(),900+txt.length*16);inp.classList.add('dz');setTimeout(()=>inp.classList.remove('dz'),650+txt.length*16)}
  inp.value='';inp.dispatchEvent(new Event('input'))};
$$('.ar').forEach(i=>i.innerHTML=I('right')+I('right'));

/* ---------- links ---------- */
const L=LINKS.filter(l=>l.u);
const isWeb=u=>/^https?:/i.test(u), fileOf=u=>u.split(/[?#]/)[0].split('/').pop();
const attrs=l=>`href="${esc(l.u)}"`+(isWeb(l.u)?` target="_blank" rel="noopener${l.id==='linkedin'||l.id==='github'?' me':''}"`:l.id==='cv'?` download="${esc(fileOf(l.u))}"`:'');
const btn=l=>`<a class="btn" ${attrs(l)}><span class="ic" style="--c:${l.c};--t:${l.t}">${I(l.i)}</span>${l.n}</a>`;
$('#hl').innerHTML=L.map(btn).join('');
/* contact: one main link per card, plus a copy button for links and the address */
const CT={linkedin:['LinkedIn link','LinkedIn link copied'],github:['GitHub link','GitHub link copied'],email:['email address','Email address copied']};
const ctShow=l=>l.id==='email'?ME.email:l.id==='cv'&&!isWeb(l.u)?fileOf(l.u):l.u.replace(/^https?:\/\/(www\.)?/,'');
$('#cg').innerHTML=L.map(l=>`<div class="ct ${l.id}" style="--c:${l.c};--t:${l.t}"><span class="big" aria-hidden="true">${I(l.i)}</span>`+
  `<div><a class="ct-a" ${attrs(l)}><b>${esc(l.n)}</b><small>${esc(l.id==='email'?'Send me an email':l.id==='cv'?(isWeb(l.u)?'View my CV':'Download my CV (PDF)'):l.d||'')}</small>${isWeb(l.u)?'<span class="sr"> (opens in a new tab)</span>':''}</a></div>`+
  `<span class="go" aria-hidden="true">${I(l.id==='cv'&&!isWeb(l.u)?'down':'arrow')}</span>`+
  `<div class="ct-f"><code class="ct-u" title="${esc(ctShow(l))}">${esc(ctShow(l))}</code>`+
  (CT[l.id]?`<button type="button" class="ct-cp cp" data-id="${l.id}" aria-label="Copy my ${CT[l.id][0]}">${I('copy').replace('<svg','<svg class="a"')}${I('check').replace('<svg','<svg class="b"')}</button>`:'')+
  `</div></div>`).join('');
$('#cg').addEventListener('click',async e=>{const b=e.target.closest('.ct-cp'), l=b&&L.find(x=>x.id===b.dataset.id);if(!l)return;
  if(await copyText(l.id==='email'?ME.email:l.u)){b.classList.add('done');toast(CT[l.id][1]);clearTimeout(b.tm);b.tm=setTimeout(()=>b.classList.remove('done'),1800)}
  else toast('Copying is blocked here. The '+CT[l.id][0]+' is shown on the card.',false)});
$('#csub').textContent=(ME.email?'Email or LinkedIn, whichever suits you.':'LinkedIn is the best place to reach me.')+(ME.github?' My code is on GitHub.':'');

/* ---------- ownership ---------- */
/* Anywhere but this site's own address (or a local, LAN, framed, translated or archived copy), say where the
   original is and point search engines at it. Base64, so a find-and-replace of the name or username misses it. */
{const home=atob('bHVxa3VuLmdpdGh1Yi5pbw=='), who=atob('THVxbWFudWwgSGFmaXo='), h=location.hostname;
  const near=/^(localhost|0\.0\.0\.0|\[::1\]|127(\.\d+){3}|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2})$|\.(localhost|local|app\.github\.dev|translate\.goog)$|^web\.archive\.org$/;
  let framed=true;try{framed=window.top!==window.self}catch(e){}
  if(/^https?:$/.test(location.protocol)&&h!==home&&!near.test(h)&&!framed){
    const url='https://'+home+'/', n=document.createElement('p'), a=document.createElement('a');
    a.href=url;a.textContent=home;n.className='orig';n.setAttribute('role','note');
    n.append(`This page is a copy of ${who}’s portfolio. The original is at `,a,'.');
    ($('.skip')||document.body.firstChild).after(n);
    let c=$('link[rel=canonical]');if(!c){c=document.createElement('link');c.rel='canonical';document.head.append(c)}c.href=url;
    const r=document.createElement('meta');r.name='robots';r.content='noindex';document.head.append(r)}
  console.log(`%c${who}%c  ${home}\nDesigned and built by ${who}. All rights reserved: ask before reusing the design or code.\nSecurity tip: never paste code here that someone sent you. It runs with this page's access.`,
    'font:800 15px sans-serif;color:#ff4b36','color:inherit')}

/* ---------- GitHub data: official REST API, cached, rate-limit aware ---------- */
const ago=t=>{const s=(Date.now()-new Date(t))/1e3;if(!(s>=0))return'';for(const [n,u] of [[31536000,'year'],[2592000,'month'],[604800,'week'],[86400,'day'],[3600,'hour'],[60,'minute']])if(s>=n){const k=Math.floor(s/n);return k+' '+u+(k>1?'s':'')+' ago'}return'just now'};
const GH=(()=>{
  const u=encodeURIComponent(ME.github), API='https://api.github.com', K='lh-gh2:';
  const slimU=d=>({login:d.login,name:d.name,html_url:safeUrl(d.html_url),avatar_url:safeUrl(d.avatar_url),public_repos:d.public_repos,followers:d.followers,created_at:d.created_at});
  const slimR=a=>a.map(r=>({name:r.name,description:r.description,html_url:safeUrl(r.html_url),homepage:safeUrl(r.homepage),language:r.language,stars:r.stargazers_count,forks:r.forks_count,pushed_at:r.pushed_at,topics:r.topics||[],fork:r.fork,archived:r.archived}));
  const slimE=a=>a.map(e=>({type:e.type,repo:e.repo&&e.repo.name,at:e.created_at,n:e.payload&&(e.payload.size??(e.payload.commits&&e.payload.commits.length)),ref:e.payload&&e.payload.ref,rt:e.payload&&e.payload.ref_type,act:e.payload&&e.payload.action,merged:!!(e.payload&&e.payload.pull_request&&e.payload.pull_request.merged)}));
  const get=async(path,ttl,slim,raw)=>{let c=null;try{c=JSON.parse(localStorage.getItem(K+path))}catch(e){}
    if(c&&Date.now()-c.t<ttl)return{d:c.d,t:c.t};
    try{const r=await fetch(API+path,{headers:{Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'}});
      if(!r.ok){const e=new Error('http');e.status=r.status;
        if((r.status===403||r.status===429)&&(r.headers.get('x-ratelimit-remaining')==='0'||r.headers.get('retry-after'))){e.message='rate';e.reset=+(r.headers.get('x-ratelimit-reset')||0)*1e3}
        else if(r.status===404)e.message='missing';throw e}
      const d=raw?(await r.text()).slice(0,12000):slim(await r.json());
      try{localStorage.setItem(K+path,JSON.stringify({t:Date.now(),d}))}catch(e){}
      return{d,t:Date.now()}}
    catch(e){if(c)return{d:c.d,t:c.t,stale:true};if(e.message==='http'&&!e.status||e instanceof TypeError)e.message='net';throw e}};
  let P=null;
  const load=(force)=>{if(force)P=null;return P||(P=Promise.all([
      get(`/users/${u}`,18e5,slimU),
      get(`/users/${u}/repos?per_page=100&sort=pushed`,18e5,slimR),
      get(`/users/${u}/events/public?per_page=100`,6e5,slimE).catch(()=>({d:null,t:0}))])
    .then(([a,b,c])=>({user:a.d,repos:b.d.filter(r=>!r.fork).sort((x,y)=>new Date(y.pushed_at)-new Date(x.pushed_at)),events:c.d,t:Math.min(a.t,b.t),stale:!!(a.stale||b.stale)}))
    .catch(e=>{P=null;throw e}))};
  const why=e=>e.message==='rate'?`GitHub’s hourly API limit for this network is used up${e.reset?'; it resets at '+new Date(e.reset).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''}.`:e.message==='missing'?'That GitHub account wasn’t found.':'Couldn’t reach GitHub from here.';
  return{load,why,readme:n=>get(`/repos/${u}/${encodeURIComponent(n)}/readme`,216e5,null,true),langs:n=>get(`/repos/${u}/${encodeURIComponent(n)}/languages`,216e5,d=>d),url:'https://github.com/'+ME.github,on:!!ME.github}})();

/* ---------- hero ---------- */
const avs=$('#avs');
avs.innerHTML=STACK.map(([a,n,c,t])=>`<span class="av" role="listitem" tabindex="0" aria-label="${n}" data-n="${n}" style="--c:${c};--t:${t}">${a}</span>`).join('');
avs.addEventListener('click',()=>avs.classList.toggle('open'));

if(ME.photo){const im=new Image();im.alt='Portrait of Luqmanul Hafiz';im.decoding='async';im.onload=()=>$('.face').append(im);im.src=ME.photo}

const art=$('#art'), pic=$('#pic');
const SH=['circ','quarter','half','tri','sq','ring','stripe','dots','leaf'];
const COL=['var(--red)','var(--blue)','var(--ink)','var(--red)','var(--blue)','var(--yel)'];
const BG=['var(--card)','var(--card)','var(--bg)','var(--card2)','var(--red)','var(--blue)','var(--ink)'];
const START=[['quarter','var(--red)','var(--card)',0],['circ','var(--ink)','var(--blue)',0],['stripe','var(--dim)','var(--bg)',0],['half','var(--blue)','var(--card2)',180],
  ['tri','var(--blue)','var(--card)',0],['leaf','var(--bg)','var(--red)',0],['dots','var(--red)','var(--card)',0],['sq','var(--yel)','var(--card2)',45],
  ['half','var(--red)','var(--bg)',90],['ring','var(--blue)','var(--card)',0],['quarter','var(--ink)','var(--card2)',180],['circ','var(--red)','var(--bg)',0]];
const pick=a=>a[Math.random()*a.length|0];
const setCell=(el,s,c,b,r)=>{el._r=r;el.style.setProperty('--cb',b);const sh=el.firstChild;sh.className='sh s-'+s;sh.style.setProperty('--sc',c);sh.style.setProperty('--r',r);sh.style.setProperty('--dp',rand(6,22).toFixed(1));sh.style.setProperty('--sd',(Math.random()<.5?-1:1)*rand(.4,1.2))};
const cells=START.map(([s,c,b,r])=>{
  const el=document.createElement('div');el.className='cell';el.setAttribute('aria-hidden','true');el.innerHTML='<span class="sh"></span>';
  art.append(el);setCell(el,s,c,b,r);
  el.addEventListener('click',()=>{el._r+=90;el.firstChild.style.setProperty('--r',el._r)});
  return el});
const PICS=[['var(--card2)','var(--ink)'],['var(--red)','#fff'],['var(--ink)','#111']];let pi=0;
const remix=()=>{
  cells.forEach(el=>{const b=pick(BG);let c;do c=pick(COL);while(c===b);setCell(el,pick(SH),c,b,(Math.random()*4|0)*90)});
  pi=(pi+1)%PICS.length;pic.style.setProperty('--pb',PICS[pi][0]);pic.style.setProperty('--pt',PICS[pi][1])};
const MIXL=['Remix again','One more','Keep going'];let mi=0;
$('#mix').innerHTML=I('shuffle')+'<span class="swap" id="mixl" data-v="Remix"><span>Remix</span></span>';
$('#mix').addEventListener('click',()=>{remix();swap($('#mixl'),MIXL[mi++%MIXL.length])});

if(!RM&&FINE){
  const hero=$('.hero'), cl=v=>Math.max(-1.4,Math.min(1.4,v)).toFixed(3);
  hero.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();art.classList.add('live');art.style.setProperty('--mx',cl(((e.clientX-r.left)/r.width-.5)*2));art.style.setProperty('--my',cl(((e.clientY-r.top)/r.height-.5)*2))});
  hero.addEventListener('pointerleave',()=>{art.classList.remove('live');art.style.setProperty('--mx',0);art.style.setProperty('--my',0)});
}
const G='abcdefghijklmnopqrstuvwxyz#%&$@<>/';
const scr=el=>{const f=el.dataset.t||(el.dataset.t=el.textContent);let n=0;clearInterval(el._t);
  el._t=setInterval(()=>{el.textContent=[...f].map((ch,i)=>ch===' '||i<n/2?ch:G[Math.random()*G.length|0]).join('');if(++n>f.length*2+2){clearInterval(el._t);el.textContent=f}},30)};
if(!RM)$('#nm').addEventListener('mouseenter',()=>$$('#nm .ln>span').forEach(scr));

/* ---------- skills ---------- */
const sxt=$('#sxt'), sxg=$('#sxg'), sxd=$('#sxd');
const SKI=SK.flatMap(c=>c.items.map(([n,d,h,t])=>({n,d,h,t,c})));
const CATS=[...SK,{id:'all',n:'All',mk:'m-all',c:'transparent'}];
const GOLBL={'#lab':'Open the password lab','#how':'See the breach-check story','#terminal':'Try the terminal','#case-this-site':'Read the case study','#spot':'Play spot the vulnerability','#tp-cvss':'Open the CVSS calculator'};
let sxS=null;
sxt.innerHTML=CATS.map((c,i)=>`<button type="button" role="tab" id="sxt-${c.id}" aria-controls="sxp" aria-selected="${!i}" tabindex="${i?-1:0}" data-c="${c.id}"><i class="mk ${c.mk}" style="--c:${c.c}" aria-hidden="true"></i><span>${c.n}</span><b aria-label="${c.id==='all'?SKI.length:c.items.length} skills">${c.id==='all'?SKI.length:c.items.length}</b></button>`).join('');
const sxPick=s=>{sxS=s;const k=SKI.indexOf(s);$$('.sx-i').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k));
  sxd.innerHTML=`<i class="mk big ${s.c.mk}" style="--c:${s.c.c};--rot:${(k%4)*45}deg" aria-hidden="true"></i><span class="sx-c"><i class="mk ${s.c.mk}" style="--c:${s.c.c}" aria-hidden="true"></i>${esc(s.c.n)}</span><h3>${esc(s.n)}</h3><p>${esc(s.d)}</p>${s.h?`<p class="on">On this site</p><p>${esc(s.t)}</p><a class="more" href="${s.h}"><span>${GOLBL[s.h]||'See it'}</span><i class="ar">${I('right')+I('right')}</i></a>`:''}`;
  if(!RM){sxd.classList.remove('in');void sxd.offsetWidth;sxd.classList.add('in')}};
const sxCat=(id,focus)=>{const list=id==='all'?SKI:SKI.filter(s=>s.c.id===id);
  $$('#sxt [role=tab]').forEach(t=>{const on=t.dataset.c===id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
  $('#sxp').setAttribute('aria-labelledby','sxt-'+id);
  sxg.innerHTML=list.map((s,i)=>`<li style="--i:${i}"><button type="button" class="sx-i" aria-pressed="false" data-k="${SKI.indexOf(s)}"><i class="mk ${s.c.mk}" style="--c:${s.c.c}" aria-hidden="true"></i>${esc(s.n)}</button></li>`).join('');
  sxPick(list.includes(sxS)?sxS:list[0])};
sxt.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(t)sxCat(t.dataset.c)});
sxt.addEventListener('keydown',e=>{const tabs=[...$$('#sxt [role=tab]')], i=tabs.indexOf(document.activeElement);if(i<0)return;
  const n={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:tabs.length-1}[e.key];if(n===undefined)return;
  e.preventDefault();sxCat(tabs[(n+tabs.length)%tabs.length].dataset.c,true)});
sxg.addEventListener('click',e=>{const b=e.target.closest('.sx-i');if(!b)return;sxPick(SKI[+b.dataset.k]);
  if(innerWidth<700){const r=sxd.getBoundingClientRect();if(r.top>innerHeight-140)sxd.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})}});
sxCat(SK[0].id);
HOOK.skill=(q)=>{const s=SKI.find(s=>s.n.toLowerCase()===q.toLowerCase());if(!s)return;sxCat(s.c.id);sxPick(s);jump($('#skills'))};

/* ---------- projects ---------- */
const cst=$('#cst'), fanb=$('#fanb');
const fan=o=>{cst.classList.toggle('open',o);fanb.setAttribute('aria-expanded',o);swap($('#fanl'),o?'Stack them back':'See the versions')};
fanb.addEventListener('click',()=>fan(!cst.classList.contains('open')));
cst.addEventListener('click',()=>fan(!cst.classList.contains('open')));

/* ---------- case studies ---------- */
const caseSet=(c,o)=>{const b=c.closest('.proj').querySelector('.cbtn'), inn=c.firstElementChild;
  c.classList.toggle('open',o);b.setAttribute('aria-expanded',o);swap(b.querySelector('.swap'),o?'Hide the case study':'Read the case study');
  inn.toggleAttribute('inert',!o)};
$$('.case:not(.open)>.case-in').forEach(x=>{x.inert=true});
const dro=new ResizeObserver(E=>E.forEach(e=>{const s=e.target, o=s.scrollWidth>s.clientWidth+1;s.parentElement.classList.toggle('ov',o);
  if(o){s.tabIndex=0;s.setAttribute('role','group');s.setAttribute('aria-label','Diagram, scrolls sideways')}else['tabindex','role','aria-label'].forEach(a=>s.removeAttribute(a))}));$$('.dia .scroll').forEach(s=>dro.observe(s));
$$('.cbtn').forEach(b=>b.addEventListener('click',()=>{const c=document.getElementById(b.getAttribute('aria-controls'));caseSet(c,!c.classList.contains('open'))}));
HOOK.openCase=(id,go)=>{const a=document.getElementById('case-'+id);if(!a)return;caseSet(a.querySelector('.case'),true);
  if(go)requestAnimationFrame(()=>jump(a))};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#case-"]');if(a)HOOK.openCase(a.getAttribute('href').slice(6))});
const caseHash=()=>{if(location.hash.startsWith('#case-'))HOOK.openCase(location.hash.slice(6),true)};
addEventListener('hashchange',caseHash);caseHash();

/* ---------- image viewer: case-study screenshots and certificates ---------- */
const lb=$('#lb'), lbi=$('#lbi'), lbc=$('#lbc'), lbn=$('#lbn'), lbp=$('#lbp'), lbx=$('#lbx');
let LB=[], lbk=0, lbFrom=null, lbX=null;
const lbShow=k=>{lbk=(k+LB.length)%LB.length;const it=LB[lbk];lbi.src=it.src;lbi.alt=it.alt;lbc.textContent=it.cap;
  const many=LB.length>1;lbp.hidden=lbx.hidden=lbn.hidden=!many;lbn.textContent=many?`${lbk+1} / ${LB.length}`:'';
  if(!RM&&lb.open)lbi.animate([{opacity:.25,transform:'scale(.99)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})};
HOOK.view=(items,k=0,from)=>{if(!items.length)return;LB=items;lbFrom=from||document.activeElement;lbShow(k);lb.showModal()};
lbp.addEventListener('click',()=>lbShow(lbk-1));lbx.addEventListener('click',()=>lbShow(lbk+1));$('#lbq').addEventListener('click',()=>lb.close());$('#lbq').autofocus=true;
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
lb.addEventListener('keydown',e=>{if(LB.length<2)return;
  if(e.key==='ArrowLeft'){e.preventDefault();lbShow(lbk-1)}else if(e.key==='ArrowRight'){e.preventDefault();lbShow(lbk+1)}});
lb.addEventListener('pointerdown',e=>{lbX=e.pointerType==='mouse'?null:e.clientX});
lb.addEventListener('pointerup',e=>{if(lbX==null||LB.length<2)return;const dx=e.clientX-lbX;lbX=null;if(Math.abs(dx)>48)lbShow(lbk+(dx<0?1:-1))});
lb.addEventListener('close',()=>{lbFrom?.isConnected&&lbFrom.focus()});
$$('.shots').forEach(g=>{const bs=[...g.querySelectorAll('.shot')];
  const items=bs.map(b=>{const im=b.querySelector('img');return{src:im.dataset.full||im.getAttribute('src'),alt:im.alt,cap:b.querySelector('span').textContent}});
  bs.forEach((b,i)=>{b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',()=>HOOK.view(items,i,b))})});

/* ---------- case-study charts: details on hover, tap or arrow keys ---------- */
$$('.chart').forEach(f=>{
  const ms=[...f.querySelectorAll('[data-tip]')], tip=document.createElement('div');let cur=null;
  tip.className='ctip';tip.hidden=true;tip.setAttribute('aria-hidden','true');f.append(tip);
  const show=m=>{cur?.classList.remove('on');cur=m;m.classList.add('on');
    const [t,...r]=m.dataset.tip.split('\n'), b=document.createElement('b');b.textContent=t;
    tip.replaceChildren(b,...r.flatMap(x=>[document.createElement('br'),x]));tip.hidden=false;
    const fr=f.getBoundingClientRect(), mr=(m.querySelector('i')||m).getBoundingClientRect(), tw=tip.offsetWidth, th=tip.offsetHeight;
    let x=mr.left-fr.left+mr.width/2-tw/2, y=mr.top-fr.top-th-10;
    if(m.matches('.hb-r'))x=mr.right-fr.left-tw/2;
    x=Math.max(8,Math.min(x,fr.width-tw-8));if(y<8)y=mr.bottom-fr.top+10;
    tip.style.left=x+'px';tip.style.top=y+'px'};
  const hide=()=>{tip.hidden=true;cur?.classList.remove('on');cur=null};
  ms.forEach((m,i)=>{m.tabIndex=i?-1:0;
    m.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(m)});
    m.addEventListener('click',()=>show(m));m.addEventListener('focus',()=>show(m))});
  f.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&document.activeElement?.closest('.chart')!==f)hide()});
  f.addEventListener('focusout',e=>{if(!f.contains(e.relatedTarget))hide()});
  document.addEventListener('pointerdown',e=>{if(!f.contains(e.target))hide()});
  f.addEventListener('keydown',e=>{const i=ms.indexOf(document.activeElement);if(i<0)return;
    if(e.key==='Escape'){if(!tip.hidden){e.stopPropagation();hide()}return}
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key], j=d?(i+d+ms.length)%ms.length:e.key==='Home'?0:e.key==='End'?ms.length-1:-1;
    if(j<0)return;e.preventDefault();ms[i].tabIndex=-1;ms[j].tabIndex=0;ms[j].focus()});
});

/* ---------- GitHub section: live repositories and public activity ---------- */
const ghSec=$('#github'), ghx=$('#ghx'), ghst=$('#ghst');
const hx=(t,a={},...kids)=>{const el=document.createElement(t);
  for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;
    if(k.startsWith('on'))el.addEventListener(k.slice(2),v);else if(k==='class')el.className=v;else el.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(2))if(c!=null&&c!==false&&c!=='')el.append(c instanceof Node?c:String(c));return el};
const svgEl=k=>{const t=document.createElement('template');t.innerHTML=I(k);return t.content.firstChild};
// language colours: the three most-used primary languages get the validated categorical slots, the rest fold into "Other"
const LC=['#5b84ff','#ff4b36','#00a888'], LO='#6b7079';let LMAP={};
const lcol=l=>LMAP[l]||LO;
const setLmap=R=>{const c={};R.forEach(r=>{if(r.language)c[r.language]=(c[r.language]||0)+1});
  LMAP={};const L=Object.keys(c).sort((a,b)=>c[b]-c[a]||a.localeCompare(b));L.slice(0,3).forEach((l,i)=>LMAP[l]=LC[i]);return L};
const DAY=864e5, dk=d=>d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
const fday=d=>d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const REPO_RE=/^[\w.-]+\/[\w.-]+$/, own=n=>!!n&&n.split('/')[0].toLowerCase()===ME.github.toLowerCase();

const heat=ev=>{
  const today=new Date();today.setHours(0,0,0,0);
  const start=new Date(today);start.setDate(start.getDate()-89);
  let cut=start; // the events API covers 90 days; a full page of 100 may stop short of that
  if(ev.length>=100){const o=new Date(ev[ev.length-1].at);o.setHours(0,0,0,0);if(o>cut)cut=o}
  const cnt={};ev.forEach(e=>{const d=new Date(e.at);if(!isNaN(d))cnt[dk(d)]=(cnt[dk(d)]||0)+1});
  const first=new Date(start);first.setDate(first.getDate()-(start.getDay()+6)%7);
  const days=[];for(const d=new Date(start);d<=today;d.setDate(d.getDate()+1)){const x=new Date(d), i=Math.round((x-first)/DAY);days.push({d:x,c:x<cut?0:cnt[dk(x)]||0,col:Math.floor(i/7),row:i%7,out:x<cut})}
  const W=days[days.length-1].col+1, mx=Math.max(0,...days.map(x=>x.c)), lvl=c=>!c?0:mx<=4?c:Math.min(4,Math.ceil(c/mx*4));
  const tot=days.reduce((a,x)=>a+x.c,0), top=days.reduce((a,x)=>x.c>=a.c?x:a,days[0]);
  const g=hx('div',{class:'hm-g',role:'group',tabindex:0,style:'--w:'+W,'aria-label':'Public activity by day. Use the arrow keys to move between days.'});
  const ms=days.filter(x=>x.d.getDate()===1), labs=(ms.length&&ms[0].col<3?[]:[days[0]]).concat(ms);
  labs.forEach(x=>g.append(hx('span',{class:'hm-m',style:`grid-column:${x.col+2}`,'aria-hidden':'true'},x.d.toLocaleDateString('en-GB',{month:'short'}))));
  ['Mon','Wed','Fri'].forEach((n,i)=>g.append(hx('span',{class:'hm-d',style:`grid-row:${i*2+2}`,'aria-hidden':'true'},n)));
  const cells=days.map((x,i)=>hx('span',{class:'hm-c'+(x.out?' x':''),'data-l':lvl(x.c),'data-i':i,style:`grid-column:${x.col+2};grid-row:${x.row+2}`}));
  g.append(...cells);
  const tip=hx('div',{class:'hm-tip',role:'status'}), wrap=hx('div',{class:'hm'},g,tip);
  let act=days.length-1;
  const show=i=>{act=i;const x=days[i], c=cells[i];cells.forEach(e=>e.classList.toggle('on',e===c));
    tip.replaceChildren(x.out?'Not loaded':hx('b',{},x.c+' event'+(x.c===1?'':'s')),' · '+fday(x.d));
    const r=c.getBoundingClientRect(), R=wrap.getBoundingClientRect(), w=tip.offsetWidth;
    tip.style.left=Math.max(w/2,Math.min(R.width-w/2,r.left-R.left+r.width/2))+'px';tip.style.top=(r.top-R.top)+'px';tip.classList.add('on')};
  const hide=()=>{tip.classList.remove('on');cells.forEach(e=>e.classList.remove('on'))};
  g.addEventListener('pointerover',e=>{const c=e.target.closest('.hm-c');if(c)show(+c.dataset.i)});
  g.addEventListener('pointerleave',e=>{if(document.activeElement===g)show(act);else if(e.pointerType!=='touch')hide()});
  document.addEventListener('pointerdown',e=>{if(!g.contains(e.target)&&document.activeElement!==g)hide()});
  g.addEventListener('focus',()=>show(act));g.addEventListener('blur',hide);
  g.addEventListener('keydown',e=>{const m={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];
    if(m==null&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();
    show(e.key==='Home'?0:e.key==='End'?days.length-1:Math.max(0,Math.min(days.length-1,act+m)))});
  const since=ev.length>=100?'since '+fday(cut):'in the last 90 days';
  const sum=tot?`${tot} public event${tot===1?'':'s'} ${since}.`+(top.c>1?` Busiest day: ${fday(top.d)}, with ${top.c}.`:''):`No public events ${since}.`;
  const key=hx('div',{class:'hm-k','aria-hidden':'true'},hx('span',{},'Less'),[0,1,2,3,4].map(l=>hx('i',{style:l?`background:var(--h${l})`:null})),hx('span',{},'More'));
  return{sum,el:[wrap,key]}};

const evLine=e=>{const a=e.act, name=e.repo||'', short=own(name)?name.split('/')[1]:name;
  const v={PushEvent:e.n?`Pushed ${e.n} commit${e.n>1?'s':''} to`:'Pushed to',
    CreateEvent:e.rt==='repository'?'Created':e.rt==='branch'?'Created a branch in':e.rt==='tag'?'Created a tag in':'Created in',
    DeleteEvent:e.rt==='branch'?'Deleted a branch in':e.rt==='tag'?'Deleted a tag in':'Deleted in',
    WatchEvent:'Starred',ForkEvent:'Forked',PublicEvent:'Open-sourced',ReleaseEvent:'Published a release in',
    PullRequestEvent:a==='opened'?'Opened a pull request in':a==='closed'?(e.merged?'Merged a pull request in':'Closed a pull request in'):'Updated a pull request in',
    PullRequestReviewEvent:'Reviewed a pull request in',PullRequestReviewCommentEvent:'Commented on a pull request in',
    IssuesEvent:a==='opened'?'Opened an issue in':a==='closed'?'Closed an issue in':'Updated an issue in',
    IssueCommentEvent:'Commented on an issue in',CommitCommentEvent:'Commented on a commit in',GollumEvent:'Edited the wiki in',MemberEvent:'Joined as a collaborator on'}[e.type]||'Activity in';
  return[v+' ',REPO_RE.test(name)?hx('a',{href:'https://github.com/'+name,target:'_blank',rel:'noopener'},short):short,e.k>1&&!e.n?` · ${e.k} ${e.type==='PushEvent'?'pushes':'times'}`:'']};
const merged=ev=>{const out=[];for(const e of ev){const p=out[out.length-1];
  if(p&&p.type===e.type&&p.repo===e.repo&&e.type!=='CreateEvent'&&dk(new Date(p.at))===dk(new Date(e.at))){p.k++;p.n=p.n!=null&&e.n!=null?p.n+e.n:null}
  else out.push({...e,k:1,n:e.n??null})}return out};

const profCard=g=>{const u=g.user, langs=new Set(g.repos.map(r=>r.language).filter(Boolean)), L=setLmap(g.repos), av=hx('div',{class:'gh-av'});
  if(u.avatar_url){const im=hx('img',{alt:'',width:64,height:64,decoding:'async',referrerpolicy:'no-referrer',src:u.avatar_url});im.addEventListener('error',()=>im.replaceWith(svgEl('github')));av.append(im)}else av.append(svgEl('github'));
  const st=(l,v)=>hx('div',{},hx('span',{},l),hx('b',{},v));
  return hx('div',{class:'gh-card gh-prof'},
    hx('div',{class:'gh-id'},av,hx('div',{},hx('h3',{},u.name||'@'+u.login),hx('p',{},[u.name?'@'+u.login:'',u.created_at?'On GitHub since '+new Date(u.created_at).getFullYear():''].filter(Boolean).join(' · ')))),
    hx('div',{class:'gh-st'},st('Repositories',String(g.repos.length)),st('Languages',String(langs.size))),
    g.repos.length?hx('dl',{class:'gh-dl'},hx('dt',{},'Last push'),hx('dd',{},hx('b',{},ago(g.repos[0].pushed_at)),' · '+g.repos[0].name),
      L.length?[hx('dt',{},'Top languages'),hx('dd',{},hx('ul',{class:'lgl'},L.slice(0,3).map(l=>hx('li',{},hx('i',{style:'--c:'+lcol(l),'aria-hidden':'true'}),l)),L.length>3?hx('li',{},`+${L.length-3} more`):null))]:null):null)};
const actCard=g=>{if(!g.events)return hx('div',{class:'gh-card gh-act'},hx('h3',{},'Public activity'),hx('p',{class:'gh-sum'},'Activity couldn’t be loaded just now. Repositories below are up to date.'));
  const H=heat(g.events), m=merged(g.events).slice(0,6);
  return hx('div',{class:'gh-card gh-act'},hx('h3',{},'Public activity'),hx('p',{class:'gh-sum'},H.sum),H.el,
    m.length?hx('ul',{class:'gh-feed','aria-label':'Recent public activity'},m.map(e=>hx('li',{},hx('span',{},evLine(e)),hx('time',{datetime:e.at},ago(e.at))))):null)};

const ENT={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",nbsp:' '};
const mdText=s=>{if(!s)return'';
  s=String(s).replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/```[\s\S]*?(```|$)/g,' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<[^>]*>/g,' ')
    .replace(/^\s{0,3}#{1,6}[^\n]*\n?/,'').replace(/^\s{0,3}#{1,6}\s*/gm,'').replace(/^\s{0,3}>\s?/gm,'').replace(/^\s*[-*+]\s+/gm,'· ')
    .replace(/[*`~|]/g,'').replace(/&(amp|lt|gt|quot|#39|nbsp);/g,(m,k)=>ENT[k]).replace(/\s+/g,' ').trim();
  return s.length>380?s.slice(0,s.lastIndexOf(' ',370))+'…':s};
const langBar=o=>{const E=Object.entries(o||{}).filter(([,v])=>+v>0).sort((a,b)=>b[1]-a[1]), tot=E.reduce((a,[,v])=>a+ +v,0);if(!tot)return null;
  const P2=E.filter(([l])=>LMAP[l]).map(([l,v])=>({n:l,v:+v,c:LMAP[l]})), rest=E.filter(([l])=>!LMAP[l]);
  if(rest.length)P2.push({n:rest.length>1?'Other':rest[0][0],v:rest.reduce((a,[,v])=>a+ +v,0),c:LO,o:rest.length>1?rest.map(([l])=>l).join(', '):''});
  const pct=v=>{const p=v/tot*100;return p<1?'<1%':Math.round(p)+'%'};
  return hx('div',{},hx('div',{class:'lb8','aria-hidden':'true'},P2.map(p=>hx('i',{style:`flex:${p.v} 1 0;--c:${p.c}`}))),
    hx('ul',{class:'lgl'},P2.map(p=>hx('li',{},hx('i',{style:'--c:'+p.c,'aria-hidden':'true'}),hx('b',{},p.n),' '+pct(p.v)+(p.o?` (${p.o})`:'')))))};
const repoMore=async(r,x)=>{x.replaceChildren(hx('div',{class:'gh-sk','aria-hidden':'true'},hx('span',{class:'skel'}),hx('span',{class:'skel s2'})));
  const [L,R]=await Promise.allSettled([GH.langs(r.name),GH.readme(r.name)]);const kids=[];let err=null;
  if(L.status==='fulfilled'){const b=langBar(L.value.d);if(b)kids.push(hx('div',{},hx('h5',{},'Languages'),b))}else err=L.reason;
  if(R.status==='fulfilled'){const t=mdText(R.value.d);if(t)kids.push(hx('div',{},hx('h5',{},'From the README'),hx('p',{class:'rp-rd'},t)))}
  else if(R.reason&&R.reason.message!=='missing')err=err||R.reason;
  if(err){kids.push(hx('p',{class:'rp-rd'},GH.why(err)));delete x.dataset.ok}
  else if(!kids.length)kids.push(hx('p',{class:'rp-rd'},'No README or language breakdown on GitHub yet.'));
  const lk=[r.html_url&&hx('a',{class:'gbtn',href:r.html_url,target:'_blank',rel:'noopener'},'View the code',svgEl('arrow')),r.homepage&&hx('a',{class:'gbtn',href:r.homepage,target:'_blank',rel:'noopener'},'Live site',svgEl('arrow'))].filter(Boolean);
  if(lk.length)kids.push(hx('div',{class:'rp-k'},lk));
  x.replaceChildren(...kids)};
let rpN=0;
const repoCard=r=>{const id='rpx'+(++rpN), x=hx('div',{class:'rp-x',id,hidden:true}), lbl=hx('span',{},'Details');
  const b=hx('button',{class:'rp-b',type:'button','aria-expanded':'false','aria-controls':id,onclick:()=>{const o=b.getAttribute('aria-expanded')!=='true';
    b.setAttribute('aria-expanded',String(o));x.hidden=!o;lbl.textContent=o?'Hide details':'Details';if(o&&!x.dataset.ok){x.dataset.ok='1';repoMore(r,x)}}},lbl,svgEl('chev'));
  return hx('li',{class:'rp'},
    hx('h4',{},r.html_url?hx('a',{href:r.html_url,target:'_blank',rel:'noopener'},r.name):r.name,r.archived?hx('small',{},'Archived'):null),
    r.description?hx('p',{class:'rp-d'},r.description):null,
    r.topics&&r.topics.length?hx('ul',{class:'rp-tp','aria-label':'Topics'},r.topics.slice(0,6).map(t=>hx('li',{},t))):null,
    hx('div',{class:'rp-m'},
      r.language?hx('span',{class:'lg',style:'--c:'+lcol(r.language)},hx('i',{'aria-hidden':'true'}),r.language):null,
      r.stars?hx('span',{},hx('span',{'aria-hidden':'true'},'★ '),String(r.stars),hx('span',{class:'sr'},r.stars===1?' star':' stars')):null,
      r.forks?hx('span',{},String(r.forks)+(r.forks===1?' fork':' forks')):null,
      hx('span',{},'Updated ',hx('time',{datetime:r.pushed_at},ago(r.pushed_at)))),
    b,x)};
let ghF='';
const repoBlock=g=>{const R=g.repos;
  if(!R.length)return hx('div',{},hx('div',{class:'gh-rh'},hx('h3',{},'Repositories')),hx('p',{class:'sub'},'No public repositories yet.'));
  const langs=setLmap(R);if(ghF&&!langs.includes(ghF))ghF='';
  const n=hx('span',{}), ul=hx('ul',{class:'gh-list'}), more=hx('button',{class:'gbtn gh-more',type:'button'});
  const card=(r,i)=>{const li=repoCard(r);if(!RM){li.classList.add('in');li.style.setProperty('--i',i)}return li};
  const list=()=>R.filter(r=>!ghF||r.language===ghF);
  const draw=()=>{const L=list();ul.replaceChildren(...L.slice(0,6).map(card));n.textContent=String(L.length);more.hidden=L.length<=6;more.textContent=`Show all ${L.length} repositories`};
  more.addEventListener('click',()=>{const add=list().slice(6).map(card);ul.append(...add);more.hidden=true;add[0]?.querySelector('a,button')?.focus()});
  const fb=langs.length>1?hx('div',{class:'gh-f',role:'group','aria-label':'Filter repositories by language'},['',...langs].map(l=>hx('button',{type:'button','aria-pressed':String(l===ghF),
    onclick:e=>{ghF=l;fb.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)));draw()}},l||'All'))):null;
  draw();
  return hx('div',{},hx('div',{class:'gh-rh'},hx('h3',{},'Repositories',n),fb),ul,more)};

const ghSkel=()=>hx('div',{class:'gh-top','aria-hidden':'true'},[0,1].map(()=>hx('div',{class:'gh-card gh-sk'},hx('span',{class:'skel'}),hx('span',{class:'skel s2'}),hx('span',{class:'skel'}))));
const ghOff=e=>hx('div',{class:'gh-card gh-off'},hx('div',{class:'gh-av'},svgEl('github')),
  hx('div',{},hx('h3',{},'@'+ME.github),hx('p',{},GH.why(e)+(e.message==='missing'?'':' You can still open my profile on GitHub.'))),
  hx('div',{class:'gh-btns'},e.message==='missing'?null:hx('button',{class:'gbtn',type:'button',onclick:()=>ghLoad(true)},'Try again'),hx('a',{class:'gbtn',href:GH.url,target:'_blank',rel:'noopener'},'Open GitHub',svgEl('arrow'))));
const ghRender=g=>{setLmap(g.repos);ghx.dataset.ok='1';
  ghx.replaceChildren(
    g.stale?hx('div',{class:'gh-note'},hx('span',{},`GitHub couldn’t be reached, so this is a saved copy from ${ago(g.t)}.`),hx('button',{class:'gbtn',type:'button',onclick:()=>ghLoad(true)},'Try again')):'',
    hx('div',{class:'gh-top'},profCard(g),actCard(g)),repoBlock(g))};
let ghBusy=false;
const ghLoad=async force=>{if(ghBusy)return;ghBusy=true;const had=!!ghx.dataset.ok, foc=ghx.contains(document.activeElement);
  ghx.setAttribute('aria-busy','true');if(had)ghx.classList.add('dim');else ghx.replaceChildren(ghSkel());
  try{const g=await GH.load(force);ghRender(g);const k=g.repos.length;ghst.textContent=`GitHub: ${k} public repositor${k===1?'y':'ies'} loaded${g.stale?' from a saved copy':''}.`}
  catch(e){if(had)toast(GH.why(e),false);else ghx.replaceChildren(ghOff(e));ghst.textContent=GH.why(e)}
  finally{ghBusy=false;ghx.removeAttribute('aria-busy');ghx.classList.remove('dim');if(foc&&!ghx.contains(document.activeElement)){const t=ghx.querySelector('.gh-off .gbtn')||ghx.querySelector('h3');if(t){if(t.tagName==='H3')t.tabIndex=-1;t.focus({preventScroll:true})}}}};
if(GH.on){$('#ghme').href=GH.url;
  const gio=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){gio.disconnect();ghLoad()}},{rootMargin:'600px 0px'});gio.observe(ghSec)}
else{ghSec.hidden=true;const a=$('.navl a[href="#github"]');if(a)a.hidden=true}

/* ---------- education timeline + certificates: both stay hidden until EDU / CERTS have entries ---------- */
const eduSec=$('#education');
const fmtYM=s=>{const m=/^(\d{4})(?:-(\d{1,2}))?/.exec(String(s||''));if(!m)return String(s||'');return m[2]?new Date(+m[1],+m[2]-1,1).toLocaleDateString('en-GB',{month:'short',year:'numeric'}):m[1]};
const imgOk=u=>typeof u==='string'&&(/^https:\/\//i.test(u)||/^[\w./-]+\.(jpe?g|png|webp|avif|gif)$/i.test(u))&&!u.includes('..')?u:'';
if(EDU.length||CERTS.length){
  eduSec.hidden=false;$('.navl a[href="#education"]').hidden=false;
  $('#eduh').textContent=EDU.length?'Education':'Certifications';
  $('#edus').textContent=EDU.length&&CERTS.length?'What I’ve studied, and the certifications I’ve earned.':EDU.length?'What I’ve studied.':'Certifications I’ve earned.';
  const tl=$('#tl');
  if(EDU.length)tl.append(...EDU.map(e=>hx('li',{class:'tl-i'+(RM?' on':'')},
    hx('p',{class:'tl-d'},hx('time',{},fmtYM(e.from)),' – ',e.to?hx('time',{},fmtYM(e.to)):'Present'),
    hx('h3',{},e.title||''),e.org?hx('p',{class:'tl-o'},e.org):null,
    e.notes&&e.notes.length?hx('ul',{class:'dec'},e.notes.map(n=>hx('li',{},n))):null)));
  else tl.remove();
  const box=$('#certs');
  if(CERTS.length){const items=[];
    const cards=CERTS.map(c=>{const src=imgOk(c.img), meta=[c.issuer,fmtYM(c.date)].filter(Boolean).join(' · '), url=safeUrl(c.url);let media;
      if(src){const k=items.length;items.push({src,alt:'Certificate: '+(c.name||'')+(c.issuer?', issued by '+c.issuer:''),cap:[c.name,meta].filter(Boolean).join(' · ')});
        media=hx('button',{class:'cert-im',type:'button','aria-haspopup':'dialog','aria-label':'View certificate: '+(c.name||'')},hx('img',{src,alt:'',loading:'lazy',decoding:'async'}));
        media.addEventListener('click',()=>HOOK.view(items,k,media))}
      else media=hx('div',{class:'cert-ph','aria-hidden':'true'},(c.issuer||c.name||'').split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,3).toUpperCase());
      return hx('li',{class:'cert'},media,hx('div',{class:'cert-b'},hx('h4',{},c.name||''),meta?hx('p',{},meta):null,
        url?hx('div',{class:'cert-v'},hx('a',{class:'gbtn',href:url,target:'_blank',rel:'noopener'},'Verify',hx('span',{class:'sr'},' '+(c.name||'')),svgEl('arrow'))):null))});
    box.append(EDU.length?hx('div',{class:'gh-rh'},hx('h3',{},'Certifications',hx('span',{},String(CERTS.length)))):'',hx('ul',{class:'cgal'},cards))}
  else box.remove();
}

/* ---------- password lab ---------- */
const pwI=$('#pw'), field=$('#field'), tool=$('#tool'), res=$('#res'), chk=$('#chk'), chkL=$('#chkl'), fill=$('#fill');
const COMMON=new Set('password 123456 123456789 12345678 12345 1234567 1234567890 qwerty qwerty123 qwertyuiop abc123 password1 password123 passw0rd p@ssw0rd 111111 000000 123123 654321 666666 121212 7777777 888888 987654321 1q2w3e4r 1qaz2wsx zaq12wsx asdfghjkl iloveyou admin admin123 root toor letmein welcome monkey dragon sunshine princess football baseball master shadow superman batman trustno1 starwars whatever hello freedom login secret changeme guest default test test123 michael charlie jordan liverpool chelsea arsenal malaysia sayang cinta bismillah'.split(' '));
const deleet=s=>s.replace(/[@4]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[$5]/g,'s').replace(/7/g,'t');
const common=pw=>{const l=pw.toLowerCase();if(COMMON.has(l))return true;const b=l.replace(/[\d\W_]+$/,'');return b.length>=4&&(COMMON.has(b)||COMMON.has(deleet(b)))};
const fmtTime=s=>{if(s<1)return'less than a second';let n=s;for(const [w,k] of [['second',60],['minute',60],['hour',24],['day',30],['month',12],['year',100]]){if(n<k){n=Math.round(n);return n+' '+w+(n===1?'':'s')}n/=k}return'centuries'};
let Z=null, zl=false;
const SC=s=>s<60?0:s<86400?1:s<31536000?2:s<3153600000?3:4;
const est=pw=>{if(!pw)return null;let lg,warn='';
  if(Z){const r=Z(pw,['luqmanul','hafiz','ahmad','fairul','luqman','bcss']);lg=r.guesses_log10;warn=r.feedback.warning||''}
  else{let pool=0;if(/[a-z]/.test(pw))pool+=26;if(/[A-Z]/.test(pw))pool+=26;if(/\d/.test(pw))pool+=10;if(/[^a-zA-Z\d]/.test(pw))pool+=33;
    let eff=0;for(let i=0;i<pw.length;i++){const c=pw.charCodeAt(i),p=pw.charCodeAt(i-1),q=pw.charCodeAt(i-2);eff+=(i>0&&c===p)||(i>1&&c-p===p-q&&Math.abs(c-p)===1)?.25:1}
    const com=common(pw);let bits=eff*Math.log2(pool||1);if(com)bits=Math.min(bits,10);
    lg=bits*Math.log10(2);warn=com?'This is on lists of common passwords.':''}
  const s=10**lg/1e10;
  return{bits:Math.round(lg*3.3219),score:SC(s),time:fmtTime(s),warn}};
const RULES=[['At least 12 characters',pw=>pw.length>=12],['Upper and lower case',pw=>/[a-z]/.test(pw)&&/[A-Z]/.test(pw)],['A number',pw=>/\d/.test(pw)],['A symbol or space',pw=>/[^a-zA-Z\d]/.test(pw)],['Not on common-password lists',(pw,e)=>!common(pw)&&!/common/i.test(e.warn)]];
$('#rules').innerHTML=RULES.map(([t])=>`<li><span class="cb"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" pathLength="1"/></svg></span>${t}</li>`).join('');
const LBL=['Very weak','Weak','Fair','Strong','Very strong'], MC=['var(--red)','var(--red)','var(--yel)','var(--blue)','var(--ink)'];
const upd=()=>{const pw=pwI.value, e=est(pw);
  field.classList.toggle('has',!!pw);
  fill.style.setProperty('--p',e?(e.score+1)/5:0);fill.style.setProperty('--mc',e?MC[e.score]:'var(--red)');fill.classList.toggle('glow',!!e&&e.score>=3);
  swap($('#sl'),e?LBL[e.score]:'—');setNum($('#bits'),e?String(e.bits):'0');setNum($('#ct'),e?e.time:'—');
  $('#warn').textContent=e?e.warn:'';
  $('#src').textContent=`Rough estimate at 10 billion guesses a second${Z?', using zxcvbn.':'.'}`;
  $$('#rules li').forEach((li,i)=>{const on=!!e&&RULES[i][1](pw,e);li.classList.toggle('on',on);li.setAttribute('aria-label',RULES[i][0]+(on?': yes':': not yet'))})};
const loadZ=()=>{if(zl)return;zl=true;const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/zxcvbn@4.4.2/dist/zxcvbn.js';s.integrity='sha384-LXuP8lknSGBOLVn4fwVOl+rWR+zOEtZx6CF9ZLaN6gKBgLByU4D79VWWjV4/gefq';s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';s.onload=()=>{Z=window.zxcvbn||null;upd()};s.onerror=()=>s.remove();document.head.append(s)};
['focusin','pointerenter'].forEach(ev=>tool.addEventListener(ev,loadZ,{once:true}));
let tok=0;
const idle=()=>{res.className='res';res.innerHTML='<span class="idle">Not checked yet.</span>';chk.disabled=false;swap(chkL,'Check breaches')};
pwI.addEventListener('input',()=>{tok++;field.classList.remove('err');idle();upd()});
$('#eye').addEventListener('click',e=>{const b=e.currentTarget, show=pwI.type==='password';pwI.type=show?'text':'password';b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?'Hide password':'Show password')});
$('#clr').addEventListener('click',()=>{dissolve(pwI);pwI.focus()});
const hibp=async pw=>{if(!crypto.subtle)throw 0;
  const b=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(pw));
  const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const r=await fetch('https://api.pwnedpasswords.com/range/'+h.slice(0,5));if(!r.ok)throw 0;
  const ln=(await r.text()).split('\n').find(l=>l.startsWith(h.slice(5)+':'));
  return ln?parseInt(ln.split(':')[1],10):0};
chk.addEventListener('click',async()=>{const pw=pwI.value;
  if(!pw){field.classList.add('err');shake(field);pwI.focus();return}
  const my=++tok;chk.disabled=true;swap(chkL,'Checking');
  res.className='res load';res.innerHTML='<span class="shim">Checking the breach database</span><i class="skel"></i><i class="skel s2"></i>';
  let n=null;await Promise.all([hibp(pw).then(v=>{n=v},()=>{}),wait(RM?0:1000)]);
  if(my!==tok)return;
  chk.disabled=false;swap(chkL,'Check again');
  const live=n!==null, bad=live?n>0:common(pw), note=live?'':'<span class="d">Couldn\'t reach the live breach database from here, so this used the built-in list.</span>';
  if(bad){res.className='res bad';res.innerHTML=BAD+`<div><b>${live?'Found in breaches':'On the common-password list'}</b>${live?'<span class="d">Seen <span class="num" id="bc"></span> times. Never use it.</span>':note}</div>`;
    if(live)setNum($('#bc'),n.toLocaleString('en-US'));field.classList.add('err');shake(tool)}
  else{res.className='res ok';res.innerHTML=OK+`<div><b>${live?'Not found in known breaches':'Not on the common-password list'}</b>${live?'<span class="d">Checked against Have I Been Pwned.</span>':note}</div>`;
    if(est(pw).score>=3)setTimeout(()=>confetti(res.querySelector('svg')),500)}});
const dd=$('#dd'), ddb=$('#ddb');
const ddSet=o=>{if(o===dd.classList.contains('open'))return;
  if(o){dd.style.setProperty('--bw',ddb.offsetWidth+'px');dd.style.setProperty('--bh',ddb.offsetHeight+'px')}
  dd.classList.toggle('open',o);ddb.setAttribute('aria-expanded',o);if(o)setTimeout(()=>dd.querySelector('.dd-i').focus(),80)};
ddb.addEventListener('click',()=>ddSet(true));
$('#ddh').addEventListener('click',()=>{ddSet(false);ddb.focus()});
dd.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ddSet(false);ddb.focus()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const it=[...dd.querySelectorAll('.dd-i')], i=it.indexOf(document.activeElement);e.preventDefault();it[(i+(e.key==='ArrowDown'?1:-1)+it.length)%it.length].focus()}});
document.addEventListener('click',e=>{if(!dd.contains(e.target))ddSet(false)});
const rnd=n=>{const cs='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+?';return [...crypto.getRandomValues(new Uint32Array(n))].map(x=>cs[x%cs.length]).join('')};
dd.querySelectorAll('.dd-i').forEach(b=>b.addEventListener('click',()=>{
  const ex=b.dataset.ex;pwI.value=ex==='random'?rnd(20):ex;pwI.type='text';
  $('#eye').setAttribute('aria-pressed','true');$('#eye').setAttribute('aria-label','Hide password');
  ddSet(false);loadZ();pwI.dispatchEvent(new Event('input'));ddb.focus({preventScroll:true})}));
upd();

/* ---------- security toolbox + spot the vulnerability (logic in tools.js) ---------- */
const LT=window.LHT||null;
const FMTN={b64:'Base64',b64url:'Base64URL',url:'URL encoding',hex:'hex',html:'HTML entities',bin:'binary',rot13:'ROT13'};
const DETN={jwt:'a JWT',hash:'a hash',cvss:'a CVSS vector',b64:'Base64',url:'URL-encoded text',html:'HTML entities',hex:'hex',bin:'binary'};
if(!LT){['#tools','#spot'].forEach(s=>{const el=$(s);if(el)el.hidden=true});$$('a[href="#tools"],a[href^="#tp-"]').forEach(a=>a.hidden=true)}
else{
const msg=(el,t,c)=>{el.className='tmsg'+(c?' '+c:'');el.replaceChildren(...[].concat(t))};
const inval=(el,on)=>{el.classList.toggle('err',on);if(on)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')};
const radio=n=>{const r=document.querySelector(`input[name="${n}"]:checked`);return r?r.value:''};
const setRadio=(n,v)=>{const r=document.querySelector(`input[name="${n}"][value="${v}"]`);if(r)r.checked=true};
const anim=(el,c='in')=>{if(RM)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const flash=b=>{clearTimeout(b._t);if(b._h==null)b._h=b.innerHTML;const s=b.querySelector('svg'), t=b.querySelector('span');
  if(s)s.replaceWith(svgEl('check'));if(t)t.textContent='Copied';b.classList.add('ok');
  b._t=setTimeout(()=>{b.innerHTML=b._h;b._h=null;b.classList.remove('ok')},1600)};
const cp=async(b,t,ok)=>{if(!t){toast('Nothing to copy yet.',false);return}
  if(await copyText(t)){if(b)flash(b);toast(ok)}else toast('Copying is blocked here. Select the text and copy it by hand.',false)};
const ext=(t,h)=>hx('a',{href:h,target:'_blank',rel:'noopener'},t,hx('span',{class:'sr'},' (opens in a new tab)'));
const tbx=$('#tbx');

/* tabs */
const TABS=[...$$('#tbt [role=tab]')], tk=t=>t.id.slice(3), TINIT={};
const tbSel=(k,focus)=>{TABS.forEach(t=>{const on=tk(t)===k, p=$('#tp-'+tk(t));
    t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;
    if(p.hidden===on){p.hidden=!on;if(on)anim(p)}
    if(on&&focus)t.focus()});
  const f=TINIT[k];if(f){delete TINIT[k];f()}};
$('#tbt').addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(t)tbSel(tk(t))});
$('#tbt').addEventListener('keydown',e=>{const i=TABS.indexOf(document.activeElement);if(i<0)return;
  const n={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:TABS.length-1}[e.key];if(n===undefined)return;
  e.preventDefault();tbSel(tk(TABS[(n+TABS.length)%TABS.length]),true)});
const openTool=(k,sel)=>{tbSel(k);jump(tbx);const el=sel&&$(sel);if(el)el.focus({preventScroll:true})};
/* links such as #tp-gen open a tab instead of jumping to a hidden panel */
const tpLink=id=>{const k=id.slice(3);if(!TABS.some(t=>tk(t)===k))return false;openTool(k,'#tt-'+k);return true};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#tp-"]');if(a&&tpLink(a.getAttribute('href').slice(1)))e.preventDefault()});
const tpHash=()=>{if(location.hash.startsWith('#tp-'))tpLink(location.hash.slice(1))};
addEventListener('hashchange',tpHash);tpHash();

/* encode / decode */
const encIn=$('#encin'), encOut=$('#encout'), encMsg=$('#encmsg'), encSw=$('#encsw');
const GO={jwt:'Open it in the JWT decoder',hash:'Identify it',cvss:'Score it'}, TABOF={jwt:'jwt',hash:'id',cvss:'cvss'};
const goBtn=(t,v,l)=>hx('button',{type:'button',class:'lnkb',onclick:()=>{route(t,v);(TABOF[t]?$('#tt-'+TABOF[t]):encIn).focus({preventScroll:true})}},l);
const nch=s=>[...s].length, pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const encRun=()=>{const f=radio('encf'), d=radio('encd'), v=encIn.value;let bin=false;
  encSw.classList.toggle('flip',d==='dec');
  if(!v){encOut.value='';inval(encIn,false);msg(encMsg,'')}
  else try{const r=LT.convert(f,d,v);encOut.value=r.text;bin=!!r.binary;inval(encIn,false);
      msg(encMsg,r.binary?`Not text: ${pl(r.bytes,'byte')} of binary data, shown as hex.`:`${pl(nch(v),'character')} in, ${nch(r.text)} out.`);
      const t=d==='enc'&&LT.detect(v);
      if(t)encMsg.append(` Looks like ${DETN[t]} already. `,goBtn(t,v,GO[t]||'Decode it'))}
    catch(e){encOut.value='';inval(encIn,true);msg(encMsg,e.message,'bad');
      const t=LT.detect(v);if(t&&t!==f)encMsg.append(' ',goBtn(t,v,GO[t]||`Decode it as ${FMTN[t]}`))}
  encSw.disabled=bin||!encOut.value};
encIn.setAttribute('aria-describedby','encmsg');
encIn.addEventListener('input',encRun);
$('#encf').addEventListener('change',encRun);$('#encd').addEventListener('change',encRun);
encSw.addEventListener('click',()=>{if(encSw.disabled)return;encIn.value=encOut.value;setRadio('encd',radio('encd')==='enc'?'dec':'enc');encRun();encIn.focus()});
$('#enccp').addEventListener('click',e=>cp(e.currentTarget,encOut.value,'Output copied'));
encRun();

/* JWT */
const jwIn=$('#jwin'), jwOut=$('#jwout'), jwMsg=$('#jwmsg'), jwV=$('#jwv'), jwSec=$('#jwsec'), jwVm=$('#jwvm'), JWDEF=jwMsg.textContent;
const JWX={demo:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDI0IiwibmFtZSI6IkRlbW8gU3R1ZGVudCIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzY1NTg0MDAwLCJleHAiOjE3NjU1ODc2MDB9.viMcA2XuZpKSplKT9QNQkyIklnFGPwbhT8HsobqIrMA',
  none:'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMDI0Iiwicm9sZSI6ImFkbWluIn0.'};
const NI={bad:['xc','Problem: '],warn:['warn','Warning: '],ok:['okc','Good: '],info:['info','Note: ']};
const jsonEl=(v,times)=>{const pre=hx('pre',{}), put=(t,c)=>pre.append(c?hx('span',{class:c},t):t), tm={};(times||[]).forEach(x=>tm[x.k]=x);
  const walk=(v,d,top)=>{if(v===null||typeof v!=='object'){put(typeof v==='string'?JSON.stringify(v):String(v),typeof v==='string'?'':'jn');return}
    const arr=Array.isArray(v), ks=Object.keys(v);if(!ks.length){put(arr?'[]':'{}');return}
    put(arr?'[':'{');
    ks.forEach((k,i)=>{put('\n'+'  '.repeat(d+1));if(!arr){put(JSON.stringify(k),'jk');put(': ')}walk(v[k],d+1,false);if(i<ks.length-1)put(',');
      if(top&&!arr&&tm[k]&&tm[k].v===v[k])put(`  // ${tm[k].utc}, ${tm[k].rel}`,'jc')});
    put('\n'+'  '.repeat(d)+(arr?']':'}'))};
  walk(v,0,true);return pre};
const jwCard=(n,c,body)=>hx('div',{class:'jw-c',style:'--c:'+c},hx('h3',{},n),body);
const jwRun=()=>{const v=jwIn.value.trim();msg(jwVm,'');
  if(!v){jwOut.replaceChildren();jwV.hidden=true;inval(jwIn,false);msg(jwMsg,JWDEF);return}
  let r;try{r=LT.jwt(v)}catch(e){jwOut.replaceChildren();jwV.hidden=true;inval(jwIn,true);msg(jwMsg,e.message,'bad');return}
  inval(jwIn,false);msg(jwMsg,JWDEF);
  const [h,p,s]=r.parts;
  jwOut.replaceChildren(
    hx('p',{class:'jw-tok'},hx('span',{class:'h'},h),hx('i',{},'.'),hx('span',{class:'p'},p),hx('i',{},'.'),hx('span',{class:'s'},s)),
    hx('div',{class:'jw-g'},jwCard('Header','var(--red)',jsonEl(r.header)),jwCard('Payload','#8aa6ff',r.payload!==undefined?jsonEl(r.payload,r.times):hx('pre',{},r.payloadText))),
    ...(r.notes.length?[hx('ul',{class:'notes'},r.notes.map(n=>hx('li',{class:n.l},svgEl(NI[n.l][0]),hx('span',{},hx('span',{class:'sr'},NI[n.l][1]),n.t))))]:[]));
  jwV.hidden=!/^HS(256|384|512)$/.test(r.alg||'');
  if(!jwV.hidden&&v===JWX.demo)msg(jwVm,['This demo was signed with ',hx('b',{},'secret123'),'. Try it, then try a wrong one.'])};
const jwCheck=async()=>{const t=jwIn.value.trim(), s=jwSec.value;if(!s){msg(jwVm,'Type a secret to check against.','bad');jwSec.focus();return}
  try{if(!await LT.jwtVerify(t,s)){msg(jwVm,'No match: this secret did not sign the token.','bad');return}
    const a=LT.jwt(t).alg, need=+a.slice(2)/8, n=LT.utf8(s).length;
    msg(jwVm,['Valid signature: this secret signed the token.',n<need?` At ${pl(n,'byte')} it is shorter than the ${need} bytes RFC 7518 requires for ${a}.`:''],'ok')}
  catch(e){msg(jwVm,e.message,'bad')}};
jwIn.setAttribute('aria-describedby','jwmsg');
jwIn.addEventListener('input',jwRun);
$$('[data-jwt]').forEach(b=>b.addEventListener('click',()=>{jwIn.value=JWX[b.dataset.jwt];jwSec.value='';jwRun()}));
$('#jwvb').addEventListener('click',jwCheck);
jwSec.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jwCheck()}});

/* hashes */
const hsL=[...$$('#hsl li')], hsIn=$('#hsin'), hsCi=$('#hscmp'), hsCm=$('#hscm'), hsFn=$('#hsfn'), HSFN=hsFn.textContent, drop=$('#hsdrop'), hsF=$('#hsfile');
const hsV=li=>li.querySelector('.hsv'), hsB=li=>li.querySelector('.cpy');
let hsTok=0, hsT=0;
const hexOf=raw=>{const s=raw.trim(), sri=/^sha(256|384|512)-([A-Za-z0-9+/]+={0,2})$/i.exec(s);
  if(sri)try{return LT.hex(LT.unb64(sri[2]))}catch(e){return''}
  const l=s.toLowerCase();let m=l.match(/[0-9a-f]{32,128}/);
  if(!m)m=l.replace(/([0-9a-f]{2})[\s:-](?=[0-9a-f]{2})/g,'$1').match(/[0-9a-f]{32,128}/);return m?m[0]:''};
const hsCmp=()=>{const raw=hsCi.value.trim(), q=hexOf(raw);let hit='';
  hsL.forEach(li=>{const on=!!q&&hsV(li).textContent===q;li.classList.toggle('match',on);if(on)hit=li.dataset.a});
  if(!raw){msg(hsCm,'');return}
  if(!q)msg(hsCm,'That doesn’t look like a hex hash or an SRI hash.','bad');
  else if(hsL.every(li=>hsB(li).disabled))msg(hsCm,'Hash some text or a file first, then compare.');
  else if(hit)msg(hsCm,['Match: it is the ',hx('b',{},hit),' of this input.'],'ok');
  else msg(hsCm,'No match. The input differs, or the checksum uses another algorithm.','bad')};
const hsShow=r=>{hsL.forEach(li=>{const v=r?r[li.dataset.a]:'';hsV(li).textContent=v;hsV(li).classList.remove('shim');hsB(li).disabled=!v});hsCmp()};
const hsText=()=>{clearTimeout(hsT);const my=++hsTok, v=hsIn.value;if(!v){hsShow(null);return}
  hsT=setTimeout(async()=>{let r=null;try{r=await LT.hashAll(v)}catch(e){toast(e.message,false)}if(my===hsTok)hsShow(r)},v.length>2e5?250:60)};
const size=n=>n<1024?pl(n,'byte'):n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const hsFile=async f=>{if(!f)return;const my=++hsTok, nm=hx('b',{},f.name);
  if(f.size>200*1048576){hsShow(null);hsFn.replaceChildren(nm,` is ${size(f.size)}. The limit here is 200 MB.`);return}
  hsL.forEach(li=>{hsV(li).textContent='Hashing…';hsV(li).classList.add('shim');hsB(li).disabled=true});hsFn.replaceChildren(nm,` · ${size(f.size)}`);
  try{const b=new Uint8Array(await f.arrayBuffer());await wait(30);const r=await LT.hashAll(b);if(my===hsTok)hsShow(r)}
  catch(e){if(my!==hsTok)return;hsShow(null);hsFn.replaceChildren(nm,' couldn’t be read.')}};
hsIn.addEventListener('input',hsText);
hsCi.addEventListener('input',hsCmp);
hsF.addEventListener('change',()=>hsFile(hsF.files[0]));
['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
drop.addEventListener('dragleave',e=>{if(!drop.contains(e.relatedTarget))drop.classList.remove('over')});
drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');const f=e.dataTransfer&&e.dataTransfer.files[0];if(f)hsFile(f)});
$('#hsrc').addEventListener('change',()=>{const file=radio('hsrc')==='file';$('#hstx').hidden=file;drop.hidden=!file;++hsTok;hsShow(null);hsFn.textContent=HSFN;hsF.value='';if(!file)hsText()});
$('#hsl').addEventListener('click',e=>{const b=e.target.closest('.cpy');if(!b)return;const li=b.closest('li');cp(b,hsV(li).textContent,li.dataset.a+' hash copied')});

/* hash identifier */
const idIn=$('#idin'), idOut=$('#idout');let idT=0;
const IDX=[['bcrypt','$2a$05$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou'],['NTLM','8846f7eaee8fb117ad06bdd830b7586c'],
  ['sha512crypt','$6$52450745$k5ka2p8bFuSmoVT1tzOyyuaREkkKBcCNqoDKzYiJL9RaE8yMnPgh2XzzF0NDrUhgrcLwg78xs1w5pJiypEdFX/'],
  ['Django','pbkdf2_sha256$10000$1135411628$bFYX62rfJobJ07VwrUMXfuffLfj2RDM2G6/BrTrUWkE='],
  ['Argon2id','$argon2id$v=19$m=65536,t=3,p=1$FBMjI4RJBhIykCgol1KEJA$2ky5GAdhT1kH4kIgPN/oERE3Taiy43vNN7RAFnVWNHo'],
  ['NetNTLMv2','admin::N46iSNekpT:08ca45b7d7ea58ee:88dcbe4446168966a153a0064958dac6:5c7830315c7830310000000000000b45c67103d07d7b95acd12ffa11230e0000000052920b85f78d013c31cdb3b92f5d765c783030']];
const idRun=()=>{clearTimeout(idT);const v=idIn.value.trim();if(!v){idOut.replaceChildren();return}
  const R=LT.hashId(v), kn=LT.known(v), K=[];
  if(kn)K.push(hx('div',{class:'id-k'},svgEl('warn'),hx('span',{},'This is the ',hx('b',{},kn[0]),' hash of ',kn[1]?hx('b',{},`“${kn[1]}”`):'an empty string','. Lookup tables reverse it instantly.')));
  if(!R.length)K.push(hx('p',{class:'id-n'},'No format I know matches. Check that nothing was cut off when it was copied.'));
  else{if(R.length>1)K.push(hx('p',{class:'id-n'},`${R.length} formats fit. The likeliest is first.`));
    R.forEach(c=>K.push(hx('div',{class:'idc'},hx('h3',{},c.n),LT.KINDS[c.k]?hx('span',{class:'kb','data-k':c.k},LT.KINDS[c.k]):null,
      c.m!=null?hx('code',{class:'hc'},'hashcat -m '+c.m):null,c.d?hx('p',{},c.d):null,c.w?hx('p',{class:'w'},c.w):null,LT.KIND_NOTE[c.k]?hx('p',{},LT.KIND_NOTE[c.k]):null)))}
  idOut.replaceChildren(...K)};
$('#idex').append(...IDX.map(([n,h])=>hx('button',{type:'button',class:'tex',onclick:()=>{idIn.value=h;idRun()}},n)));
idIn.addEventListener('input',()=>{clearTimeout(idT);idT=setTimeout(idRun,120)});

/* password + passphrase generator */
const gOut=$('#gout'), gLen=$('#glen'), gWn=$('#gwn'), gSrc=$('#gsrc'), gFill=$('#gfill'), GSET=['lower','upper','digits','symbols'], gck=k=>$('#gc-'+k);
let WP=null, gTok=0;
const words=()=>WP||(WP=new Promise((ok,no)=>{if(window.LHW)return ok(window.LHW);
  const s=hx('script',{src:'words.js'});s.onload=()=>window.LHW?ok(window.LHW):no(new Error('empty'));s.onerror=()=>{s.remove();WP=null;no(new Error('load'))};document.head.append(s)}));
HOOK.words=words;
const gShow=r=>{gOut.textContent=r.pw;anim(gOut);
  const sec=2**r.bits/1e10, s=SC(sec), t=fmtTime(sec);
  setNum($('#gbits'),String(Math.round(r.bits)));swap($('#gsl'),LBL[s]);$('#gtime').textContent=(/^\d/.test(t)?'about '+t:t)+' to crack';
  gFill.style.setProperty('--p',(s+1)/5);gFill.style.setProperty('--mc',MC[s]);gFill.classList.toggle('glow',s>=3)};
const gRun=async()=>{const my=++gTok, ph=radio('gmode')==='phrase';$('#gop').hidden=ph;$('#gph').hidden=!ph;
  try{let r;
    if(ph){const W=await words();if(my!==gTok)return;r=LT.genPhrase(W,{n:+gWn.value,sep:radio('gsep'),cap:$('#gcap').checked,digit:$('#gdig').checked})}
    else r=LT.genPass({len:+gLen.value,...Object.fromEntries(GSET.map(k=>[k,gck(k).checked])),similar:gck('similar').checked});
    gShow(r);
    gSrc.replaceChildren(...(ph?['Words picked at random from the ',ext('EFF Large Wordlist','https://www.eff.org/dice'),': 7,776 words, 12.9 bits each.']
      :['Made with crypto.getRandomValues and rejection sampling, so every character is equally likely.']))}
  catch(e){if(my!==gTok)return;gOut.textContent='';gSrc.textContent=ph?'Couldn’t load the word list. Check the connection and try again.':e.message}};
$('#gmode').addEventListener('change',gRun);
$('#gop').addEventListener('change',e=>{const t=e.target;if(t.type==='range')return;
  if(GSET.some(k=>gck(k)===t)&&!GSET.some(k=>gck(k).checked)){t.checked=true;toast('Keep at least one kind of character.',false);return}gRun()});
$('#gph').addEventListener('change',e=>{if(e.target.type!=='range')gRun()});
gLen.addEventListener('input',()=>{$('#glv').value=gLen.value;gRun()});
gWn.addEventListener('input',()=>{$('#gwv').value=gWn.value;gRun()});
$('#gre').addEventListener('click',e=>{anim(e.currentTarget,'spin');gRun()});
$('#gcp').addEventListener('click',e=>cp(e.currentTarget,gOut.textContent,radio('gmode')==='phrase'?'Passphrase copied':'Password copied'));
$('#gtest').addEventListener('click',()=>{const v=gOut.textContent;if(!v)return;pwI.value=v;pwI.type='text';
  $('#eye').setAttribute('aria-pressed','true');$('#eye').setAttribute('aria-label','Hide password');
  loadZ();pwI.dispatchEvent(new Event('input'));jump($('#lab'));pwI.focus({preventScroll:true})});
TINIT.gen=gRun;

/* CVSS 3.1 */
const CV={AV:'N',AC:'L',PR:'N',UI:'N',S:'U',C:'H',I:'H',A:'H'}, cvv=$('#cvv'), cvm=$('#cvm'), CVDEF=cvm.textContent;
const SEVC={None:'var(--dim)',Low:'var(--blue)',Medium:'var(--yel)',High:'var(--red)',Critical:'repeating-linear-gradient(135deg,var(--red) 0 3px,#a3180c 3px 5px)'};
const cvLive=hx('p',{class:'sr','aria-live':'polite'});$('#cvcard').append(cvLive);let cvT=0;
$('#cvsm').replaceChildren(...LT.CVSS_M.map(([k,n,V])=>hx('fieldset',{},hx('legend',{},n,hx('small',{},k)),
  hx('div',{class:'seg two'},V.map(([v,l])=>hx('label',{},hx('input',{type:'radio',name:'cv-'+k,value:v,checked:CV[k]===v}),hx('span',{},l)))),
  hx('p',{class:'cvs-d',id:'cvd-'+k}))));
const cvUpd=keep=>{const r=LT.cvssScore(CV), b=r.base.toFixed(1);
  LT.CVSS_M.forEach(([k,,V])=>{setRadio('cv-'+k,CV[k]);const d=V.find(x=>x[0]===CV[k]);$('#cvd-'+k).textContent=d?d[2]:''});
  setNum($('#cvn'),b);swap($('#cvsl'),r.sev);$('#cvsev').style.setProperty('--sc',SEVC[r.sev]);$('#cvmk').style.setProperty('--x',r.base*10);
  $('#cvi').textContent=Math.max(0,r.impact).toFixed(1);$('#cve').textContent=r.expl.toFixed(1);
  if(!keep){cvv.value=LT.cvssVector(CV);inval(cvv,false)}
  clearTimeout(cvT);cvT=setTimeout(()=>{cvLive.textContent=`Base score ${b}, ${r.sev}.`},600)};
const cvLoad=(v,label)=>{try{const p=LT.cvssParse(v);Object.assign(CV,p.m);cvUpd(label===undefined);
    msg(cvm,label||(p.ignored.length?`Loaded. ${p.ignored.join(', ')} ${p.ignored.length===1?'is a temporal or environmental metric':'are temporal or environmental metrics'}, which the base score leaves out.`:'Loaded.'),'ok');return true}
  catch(e){inval(cvv,true);msg(cvm,e.message,'bad');return false}};
$('#cvsm').addEventListener('change',e=>{const t=e.target;if(!t.name||!t.name.startsWith('cv-'))return;CV[t.name.slice(3)]=t.value;cvUpd();msg(cvm,CVDEF)});
cvv.addEventListener('input',()=>{const v=cvv.value.trim();if(!v){inval(cvv,false);msg(cvm,CVDEF);return}if(cvLoad(v))inval(cvv,false)});
$('#cvex').append(...LT.CVSS_EX.map(([n,id,v])=>{const s=LT.cvssScore(LT.cvssParse(v).m), sc=s.base.toFixed(1);
  return hx('button',{type:'button',class:'tex',title:id,onclick:()=>cvLoad(v,[hx('b',{},n),' (',ext(id,'https://nvd.nist.gov/vuln/detail/'+id),`): ${sc} ${s.sev}, as scored by NVD.`])},hx('b',{},n),' '+sc)}));
$('#cvcp').addEventListener('click',e=>cp(e.currentTarget,cvv.value.trim()||LT.cvssVector(CV),'Vector copied'));
cvUpd();

/* "Not sure what something is?": detect, then open the right tool */
const route=(t,v)=>{v=v.trim();
  if(t==='jwt'){tbSel('jwt');jwIn.value=v;jwRun();return'the JWT decoder'}
  if(t==='hash'){tbSel('id');idIn.value=v;idRun();return'the hash identifier'}
  if(t==='cvss'){tbSel('cvss');cvv.value=v;cvLoad(v);return'the CVSS calculator'}
  if(LT.CODECS[t]){tbSel('enc');setRadio('encf',t==='b64'&&/[-_]/.test(v)?'b64url':t);setRadio('encd','dec');encIn.value=v;encRun();return'the decoder'}
  return''};
const sn=$('#sniff'), snr=$('#sniffr'), SNDEF=snr.textContent;let snT=0;
const sniff=go=>{clearTimeout(snT);const v=sn.value.trim();if(!v){msg(snr,SNDEF);return}
  const t=LT.detect(v);if(!t){msg(snr,'Not sure what that is. Pick a tool below.');return}
  if(!go){msg(snr,['Looks like ',hx('b',{},DETN[t]),'. Press Enter to open it.']);return}
  msg(snr,['Looks like ',hx('b',{},DETN[t]),`. Opened in ${route(t,v)} below.`],'ok');
  const r=tbx.getBoundingClientRect();if(r.top>innerHeight*.6||r.bottom<90)jump(tbx)};
sn.addEventListener('input',e=>{clearTimeout(snT);if(/^insertFrom(Paste|Drop)/.test(e.inputType||''))sniff(true);else snT=setTimeout(()=>sniff(false),250)});
sn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sniff(true)}});

HOOK.tool=openTool;
HOOK.route=(t,v)=>{route(t,v);jump(tbx)};
HOOK.det=(t,q)=>{const v=q.trim();let t2='',i='search';
  if(t==='jwt'){t2='Decode this JWT';i='key'}
  else if(t==='hash'){const c=LT.hashId(v)[0];t2='Identify this hash'+(c?`: probably ${c.n}`:'');i='scan'}
  else if(t==='cvss'){try{const s=LT.cvssScore(LT.cvssParse(v).m);t2=`Score this CVSS vector: ${s.base.toFixed(1)} ${s.sev}`}catch(e){t2='Score this CVSS vector'}i='gauge'}
  else{let p='';try{const r=LT.convert(t,'dec',v);if(!r.binary)p=r.text.replace(/\s+/g,' ').slice(0,48)}catch(e){}t2=`Decode this ${DETN[t]}`+(p?`: “${p}”`:'');i='code'}
  return{g:'Detected',t:t2,run:()=>HOOK.route(t,v),i}};

/* ---------- spot the vulnerability ---------- */
const N=6, gleg=$('#gleg'), gsc=$('#gsc'), gcode=$('#gcode'), gopts=$('#gopts'), ghint=$('#ghint'), grev=$('#grev'), gend=$('#gend'), gb=$('#gb'), game=$('#game');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=LT.randInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let deck=[], GS=null;
const take=()=>{if(deck.length<N){const rest=deck;deck=rest.concat(shuf(LT.SPOT.filter(s=>!rest.includes(s))))}return deck.splice(0,N)};
const bestGet=()=>{try{return+localStorage.getItem('lh-spot-best')||0}catch(e){return 0}};
const bestShow=()=>{const b=bestGet(), el=$('#spbest');el.hidden=!b;if(b)el.textContent=`Your best: ${b} / ${N*2}`};
const toks=(s,t)=>LT.tokens(t,s.lang).map(([c,x])=>c?hx('span',{class:c},x):x);
const NO=n=>hx('span',{class:'no','aria-hidden':'true'},n);
const codeIdle=s=>{let first=true;gcode.removeAttribute('tabindex');gcode.removeAttribute('aria-label');
  gcode.replaceChildren(...s.code.map((t,i)=>{const n=i+1, kids=[NO(n),hx('span',{class:'sgn','aria-hidden':'true'}),hx('span',{},toks(s,t))];
    if(!t.trim())return hx('div',{class:'cl'},kids);
    const b=hx('button',{type:'button',class:'cl','aria-pressed':'false','data-n':n,tabindex:first?0:-1},hx('span',{class:'sr'},`Line ${n}: `),kids);first=false;return b}))};
const codeRev=(s,pick,hit)=>{const R=[], f=s.fix;
  s.code.forEach((t,i)=>{const n=i+1, del=n>=f.from&&n<=f.to, mine=n===pick;
    R.push(hx('div',{class:'cl'+(del?' del':'')+(mine?' mine'+(hit?' hit':''):'')},
      NO(n),hx('span',{class:'sgn','aria-hidden':'true'},del?'−':''),hx('span',{},mine?hx('span',{class:'sr'},'Your pick. '):null,del?hx('span',{class:'sr'},'Removed: '):null,toks(s,t))));
    if(n===f.to)f.add.forEach(a=>R.push(hx('div',{class:'cl add'},NO(''),hx('span',{class:'sgn','aria-hidden':'true'},'+'),hx('span',{},hx('span',{class:'sr'},'Added: '),toks(s,a)))))});
  gcode.replaceChildren(...R);
  if(gcode.scrollWidth>gcode.clientWidth+1){gcode.tabIndex=0;gcode.setAttribute('aria-label','The fix, as a diff. Scroll sideways to read long lines.')}
  gleg.replaceChildren(hx('span',{},hx('i',{class:'m'+(hit?' hit':'')},pick),'Your pick'),hx('span',{},hx('i',{class:'d'},'−'),'Removed'),hx('span',{},hx('i',{class:'a'},'+'),'Added'));gleg.hidden=false};
const dots=()=>$('#gdots').replaceChildren(...GS.r.map((_,i)=>{const x=GS.res[i];return hx('li',{class:x?'p'+x.pts:i===GS.i&&!GS.over?'now':null})}));
const round=()=>{const s=GS.r[GS.i];GS.line=0;GS.cwe=0;GS.done=false;
  $('#grd').textContent=`Round ${GS.i+1} of ${N}`;$('#gctx').textContent=s.ctx;$('#gctx').hidden=false;
  codeIdle(s);
  gopts.replaceChildren(...shuf([s.cwe,...s.opts]).map(c=>hx('button',{type:'button',class:'g-o','aria-pressed':'false','data-c':c},hx('small',{},'CWE-'+c),hx('b',{},LT.CWE[c]))));
  msg(ghint,'');grev.hidden=true;grev.replaceChildren();gleg.hidden=true;$('#gq1').classList.remove('done');$('#gq2').classList.remove('done');
  gb.hidden=false;gend.hidden=true;dots()};
const toGame=()=>{if(game.getBoundingClientRect().top<56)jump(game)};
const newGame=focus=>{GS={r:take(),i:0,score:0,res:[],over:false};setNum(gsc,'0');round();
  if(focus){toGame();gcode.querySelector('button').focus({preventScroll:true})}};
const MSGS=[[12,'Perfect. Every flaw found and named.'],[10,'Sharp eyes. That is code-review material.'],[6,'Solid. The fixes you missed are patterns worth learning.'],[0,'Every one of these turns up in real code. Play again for a new set.']];
const EMO=['🔺','🟡','🟦'], HOME=($('link[rel=canonical]')||{}).href||location.href.split('#')[0];
const end=()=>{GS.over=true;gb.hidden=true;gend.hidden=false;const sc=GS.score, M=N*2, prev=bestGet();
  if(sc>prev)try{localStorage.setItem('lh-spot-best',String(sc))}catch(e){}
  bestShow();$('#grd').textContent='Results';$('#gctx').hidden=true;dots();
  const h=hx('h3',{tabindex:-1},String(sc),hx('small',{},' / '+M));
  gend.replaceChildren(h,hx('p',{class:'g-msg'},MSGS.find(x=>sc>=x[0])[1]+(prev&&sc>prev?` New best, up from ${prev}.`:'')),
    hx('ul',{class:'g-list'},GS.res.map(x=>hx('li',{class:['n','h','y'][x.pts]},svgEl(['xc','half','okc'][x.pts]),
      hx('span',{},hx('b',{},LT.CWE[x.s.cwe]),' · '+x.s.ctx.split(' · ')[0],hx('span',{class:'sr'},`, ${x.pts} of 2 points`))))),
    hx('div',{class:'g-act'},hx('button',{type:'button',class:'cta',onclick:()=>newGame(true)},'Play again'),
      hx('button',{type:'button',class:'tbtn',onclick:e=>cp(e.currentTarget,`Spot the vulnerability: ${sc}/${M} ${GS.res.map(x=>EMO[x.pts]).join('')}\n${HOME}#spot`,'Score copied')},svgEl('copy'),hx('span',{},'Copy my score'))));
  toGame();h.focus({preventScroll:true})};
const reveal=()=>{const s=GS.r[GS.i], okL=s.bad.includes(GS.line), okC=GS.cwe===s.cwe, pts=okL+okC, last=GS.i===N-1;
  GS.done=true;GS.score+=pts;GS.res[GS.i]={pts,s};
  codeRev(s,GS.line,okL);
  gopts.querySelectorAll('.g-o').forEach(b=>{const c=+b.dataset.c, right=c===s.cwe, mine=c===GS.cwe;b.disabled=true;
    if(right)b.classList.add('right');if(mine&&!right)b.classList.add('wrong');
    if(right||mine)b.append(svgEl(right?'okc':'xc'),hx('span',{class:'sr'},right?' (the answer)':' (your pick)'))});
  msg(ghint,'');setNum(gsc,String(GS.score));dots();
  const L=s.bad, where=L.length>1?`lines ${L.join(' and ')}`:`line ${L[0]}`;
  const h=hx('h3',{tabindex:-1},['Not this time.','Half right.','Spot on.'][pts],' ',hx('span',{class:'pts'},'+'+pts));
  grev.replaceChildren(...[h,
    hx('ul',{class:'g-v'},
      hx('li',{class:okL?'y':'n'},svgEl(okL?'okc':'xc'),hx('span',{},okL?`Line ${GS.line} is the flaw.`:`The flaw is on ${where}, not line ${GS.line}.`)),
      hx('li',{class:okC?'y':'n'},svgEl(okC?'okc':'xc'),hx('span',{},okC?`It is ${LT.CWE[s.cwe]}.`:`It is ${LT.CWE[s.cwe]}, not ${LT.CWE[GS.cwe]}.`))),
    hx('p',{},s.why),
    hx('div',{class:'g-chips'},hx('a',{href:`https://cwe.mitre.org/data/definitions/${s.cwe}.html`,target:'_blank',rel:'noopener'},'CWE-'+s.cwe,svgEl('arrow'),hx('span',{class:'sr'},' (opens in a new tab)')),
      LT.OWASP[s.cwe]?hx('span',{},'OWASP '+LT.OWASP[s.cwe]):null),
    LT.PYVULN.has(s.cwe)?hx('p',{class:'g-py'},'One of the five weakness types my final-year project, ',hx('a',{href:'#case-pyvuln'},'PyVuln Detector'),', is being built to flag.'):null,
    hx('button',{type:'button',class:'cta',onclick:()=>{if(last){end();return}GS.i++;round();toGame();gcode.querySelector('button').focus({preventScroll:true})}},last?'See your score':'Next snippet')].filter(Boolean));
  grev.hidden=false;h.focus({preventScroll:true});
  const r=grev.getBoundingClientRect();if(r.top>innerHeight-140)grev.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})};
const step=()=>{if(GS.line&&GS.cwe)reveal();else msg(ghint,GS.line?'Now name the weakness.':'Now pick the line in the code.')};
gcode.addEventListener('click',e=>{const b=e.target.closest('button.cl');if(!b||GS.done)return;GS.line=+b.dataset.n;
  gcode.querySelectorAll('button.cl').forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.tabIndex=on?0:-1});
  $('#gq1').classList.add('done');step()});
gcode.addEventListener('keydown',e=>{const bs=[...gcode.querySelectorAll('button.cl')], i=bs.indexOf(document.activeElement);if(i<0)return;
  const n={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:bs.length-1}[e.key];if(n===undefined)return;
  e.preventDefault();const t=bs[Math.max(0,Math.min(bs.length-1,n))];bs.forEach(x=>x.tabIndex=x===t?0:-1);t.focus()});
gopts.addEventListener('click',e=>{const b=e.target.closest('.g-o');if(!b||GS.done)return;GS.cwe=+b.dataset.c;
  gopts.querySelectorAll('.g-o').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#gq2').classList.add('done');step()});
newGame(false);bestShow();
}

/* ---------- terminal ---------- */
const out=$('#out'), cmd=$('#cmd'), tf=$('#tf'), cwdEl=$('#cwd'), T0=Date.now();
let hist=[],hp=0,cwd='~',GD=null;
try{hist=JSON.parse(sessionStorage.getItem('lh-hist'))||[]}catch(e){}hp=hist.length;
const seg=x=>{if(typeof x!=='object')return document.createTextNode(String(x));
  const okh=x.h&&(/^(https?:|mailto:|#)/i.test(x.h)||x.dl&&/^(?!\/\/)[\w./-]+$/.test(x.h)&&!x.h.includes('..')), el=document.createElement(okh?'a':'span');el.textContent=x.t;if(x.c)el.className=x.c;
  if(okh){el.href=x.h;if(/^https?:/.test(x.h)){el.target='_blank';el.rel='noopener'}else if(x.dl)el.download=fileOf(x.h)}return el};
const pr=(l,c='',to=out)=>{const d=document.createElement('div');d.className='ln '+c;[].concat(l).forEach(x=>d.append(seg(x)));to.append(d);out.scrollTop=out.scrollHeight;return d};
const k=t=>({t,c:'k'}), hl=(t,c='w')=>({t,c}), lnk=(t,h,dl)=>({t,h,dl}), pad=(s,n)=>String(s).length>=n?s+'  ':String(s).padEnd(n), bare=u=>u.replace(/^(https?:\/\/(www\.)?|mailto:)/,'');
const cols=()=>Math.floor((out.clientWidth-32)/8.4);
const vis=sel=>{const el=$(sel);return!!el&&!el.hidden};
const SEC={top:'#top',about:'#about',skills:'#skills',projects:'#work',github:'#github',lab:'#lab',how:'#how',tools:'#tools',spot:'#spot',education:'#education',terminal:'#terminal',contact:'#contact'};
const TARGETS=()=>{const t={linkedin:LINKS[0].u};if(GH.on)t.github=GH.url;if(ME.cv)t.cv=ME.cv;if(GD)GD.repos.forEach(r=>t[r.name]=r.html_url);return t};
/* a tiny file system: ~/about.txt, ~/skills/*.txt, ~/projects/*.md, ~/github/<repo> */
const DIRS=['~','~/skills','~/projects'].concat(GH.on?['~/github']:[]);
const norm=p=>{if(!p||p==='~'||p==='/')return'~';const st=(/^[~/]/.test(p)?[]:cwd.split('/').slice(1));
  for(const x of p.replace(/^~?\/?/,'').split('/'))if(x==='..')st.pop();else if(x&&x!=='.')st.push(x);return['~',...st].join('/')};
const ABOUT=()=>[hl('Luqmanul Hafiz Ahmad Fairul'),'BCSS student focused on cybersecurity: how attacks work, and what stops them.','Also studying web development and databases.'];
const CONTACT=()=>L.map(l=>[k(pad(l.n,10)),lnk(ctShow(l),l.u,l.id==='cv')]);
const EDUL=()=>{const o=[];
  if(EDU.length)EDU.forEach(e=>{o.push([k(pad(`${e.from}–${e.to||'now'}`,12)),hl(e.title)],[pad('',12)+e.org])});
  else o.push(['Currently a ',hl('BCSS student'),'.'],['Full education history: ',lnk('LinkedIn',LINKS[0].u)]);
  if(CERTS.length){o.push('',hl('Certifications'));CERTS.forEach(c=>o.push([k(pad(c.date||'',10)),c.name+(c.issuer?' · '+c.issuer:'')]))}
  return o};
const skillLines=c=>[hl(c.n),...c.items.flatMap(x=>[['  ',hl(x[0],'b')],'    '+x[1]])];
const projLines=p=>[[hl(p.n),k('  '+p.y)],p.sum,[k('stack   '),p.stack.join(' · ')],[k('more    '),lnk('case study','#case-'+p.id),' · ',p.gh?lnk(bare(p.gh),p.gh):lnk(p.id==='password-lab'?'try it':'back to top',p.href)]];
const repoLines=r=>[[hl(r.name),k(`  ${r.language||''}  ★${r.stars}`)],r.description||'No description.',[k('updated '),ago(r.pushed_at)],[lnk(bare(r.html_url),r.html_url)]];
const lsd=async d=>{
  if(d==='~')return['about.txt','contact.txt','education.txt','skills/','projects/'].concat(GH.on?['github/']:[]);
  if(d==='~/skills')return SK.map(c=>c.id+'.txt');
  if(d==='~/projects')return PROJECTS.map(p=>p.id+'.md');
  if(d==='~/github'&&GH.on)return(GD=await GH.load()).repos.map(r=>r.name);
  return null};
const catf=async f=>{const i=f.lastIndexOf('/'), d=f.slice(0,i)||'~', n=f.slice(i+1);
  if(d==='~')return{'about.txt':ABOUT,'contact.txt':CONTACT,'education.txt':EDUL}[n]?.();
  if(d==='~/skills'){const c=SK.find(c=>c.id+'.txt'===n);return c&&skillLines(c)}
  if(d==='~/projects'){const p=PROJECTS.find(p=>p.id+'.md'===n);return p&&projLines(p)}
  if(d==='~/github'&&GH.on){const r=(GD=await GH.load()).repos.find(r=>r.name===n);return r&&repoLines(r)}};
const filesIn=d=>d==='~'?['about.txt','contact.txt','education.txt']:d==='~/skills'?SK.map(c=>c.id+'.txt'):d==='~/projects'?PROJECTS.map(p=>p.id+'.md'):d==='~/github'&&GD?GD.repos.map(r=>r.name):[];
const dirsIn=d=>d==='~'?DIRS.slice(1).map(x=>x.slice(2)+'/'):['../'];
const clearOut=()=>{const ls=[...out.children];if(RM){out.textContent='';return}
  ls.forEach((l,i)=>l.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-12px)'}],{duration:260,delay:Math.min(i,12)*28,easing:'ease-in',fill:'forwards'}));
  setTimeout(()=>ls.forEach(l=>l.remove()),300+Math.min(ls.length,12)*28)};
/* the security tools, as commands */
const ALIAS={base64:'b64',base64url:'b64url',binary:'bin',urlencode:'url',entities:'html'}, HA={md5:'MD5',sha1:'SHA-1',sha256:'SHA-256',sha384:'SHA-384',sha512:'SHA-512'};
const NOTE={bad:['✗ ','e'],warn:['! ','y'],ok:['✓ ','b'],info:['· ','k']}, slug=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const fmtArg=raw=>{const m=/^(\S+)(?:\s+([\s\S]*))?$/.exec(raw||'');if(!m)return[null,''];const w=m[1].toLowerCase(), id=LT.CODECS[w]?w:ALIAS[w];return id?[id,m[2]||'']:[null,raw]};
const codec=(dir,raw)=>{let [f,t]=fmtArg(raw);const guess=!f;
  if(!t)return[`usage: ${dir==='enc'?'encode':'decode'} [${Object.keys(LT.CODECS).join('|')}] <text>`];
  if(guess){const d=dir==='dec'&&LT.detect(t);f=d&&LT.CODECS[d]?d:'b64'}
  try{const r=LT.convert(f,dir,t);return[...(r.binary?[k(`Binary data, ${r.bytes} bytes, as hex:`)]:[]),r.binary?r.text:hl(r.text,'w'),...(guess&&dir==='dec'?[k(`read as ${FMTN[f]}`)]:[])]}
  catch(e){return[hl(e.message,'e')]}};
const jwtLines=raw=>{if(!raw)return['usage: jwt <token>'];let r;try{r=LT.jwt(raw)}catch(e){return[hl(e.message,'e')]}
  return[[k('header   '),JSON.stringify(r.header)],[k('payload  '),r.payload!==undefined?JSON.stringify(r.payload):r.payloadText],
    ...r.times.map(x=>[k(pad(x.k,9)),`${x.utc}, ${x.rel}`]),...(r.notes.length?['']:[]),...r.notes.map(n=>[hl(NOTE[n.l][0],NOTE[n.l][1]),n.t])]};
const hashLines=async raw=>{const lo=(raw||'').toLowerCase(), m=/^(\S+)\s+([\s\S]+)$/.exec(raw||''), al=m&&(HA[m[1].toLowerCase()]||m[1].toLowerCase()==='all')?m[1].toLowerCase():'', t=al?m[2]:raw;
  if(!t||HA[lo]||lo==='all')return['usage: hash [md5|sha1|sha256|sha384|sha512|all] <text>'];
  try{const r=await LT.hashAll(t);return(al==='all'?LT.ALGS:[HA[al||'sha256']]).map(n=>[k(pad(n.toLowerCase().replace('-',''),8)),r[n]])}catch(e){return[hl(e.message,'e')]}};
const hashidLines=raw=>{if(!raw)return['usage: hashid <hash>'];const R=LT.hashId(raw), kn=LT.known(raw), o=[];
  if(kn)o.push([hl('! ','e'),`This is the ${kn[0]} hash of ${kn[1]?'“'+kn[1]+'”':'an empty string'}. Lookup tables reverse it instantly.`]);
  if(!R.length)return o.concat(['No format I know matches.']);
  return o.concat(R.slice(0,6).flatMap(c=>[[hl(c.n,'w'),k((c.m!=null?'  hashcat -m '+c.m:'')+(LT.KINDS[c.k]?'  '+LT.KINDS[c.k].toLowerCase():''))],...(c.w?[[hl('  ! ','y'),c.w]]:[])]))};
const genLines=a=>{const n=a===undefined?20:+a;if(!Number.isInteger(n)||n<4||n>128)return['genpass: give a length from 4 to 128'];
  const r=LT.genPass({len:n});return[hl(r.pw,'w'),k(`${Math.round(r.bits)} bits of entropy, from crypto.getRandomValues`)]};
const phraseLines=async a=>{const n=a===undefined?6:+a;if(!Number.isInteger(n)||n<3||n>12)return['passphrase: give a word count from 3 to 12'];
  try{const r=LT.genPhrase(await HOOK.words(),{n});return[hl(r.pw,'w'),k(`${Math.round(r.bits)} bits of entropy, from the EFF Large Wordlist`)]}catch(e){return[hl('Couldn’t load the word list.','e')]}};
const cvssLines=raw=>{
  if(!raw)return[k('Examples, as scored by NVD:'),...LT.CVSS_EX.map(([n,id,v])=>{const s=LT.cvssScore(LT.cvssParse(v).m);return['  ',hl(pad(slug(n),13),'b'),k(pad(id,16)),s.base.toFixed(1)+' '+s.sev]}),'',k('usage: cvss <vector>, such as cvss AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H')];
  const q=slug(raw), ex=LT.CVSS_EX.find(x=>slug(x[0])===q||slug(x[1])===q);
  try{const p=LT.cvssParse(ex?ex[2]:raw), s=LT.cvssScore(p.m);
    return[...(ex?[[hl(ex[0],'w'),k(`  ${ex[1]}, as scored by NVD`)]]:[]),[hl(s.base.toFixed(1)+' '+s.sev,s.base>=7?'r':s.base>=4?'y':'b')],
      [k('impact          '),Math.max(0,s.impact).toFixed(1)],[k('exploitability  '),s.expl.toFixed(1)],[k('vector          '),LT.cvssVector(p.m)],
      ...(p.ignored.length?[k(`Left out of the base score: ${p.ignored.join(', ')}`)]:[])]}
  catch(e){return[hl(e.message,'e')]}};
const C={
  help:{d:'list commands, or help <command>',ac:()=>Object.keys(C).filter(x=>!C[x].h),f:a=>{const c=a[0]&&C[a[0].toLowerCase()];
    if(a[0])return c?[[hl(a[0].toLowerCase()),'  '+c.d],...(c.u?[[k('usage  '),c.u]]:[])]:[`help: no such command: ${a[0]}`];
    const ks=Object.keys(C).filter(x=>!C[x].h), row=x=>[hl(pad(x,12),'b'),C[x].d];
    return[hl('Commands'),...ks.filter(x=>!C[x].g).map(row),...(ks.some(x=>C[x].g)?['',hl('Security tools'),...ks.filter(x=>C[x].g).map(row)]:[]),'',k('Tab completes · ↑ ↓ history · Ctrl+L clears · Esc clears the line')]}},
  about:{d:'who I am',f:ABOUT},
  whoami:{h:1,d:'who I am, briefly',f:()=>['Luqmanul Hafiz Ahmad Fairul','BCSS student']},
  skills:{d:'skills by category, or skills <category>',u:'skills [category]',ac:()=>SK.map(c=>c.id),f:a=>{
    if(a[0]){const q=a[0].toLowerCase(), c=SK.find(c=>c.id===q||c.n.toLowerCase().startsWith(q));return c?skillLines(c):[`skills: try one of ${SK.map(c=>c.id).join(', ')}`]}
    return SK.flatMap((c,i)=>[...(i?['']:[]),hl(c.n),'  '+c.items.map(x=>x[0]).join(' · ')]).concat(['',k('Details: skills <category>')])}},
  projects:{d:'case studies, or projects <name>',u:'projects [name]',ac:()=>PROJECTS.map(p=>p.id),f:a=>{
    if(a[0]){const q=a[0].toLowerCase(), p=PROJECTS.find((p,i)=>p.id===q||String(i+1)===q);if(!p)return[`projects: no project called ${a[0]}`];HOOK.openCase&&HOOK.openCase(p.id);return projLines(p)}
    return PROJECTS.map((p,i)=>[k(`${i+1}  `),hl(pad(p.id,14),'b'),p.sum]).concat(GH.on?['',k('More on GitHub: run github')]:[])}},
  education:{d:'studies and certifications',f:EDUL},
  certs:{h:!CERTS.length,d:'certifications',f:()=>CERTS.map(c=>[k(pad(c.date||'',10)),c.name+(c.issuer?' · '+c.issuer:''),...(safeUrl(c.url)?['  ',lnk('verify',safeUrl(c.url))]:[])])},
  github:{h:!GH.on,d:'live repos and activity from GitHub',f:async(a,to)=>{const l=pr(`Fetching github.com/${ME.github}…`,'k shim',to);
    try{const g=GD=await GH.load(a[0]==='--refresh');l.remove();const n=g.events?g.events.length:0;
      return[[hl('@'+g.user.login),k(`  ${g.user.public_repos} public repos · on GitHub since ${new Date(g.user.created_at).getFullYear()}`)],
        ...(g.repos.length?g.repos.slice(0,5).map(r=>[hl(pad(r.name,24),'b'),k(pad(r.language||'',12)),ago(r.pushed_at)]):['No public repositories yet.']),
        [k('activity  '),g.events?`${n} public event${n===1?'':'s'} in the last 90 days`:'unavailable right now'],
        ...(g.stale?[k('Cached copy: GitHub could not be reached just now.')]:[]),
        [lnk('github.com/'+ME.github,GH.url)]]}
    catch(e){l.remove();return[hl(GH.why(e),'e'),['Profile: ',lnk('github.com/'+ME.github,GH.url)]]}}},
  contact:{d:'ways to reach me',f:CONTACT},
  palette:{d:'search the whole site (Ctrl+K)',f:()=>{setTimeout(()=>HOOK.palette(),0);return['Opening the command palette. Ctrl+K or ⌘K opens it from anywhere.']}},
  cv:{h:!ME.cv,d:'download my CV',f:()=>[['Download: ',lnk(isWeb(ME.cv)?bare(ME.cv):fileOf(ME.cv),ME.cv,true)]]},
  ls:{d:'list files',u:'ls [dir]',ac:()=>dirsIn(cwd),f:async a=>{try{const x=await lsd(norm(a[0]||'.'));
    return x?[x.flatMap((n,i)=>[i?'  ':'',hl(n,n.endsWith('/')?'b':'')])]:[`ls: cannot access '${a[0]}': no such directory`]}catch(e){return[hl(GH.why(e),'e')]}}},
  cd:{d:'change directory',u:'cd <dir>',ac:()=>dirsIn(cwd),f:a=>{const d=norm(a[0]||'~');if(!DIRS.includes(d))return[`cd: no such directory: ${a[0]}`];cwd=d;cwdEl.textContent=d;return[]}},
  pwd:{h:1,d:'print working directory',f:()=>['/home/luqman'+cwd.slice(1)]},
  cat:{d:'print a file',u:'cat <file>',ac:()=>filesIn(cwd),f:async a=>{if(!a[0])return['cat: which file? Try ls'];
    try{return(await catf(norm(a[0])))||[`cat: ${a[0]}: no such file`]}catch(e){return[hl(GH.why(e),'e')]}}},
  open:{d:'open a link: linkedin, github…',u:'open <name>',ac:()=>Object.keys(TARGETS()),f:a=>{const t=TARGETS(), q=(a[0]||'').toLowerCase(), key=Object.keys(t).find(x=>x.toLowerCase()===q);
    if(!key)return[`open: try one of ${Object.keys(t).join(', ')}`];
    if(key==='cv'&&!isWeb(t[key])){const a=document.createElement('a');a.href=t[key];a.download=fileOf(t[key]);a.hidden=true;document.body.append(a);a.click();a.remove()}
    else try{const w=window.open(t[key],'_blank');if(w)w.opener=null}catch(e){}
    return[[`Opening ${key}: `,lnk(bare(t[key]),t[key],key==='cv')]]}},
  goto:{d:'scroll to a section',u:'goto <section>',ac:()=>Object.keys(SEC).filter(s=>vis(SEC[s])),f:a=>{const s=(a[0]||'').toLowerCase();
    if(!SEC[s]||!vis(SEC[s]))return[`goto: try one of ${Object.keys(SEC).filter(x=>vis(SEC[x])).join(', ')}`];
    jump($(SEC[s]));return[`Jumped to ${s}. Come back with goto terminal.`]}},
  neofetch:{d:'system summary',f:()=>{const m=Math.max(1,Math.round((Date.now()-T0)/6e4)), wide=cols()>=56;
    const logo=[[hl('███','r'),' ',hl('███','y')],[hl('███','r'),' ',hl('███','y')],[hl('███','b'),' ',hl('███','w')],[hl('███','b'),' ',hl('███','w')]];
    const info=[[hl('luqman'),'@',hl('bcss')],k('-----------'),[k('name    '),'Luqmanul Hafiz Ahmad Fairul'],[k('role    '),'BCSS student'],[k('focus   '),'Cybersecurity'],[k('also    '),'Web development, databases'],[k('stack   '),'JavaScript · Python · PHP · SQL'],[k('shell   '),'site-sh, running in this page'],[k('uptime  '),`${m} min on this page`]];
    return info.map((l,i)=>wide?[...(logo[i]||['       ']),'   ',...[].concat(l)]:l)}},
  history:{d:'past commands',f:()=>hist.length?hist.map((h,i)=>[k(String(i+1).padStart(3)+'  '),h]):['No history yet.']},
  remix:{d:'remix the artwork at the top',f:()=>{remix();return['Done. Scroll up to see the new grid.']}},
  tools:{g:1,h:!LT,d:'open the security toolbox',f:()=>{HOOK.tool('enc');return['Jumped to the security toolbox. These also run right here:',...Object.keys(C).filter(x=>C[x].g&&!C[x].h&&x!=='tools').map(x=>['  ',hl(pad(x,12),'b'),C[x].d])]}},
  encode:{g:1,h:!LT,d:'encode text: b64, b64url, url, hex, html, bin or rot13',u:'encode [format] <text>',ac:()=>Object.keys(LT.CODECS),f:(a,to,raw)=>codec('enc',raw)},
  decode:{g:1,h:!LT,d:'decode text; leave out the format and it is guessed',u:'decode [format] <text>',ac:()=>Object.keys(LT.CODECS),f:(a,to,raw)=>codec('dec',raw)},
  jwt:{g:1,h:!LT,d:'decode a JWT and flag common mistakes',u:'jwt <token>',f:(a,to,raw)=>jwtLines(raw)},
  hash:{g:1,h:!LT,d:'hash text with md5, sha1, sha256, sha384, sha512 or all',u:'hash [algorithm] <text>',ac:()=>[...Object.keys(HA),'all'],f:(a,to,raw)=>hashLines(raw)},
  hashid:{g:1,h:!LT,d:'identify a hash and its hashcat mode',u:'hashid <hash>',f:(a,to,raw)=>hashidLines(raw)},
  genpass:{g:1,h:!LT,d:'random password, 20 characters unless you give a length',u:'genpass [length]',f:a=>genLines(a[0])},
  passphrase:{g:1,h:!LT,d:'random passphrase from the EFF wordlist',u:'passphrase [words]',f:a=>phraseLines(a[0])},
  cvss:{g:1,h:!LT,d:'score a CVSS 3.1 vector, or try cvss log4shell',u:'cvss <vector | example>',ac:()=>LT.CVSS_EX.map(x=>slug(x[0])),f:(a,to,raw)=>cvssLines(raw)},
  spot:{g:1,h:!LT,d:'play spot the vulnerability',f:()=>{jump($('#spot'));return['Jumped to the game: find the flaw in six short snippets of code.']}},
  ...(LT?{
    base64:{h:1,d:'Base64: base64 <text>, or base64 -d <text>',f:(a,to,raw)=>{const d=/^(-d|--decode)(\s|$)/.test(raw);return codec(d?'dec':'enc','b64 '+raw.replace(/^(-d|--decode)\s*/,''))}},
    md5sum:{h:1,d:'MD5 of text',f:(a,to,raw)=>hashLines(raw&&'md5 '+raw)},
    sha1sum:{h:1,d:'SHA-1 of text',f:(a,to,raw)=>hashLines(raw&&'sha1 '+raw)},
    sha256sum:{h:1,d:'SHA-256 of text',f:(a,to,raw)=>hashLines(raw&&'sha256 '+raw)},
    rot13:{h:1,d:'ROT13 of text',f:(a,to,raw)=>codec('enc',raw&&'rot13 '+raw)}}:{}),
  clear:{d:'clear the screen',f:()=>{clearOut();return[]}},
  lab:{h:1,d:'jump to the password lab',f:()=>C.goto.f(['lab'])},
  man:{h:1,d:'same as help <command>',f:a=>C.help.f(a)},
  date:{h:1,d:'current date and time',f:()=>[new Date().toLocaleString()]},
  echo:{h:1,d:'print text',f:a=>[a.join(' ')]},
  sudo:{h:1,d:'nice try',f:()=>[hl('sudo: permission denied. Nice try.','e')]}
};
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const echoCmd=v=>pr([k(cwd+' $ '),v],'c');
const run=async v=>{v=v.trim();if(!v)return;echoCmd(v);
  if(hist[hist.length-1]!==v)hist.push(v);hist=hist.slice(-50);hp=hist.length;try{sessionStorage.setItem('lh-hist',JSON.stringify(hist))}catch(e){}
  const [k0,...a]=v.split(/\s+/), name=k0.toLowerCase();let c=C[name], args=a, raw=v.slice(k0.length).trim();
  if(!c||(c.h&&!['whoami','pwd','lab','man','date','echo','sudo','base64','md5sum','sha1sum','sha256sum','rot13'].includes(name))){
    /* pasted a token, hash, vector or encoded text: run the matching tool */
    const t=LT&&v.length>=12?LT.detect(v):null;
    if(t){const n={jwt:'jwt',hash:'hashid',cvss:'cvss'}[t]||'decode';pr([`That looks like ${DETN[t]}, so this ran `,hl(n,'b'),'.'],'m');c=C[n];args=[];raw=n==='decode'?t+' '+v:v}
    else{const near=Object.keys(C).filter(x=>!C[x].h).map(x=>[x,lev(name,x)]).sort((x,y)=>x[1]-y[1])[0];
      pr(hl(`command not found: ${k0}`,'e'));pr(near&&near[1]<=2?['Did you mean ',hl(near[0],'b'),'? Type help for the list.']:'Type help for the list.','m');
      tf.classList.add('err');shake(tf);setTimeout(()=>tf.classList.remove('err'),700);return}}
  const blk=document.createElement('div');out.append(blk);
  let r=c.f(args,blk,raw);if(r&&r.then)r=await r;(r||[]).forEach(l=>pr(l,'',blk));out.scrollTop=out.scrollHeight};
const complete=()=>{const v=cmd.value.replace(/^\s+/,''), parts=v.split(/\s+/), last=parts[parts.length-1].toLowerCase();
  const pool=parts.length===1?Object.keys(C).filter(x=>!C[x].h):((C[parts[0].toLowerCase()]||{}).ac||(()=>[]))();
  const m=pool.filter(x=>x.toLowerCase().startsWith(last));if(!m.length)return false;
  let pre=m[0];for(const x of m)while(!x.toLowerCase().startsWith(pre.toLowerCase()))pre=pre.slice(0,-1);
  if(m.length===1)pre=m[0]+(m[0].endsWith('/')?'':' ');
  if(pre.length>last.length){parts[parts.length-1]=pre;cmd.value=parts.join(' ');return true}
  echoCmd(v);pr(m.join('  '),'m');return true};
tf.addEventListener('submit',e=>{e.preventDefault();const v=cmd.value;cmd.value='';run(v)});
out.addEventListener('click',e=>{if(!e.target.closest('a')&&!getSelection().toString())cmd.focus({preventScroll:true})});
cmd.addEventListener('keydown',e=>{
  /* Enter runs the command here, not through form submission, which sandboxed frames without allow-forms block */
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const v=cmd.value;cmd.value='';run(v)}
  else if(e.key==='ArrowUp'&&hp>0){e.preventDefault();cmd.value=hist[--hp]}
  else if(e.key==='ArrowDown'){e.preventDefault();hp=Math.min(hist.length,hp+1);cmd.value=hist[hp]||''}
  else if(e.key==='Escape'){e.preventDefault();dissolve(cmd)}
  else if(e.key==='Tab'&&!e.shiftKey&&cmd.value.trim()){if(complete())e.preventDefault()}
  else if(e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='l'){e.preventDefault();clearOut()}
  else if(e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='c'&&cmd.selectionStart===cmd.selectionEnd){e.preventDefault();echoCmd(cmd.value+'^C');cmd.value=''}});
$('#qk').innerHTML=['help','about','skills','projects','tools','education','github','contact','clear'].filter(c=>C[c]&&!C[c].h&&(c!=='education'||EDU.length||CERTS.length)).map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('');
$('#qk').addEventListener('click',e=>{const b=e.target.closest('button');if(b)run(b.dataset.c)});
echoCmd('neofetch');C.neofetch.f([]).forEach(l=>pr(l));

/* ---------- like ---------- */
const like=$('#like');let liked=false;try{liked=localStorage.getItem('lh-like')==='1'}catch(e){}
if(liked){like.setAttribute('aria-pressed','true');$('#likel').dataset.v='Liked';$('#likel').innerHTML='<span>Liked</span>'}
like.addEventListener('click',()=>{liked=!liked;like.setAttribute('aria-pressed',liked);swap($('#likel'),liked?'Liked':'Like this site');
  try{localStorage.setItem('lh-like',liked?'1':'0')}catch(e){}
  if(liked){if(!RM){like.classList.remove('burst');void like.offsetWidth;like.classList.add('burst')}confetti(like.querySelector('.hrt'),{n:12,v:[34,70],g:0,size:[4,7]});toast('Thanks for the like')}});

/* ---------- gooey quick actions ---------- */
const fab=$('#fab'), fb=$('#fb');
const fabSet=o=>{fab.classList.toggle('open',o);fb.setAttribute('aria-expanded',o);fb.setAttribute('aria-label',o?'Close quick actions':'Quick actions')};
fb.addEventListener('click',()=>{fabSet(!fab.classList.contains('open'));if(!RM){fb.classList.remove('squish');void fb.offsetWidth;fb.classList.add('squish')}});
document.addEventListener('click',e=>{if(!fab.contains(e.target))fabSet(false)});
fab.addEventListener('keydown',e=>{if(e.key==='Escape'){fabSet(false);fb.focus()}});
$('#fm').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='copy'){if(await copyText(LINKS[0].u)){b.classList.add('done');toast('LinkedIn link copied');setTimeout(()=>b.classList.remove('done'),1800)}else toast('Copying is blocked here. The link is under Contact.',false);return}
  if(a==='top')scrollTo({top:0,behavior:RM?'auto':'smooth'});else jump($('#'+a));
  fabSet(false)});

/* ---------- command palette: Ctrl+K / Cmd+K ---------- */
const pal=$('#pal'), palq=$('#palq'), pall=$('#pall'), palst=$('#palst');
const MAC=/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform||navigator.platform||'');
$('#kbtn kbd').textContent=MAC?'⌘K':'Ctrl K';$('#kbtn').setAttribute('aria-keyshortcuts',MAC?'Meta+K':'Control+K');$('#kbtn').title='Search the site ('+(MAC?'⌘K':'Ctrl+K')+')';
const goSec=id=>()=>{const el=document.getElementById(id);if(!el||el.hidden)return;jump(el);
  const h=el.querySelector('h1,h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
const openExt=(u,dl)=>()=>{const a=hx('a',dl?{href:u,download:dl,hidden:true}:isWeb(u)?{href:u,target:'_blank',rel:'noopener',hidden:true}:{href:u,hidden:true});document.body.append(a);a.click();a.remove()};
const copyTo=(t,msg)=>async()=>{(await copyText(t))?toast(msg):toast('Copying is blocked here. The link is under Contact.',false)};
const later=f=>setTimeout(f,RM?0:450);
let ITEMS=[], palRes=[], palAct=0, palGH=null, palTried=false, palT=0;
const palItems=()=>{const it=[], add=(g,t,run,o={})=>it.push({g,t,run,...o});
  [['top','Back to top','home start hero'],['about','About','bio who'],['education','Education','study university college certifications'],['skills','Skills','skills explorer'],['work','Projects','case studies work portfolio'],['github','GitHub','repositories repos activity code'],['lab','Password lab','strength breach checker hibp'],['how','How the breach check stays private','k-anonymity sha-1 hash story'],['tools','Security toolbox','encode decode base64 jwt hash cvss password generator identify'],['spot','Spot the vulnerability','game challenge quiz cwe owasp code review'],['terminal','Terminal','shell command line cli'],['contact','Contact','linkedin message reach hire']]
    .forEach(([id,t,k])=>{const el=document.getElementById(id);if(el&&!el.hidden)add('Go to',t,goSec(id),{k,i:'right'})});
  L.forEach(l=>{const dl=l.id==='cv'&&!isWeb(l.u)?fileOf(l.u):'';add('Actions',l.id==='cv'?'Download my CV':l.id==='email'?'Email me':'Open my '+l.n,openExt(l.u,dl),{k:(l.d||'')+' profile link '+l.id+(l.id==='cv'?' resume pdf':''),i:dl?'down':l.i,x:isWeb(l.u)?1:0})});
  add('Actions','Copy my LinkedIn link',copyTo(LINKS[0].u,'LinkedIn link copied'),{k:'clipboard share url',i:'copy'});
  if(ME.email)add('Actions','Copy my email address',copyTo(ME.email,'Email address copied'),{k:'mail clipboard contact',i:'copy'});
  add('Actions','Check a password',()=>{goSec('lab')();later(()=>pwI.focus({preventScroll:true}))},{k:'password strength breach lab test zxcvbn hibp',i:'lock'});
  add('Actions','Generate a random password',()=>{goSec('lab')();$('.dd-i[data-ex="random"]').click();pwI.focus({preventScroll:true})},{k:'random password crypto generator',i:'lock'});
  add('Actions','Remix the artwork',()=>{goSec('top')();later(()=>$('#mix').click())},{k:'shuffle art bauhaus tiles hero',i:'shuffle'});
  add('Actions','Open the terminal',()=>{goSec('terminal')();later(()=>cmd.focus({preventScroll:true}))},{k:'shell cli command line',i:'term'});
  if(LT){const tl=(t,k,sel,kw,i)=>add('Tools',t,()=>HOOK.tool(k,sel),{k:kw,i});
    tl('Encode or decode text','enc','#encin','base64 url hex html entities binary rot13 encoder decoder','code');
    tl('Decode a JWT','jwt','#jwin','jwt json web token bearer decode inspect','key');
    tl('Hash text or a file','hash','#hsin','md5 sha1 sha256 sha512 checksum file integrity sri','hash');
    tl('Identify a hash','id','#idin','hash identifier hashcat bcrypt ntlm argon2 crack','scan');
    tl('Password and passphrase generator','gen','#tt-gen','random strong password passphrase diceware eff generator','dice');
    tl('CVSS 3.1 calculator','cvss','#cvv','cvss severity score vulnerability nvd cve calculator risk','gauge');
    add('Tools','Play spot the vulnerability',goSec('spot'),{k:'game challenge quiz cwe owasp code review secure coding',i:'bug'})}
  PROJECTS.forEach(p=>add('Projects',p.n,()=>HOOK.openCase(p.id,true),{k:'case study '+p.stack.join(' ')+' '+p.sum,i:'file',h:'Case study'}));
  SKI.forEach(s=>add('Skills',s.n,()=>HOOK.skill(s.n),{k:s.c.n+' skill',i:'tag',h:s.c.n}));
  if(palGH)palGH.repos.forEach(r=>r.html_url&&add('Repositories',r.name,openExt(r.html_url),{k:[r.description,r.language,...(r.topics||[])].join(' ')+' repo github',i:'github',h:r.language||'',x:1}));
  return it};
const nrm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');
const mscore=(w,t,k)=>{if(t.startsWith(w))return 100;if(t.split(/[^a-z0-9+#]+/).some(x=>x.startsWith(w)))return 80;if(t.includes(w))return 60;if(k.includes(w))return 35;
  let i=0;for(const ch of t)if(ch===w[i]&&++i===w.length)return 15;return 0};
const palFind=q=>{const ws=nrm(q).split(/\s+/).filter(Boolean);
  if(!ws.length)return ITEMS.filter(x=>x.g!=='Skills'&&x.g!=='Repositories');
  const R=ITEMS.map(x=>{const t=nrm(x.t), k=nrm(x.k||'');let s=0,f=0;for(const w of ws){const v=mscore(w,t,k);if(!v)return null;s+=v;if(v<35)f=1}return{...x,s,f}}).filter(Boolean);
  return (R.some(x=>!x.f)?R.filter(x=>!x.f):R).sort((a,b)=>b.s-a.s)};
const hlMatch=(t,q)=>{const lo=t.toLowerCase(), R=[];nrm(q).split(/\s+/).filter(Boolean).forEach(w=>{const i=lo.indexOf(w);if(i>=0)R.push([i,i+w.length])});
  if(!R.length)return t;R.sort((a,b)=>a[0]-b[0]);const out=[];let p=0;
  for(const [a,b] of R){if(a<p)continue;out.push(t.slice(p,a),hx('mark',{},t.slice(a,b)));p=b}out.push(t.slice(p));return out};
const palSel=()=>{pall.querySelectorAll('.pal-o').forEach(o=>o.setAttribute('aria-selected',String(+o.dataset.k===palAct)));
  const o=$('#po'+palAct);palq.setAttribute('aria-activedescendant',o?o.id:'');if(o)o.scrollIntoView({block:'nearest'})};
const palDraw=()=>{const q=palq.value.trim();let R;
  if(q.startsWith('>')){const c=q.slice(1).trim();R=c?[{g:'Terminal',t:`Run “${c}” in the terminal`,run:()=>{goSec('terminal')();later(()=>{run(c);cmd.focus({preventScroll:true})})},i:'term'}]:[]}
  else{R=palFind(q);const t=LT&&q.length>=8?LT.detect(q):null;if(t)R=[HOOK.det(t,q),...R]}
  const G=[];R.forEach(x=>{let g=G.find(g=>g.n===x.g);if(!g)G.push(g={n:x.g,a:[]});if(g.a.length<8)g.a.push(x)});
  palRes=G.flatMap(g=>g.a);palAct=Math.min(palAct,Math.max(0,palRes.length-1));let n=0;
  pall.replaceChildren(...G.map((g,gi)=>hx('div',{role:'group','aria-labelledby':'pg'+gi},hx('div',{class:'pal-g',id:'pg'+gi},g.n),
    g.a.map(x=>{const k=n++;return hx('div',{class:'pal-o',role:'option',id:'po'+k,'aria-selected':String(k===palAct),'data-k':k},
      svgEl(x.i||'right'),hx('span',{class:'pal-t'},q.startsWith('>')?x.t:hlMatch(x.t,q)),x.h?hx('span',{class:'pal-h'},x.h):null,x.x?hx('span',{class:'pal-x'},svgEl('arrow'),hx('span',{class:'sr'},' (opens in a new tab)')):null)}))));
  if(!palRes.length)pall.append(hx('p',{class:'pal-e'},q.startsWith('>')?'Type a terminal command after the >, for example: > help':`Nothing matches “${q}”. Try “github”, “password” or a skill.`));
  palq.setAttribute('aria-activedescendant',palRes.length?'po'+palAct:'');
  clearTimeout(palT);palT=setTimeout(()=>{palst.textContent=palRes.length?`${palRes.length} result${palRes.length===1?'':'s'}`:'No results'},400)};
const palRun=k=>{const x=palRes[k];if(!x)return;pal.close();x.run()};
const palOpen=()=>{if(pal.open)return;if(lb.open)lb.close();fabSet(false);ITEMS=palItems();palq.value='';palAct=0;palDraw();pal.showModal();palq.focus();
  if(GH.on&&!palGH&&!palTried){palTried=true;GH.load().then(g=>{palGH=g;if(pal.open){ITEMS=palItems();palDraw()}}).catch(()=>{})}};
HOOK.palette=palOpen;
palq.addEventListener('input',()=>{palAct=0;palDraw()});
palq.addEventListener('keydown',e=>{if(e.isComposing)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(palRes.length){palAct=(palAct+(e.key==='ArrowDown'?1:-1)+palRes.length)%palRes.length;palSel()}}
  else if(e.key==='Enter'){e.preventDefault();palRun(palAct)}});
pall.addEventListener('pointermove',e=>{const o=e.target.closest('.pal-o');if(o&&+o.dataset.k!==palAct){palAct=+o.dataset.k;palSel()}});
pall.addEventListener('click',e=>{const o=e.target.closest('.pal-o');if(o)palRun(+o.dataset.k)});
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()});
$('#palx').addEventListener('click',()=>pal.close());
$('#kbtn').addEventListener('click',palOpen);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();pal.open?pal.close():palOpen()}});

/* ---------- scroll story ---------- */
const kx=$('#how'), kxd=$('#kxd'), H1='F3BBBD66A63D4BF1747940578EC3D0103530E21D', SUF=H1.slice(5);
$('#hash').innerHTML=[...H1].map(()=>'<span>·</span>').join('');
const hs=[...$('#hash').children];
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>'0123456789ABCDEF'[b&15]).join('');
$('#rows').innerHTML=[...Array(5)].map(()=>hex(35)).concat([SUF]).sort().map((r,i)=>`<div${r===SUF?' class="m"':''} style="--i:${i}"><span>${r.slice(0,16)}…</span>${r===SUF?'<em>match</em>':''}</div>`).join('');
const T=[0,.2,.5,.75], sts=[...kxd.querySelectorAll('.ks')], wires=[...kxd.querySelectorAll('.wire')], stepB=[...$$('#kxs button')];
let kxS=-1,kxK=-1;
const kxSet=p=>{const s=p>=T[3]?3:p>=T[2]?2:p>=T[1]?1:0;
  const k=s>=2?40:s===1?Math.min(40,Math.round((p-T[1])/(T[2]-T[1]-.04)*40)):0;
  if(k!==kxK){kxK=k;hs.forEach((e,i)=>{const r=i<k;if(r!==e.classList.contains('r')){e.classList.toggle('r',r);e.textContent=r?H1[i]:'·'}})}
  wires.forEach((w,i)=>w.style.setProperty('--w',Math.max(0,Math.min(1,(p-(T[i+1]-.1))/.1)).toFixed(3)));
  if(s!==kxS){kxS=s;sts.forEach((e,i)=>e.classList.toggle('on',i<=s));kxd.classList.toggle('split',s>=2);
    stepB.forEach((b,i)=>{b.classList.toggle('on',i===s);if(i===s)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    $('#kxcap').replaceChildren(...[...stepB[s].children].map(n=>n.cloneNode(true)))}};
const SP=[.05,.47,.6,.9];
stepB.forEach((b,i)=>b.addEventListener('click',()=>{const r=kx.getBoundingClientRect(), span=r.height-(innerHeight-64);scrollTo({top:r.top+scrollY-64+SP[i]*span,behavior:RM?'auto':'smooth'})}));
kxSet(0);

/* ---------- scroll engine: cached positions, one rAF per scroll ---------- */
const S=[];let docH=0,tick=false;
const add=(ref,fn)=>{const it={ref,fn,top:0,h:0};S.push(it);return it};
let AMP=40;
const measure=()=>{docH=document.documentElement.scrollHeight;AMP=Math.min(40,Math.max(16,innerWidth*.05)-4);S.forEach(it=>{const r=it.ref.getBoundingClientRect();it.top=r.top+scrollY;it.h=r.height})};
const frame=()=>{tick=false;const y=scrollY,H=innerHeight;S.forEach(it=>it.fn&&it.fn(y,H,it))};
const kick=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=t=>t*t*(3-2*t);
const mid=(y,H,it)=>clamp((it.top+it.h/2-(y+H/2))/H,-1.5,1.5);
const navEl=$('nav'), prog=$('#prog');
const SECS=[...$$('header[id],section[id]')].map(el=>add(el,null));
add(document.body,(y,H)=>{
  prog.style.setProperty('--sp',(y/Math.max(1,docH-H)).toFixed(4));
  let cur='';for(const it of SECS)if(it.top<=y+100)cur=it.ref.id;
  if(navEl.dataset.sec!==cur)navEl.dataset.sec=cur});
add(kx,(y,H,it)=>kxSet(clamp((y-(it.top-64))/Math.max(1,it.h-(H-64)))));
const gn=$('#gname');
const fit=()=>{gn.style.setProperty('--gs','100px');const w=gn.offsetWidth, W=gn.parentElement.clientWidth;if(w)gn.style.setProperty('--gs',(100*W/w*.995).toFixed(2)+'px')};
if(!RM){
  const lns=[...$$('#nm .ln')], ac=$('.artcol');
  add($('#top'),(y,H,it)=>{const h=clamp(y/it.h);lns.forEach((l,i)=>l.style.translate=`${([-90,70,-140][i]*h).toFixed(1)}px 0`);ac.style.translate=`0 ${(h*50).toFixed(1)}px`;ac.style.scale=(1-h*.06).toFixed(4);art.style.setProperty('--sr',(h*140).toFixed(1))});
  $$('h2:not(#kxh)').forEach(h2=>add(h2,(y,H,it)=>{h2.style.translate=`${(clamp(mid(y,H,it),-1,1)*-AMP).toFixed(1)}px 0`}));
  const ad=$('.adeco');add(ad,(y,H,it)=>{const d=mid(y,H,it),[a1,a2,a3]=ad.children;a1.style.translate=`0 ${(d*-70).toFixed(1)}px`;a2.style.translate=`0 ${(d*-30).toFixed(1)}px`;a2.style.rotate=`${(d*-80).toFixed(1)}deg`;a3.style.translate=`0 ${(d*-140).toFixed(1)}px`});
  if(EDU.length){const tl=$('#tl');add(tl,(y,H,it)=>tl.style.setProperty('--tp',clamp((y+H*.62-it.top)/Math.max(1,it.h)).toFixed(4)));
    $$('#tl .tl-i').forEach(li=>add(li,(y,H,it)=>li.classList.toggle('on',it.top<y+H*.62)))}
  $$('#sxt .mk').forEach((m,i)=>add(m,(y,H,it)=>{m.style.rotate=`${(mid(y,H,it)*[200,-140,120,90][i%4]).toFixed(1)}deg`}));
  const lk=$('.lockart'), cs=$('#cst'), near=(y,H,it)=>ease(clamp(1-Math.abs(mid(y,H,it))*2.6)).toFixed(3);
  add(lk,(y,H,it)=>lk.style.setProperty('--us',near(y,H,it)));
  add(cs,(y,H,it)=>cs.style.setProperty('--fs',near(y,H,it)));
  $$('.pvis>.part').forEach(a=>{const p=a.parentElement;add(p,(y,H,it)=>p.style.setProperty('--us',near(y,H,it)))});
  add(gn.parentElement,(y,H,it)=>{const st=it.top-H*.4;gn.style.translate=`${((1-ease(clamp((y+H-st)/Math.max(1,docH-st))))*30).toFixed(2)}% 0`});
}
addEventListener('scroll',kick,{passive:true});
const ro=new ResizeObserver(()=>{fit();measure();kick();reJump()});ro.observe(document.body);
document.fonts?.ready.then(()=>{fit();measure();kick()});

/* ---------- terminal types a command the first time it comes into view ---------- */
const tio=new IntersectionObserver(async es=>{if(!es[0].isIntersecting)return;tio.disconnect();
  if(cmd.value||document.activeElement===cmd)return;
  for(const ch of 'help'){cmd.value+=ch;await wait(RM?0:110)}
  await wait(RM?0:300);run(cmd.value);cmd.value=''},{threshold:.6});
tio.observe($('.win'));

/* ---------- nav highlight ---------- */
const navl=$('.navl'), NAVMAP={how:'lab',spot:'tools'}, SECT=[...$$('header[id],section[id]')], inBand=new Set();
/* fade the edge of the nav list that has more links past it */
const navF=()=>{const m=navl.scrollWidth-navl.clientWidth, x=navl.scrollLeft, f=m<2?'':(x>2?'l':'')+(x<m-2?'r':'');if(navl.dataset.f!==f)navl.dataset.f=f};
navl.addEventListener('scroll',navF,{passive:true});addEventListener('resize',navF);navF();
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?inBand.add(e.target):inBand.delete(e.target));
  const cur=SECT.filter(s=>inBand.has(s)).pop(), id=cur?'#'+(NAVMAP[cur.id]||cur.id):'';
  $$('.navl a').forEach(a=>{const on=a.getAttribute('href')===id;if(a.classList.contains('on')===on)return;a.classList.toggle('on',on);
    if(!on){a.removeAttribute('aria-current');return}
    a.setAttribute('aria-current','true');if(navl.scrollWidth>navl.clientWidth)navl.scrollTo({left:a.offsetLeft-navl.clientWidth/2+a.offsetWidth/2,behavior:RM?'auto':'smooth'})})},{rootMargin:'-45% 0px -50% 0px'});
SECT.forEach(s=>io.observe(s));
}
