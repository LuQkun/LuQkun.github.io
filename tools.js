/* © 2026 Luqmanul Hafiz Ahmad Fairul · https://luqkun.github.io · All rights reserved (see LICENSE). */
/* Security toolbox logic: encoders, MD5, JWT decoding, hash identification, password and
   passphrase generation, CVSS 3.1 scoring and the spot-the-vulnerability snippets.
   No DOM and no network: it all runs in the visitor's browser, and Node can test it. */
(()=>{'use strict';
const T={};
const TE=new TextEncoder();
const fail=m=>{const e=new Error(m);e.name='ToolError';return e};
const bytes=x=>typeof x==='string'?TE.encode(x):x instanceof Uint8Array?x:new Uint8Array(x);
T.utf8=s=>TE.encode(s);
T.text=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
/* readable text, or null when the bytes are binary */
T.asText=b=>{let s;try{s=T.text(b)}catch(e){return null}return /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s)?null:s};

/* ---------- encoders ---------- */
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
T.b64=(x,url=false)=>{const b=bytes(x);let s='';
  for(let i=0;i<b.length;i+=3){const n=b[i]<<16|(b[i+1]??0)<<8|(b[i+2]??0);
    s+=A64[n>>18&63]+A64[n>>12&63]+(i+1<b.length?A64[n>>6&63]:'=')+(i+2<b.length?A64[n&63]:'=')}
  return url?s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):s};
T.unb64=s=>{let t=String(s).replace(/\s+/g,'');
  const bad=t.match(/[^A-Za-z0-9+/=_-]/);if(bad)throw fail(`Not Base64: “${bad[0]}” isn't in the Base64 alphabet.`);
  t=t.replace(/-/g,'+').replace(/_/g,'/');
  const p=t.indexOf('=');if(p>=0&&!/^=+$/.test(t.slice(p)))throw fail('Not Base64: “=” padding can only come at the end.');
  t=t.replace(/=+$/,'');if(t.length%4===1)throw fail('Not Base64: the length is one character off.');
  const out=new Uint8Array(t.length*3>>2);let j=0,acc=0,n=0;
  for(const ch of t){acc=(acc<<6|A64.indexOf(ch))&0x3fff;n+=6;if(n>=8){n-=8;out[j++]=acc>>n&255}}
  return out};
T.hex=(x,sep='')=>Array.from(bytes(x),v=>v.toString(16).padStart(2,'0')).join(sep);
T.unhex=s=>{const t=String(s).trim().replace(/\\x|0x|[\s:,-]/gi,'');
  const bad=t.match(/[^0-9a-f]/i);if(bad)throw fail(`Not hex: “${bad[0]}” isn't a hex digit.`);
  if(t.length%2)throw fail('Not hex: there is an odd number of digits.');
  return Uint8Array.from(t.match(/../g)||[],h=>parseInt(h,16))};
T.url=s=>{try{return encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase())}catch(e){throw fail('The text contains a broken Unicode character.')}};
T.unurl=s=>{try{return decodeURIComponent(String(s).replace(/\+/g,'%20'))}catch(e){throw fail('Not valid URL encoding: each % needs two hex digits that form valid UTF-8.')}};
T.html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NAMED={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',copy:'©',reg:'®',trade:'™',hellip:'…',mdash:'—',ndash:'–',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”',laquo:'«',raquo:'»',bull:'•',middot:'·',deg:'°',plusmn:'±',times:'×',divide:'÷',euro:'€',pound:'£',yen:'¥',cent:'¢',sect:'§',para:'¶',micro:'µ',iexcl:'¡',iquest:'¿',larr:'←',rarr:'→',uarr:'↑',darr:'↓',
  Tab:'\t',NewLine:'\n',excl:'!',num:'#',dollar:'$',percnt:'%',lpar:'(',rpar:')',ast:'*',plus:'+',comma:',',period:'.',sol:'/',colon:':',semi:';',equals:'=',quest:'?',commat:'@',lsqb:'[',bsol:'\\',rsqb:']',Hat:'^',lowbar:'_',grave:'`',lcub:'{',verbar:'|',rcub:'}'};
const LEGACY=new Set(['amp','lt','gt','quot','nbsp','copy','reg']);
const cp=n=>n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'�';
T.unhtml=s=>String(s).replace(/&(?:#(\d{1,8})|#[xX]([0-9a-fA-F]{1,7})|([A-Za-z][A-Za-z0-9]{1,31}))(;?)/g,(m,d,h,n,semi)=>{
  if(d)return cp(+d);if(h)return cp(parseInt(h,16));
  const v=NAMED[n]??(/^(AMP|LT|GT|QUOT)$/.test(n)?NAMED[n.toLowerCase()]:undefined);
  return v!==undefined&&(semi||LEGACY.has(n))?v:m});
T.bin=x=>Array.from(bytes(x),v=>v.toString(2).padStart(8,'0')).join(' ');
T.unbin=s=>{const t=String(s).replace(/[\s,]+/g,'');if(/[^01]/.test(t))throw fail('Not binary: use only 0 and 1.');
  if(t.length%8)throw fail('Not binary: it needs whole bytes of 8 bits.');return Uint8Array.from(t.match(/.{8}/g)||[],x=>parseInt(x,2))};
T.rot13=s=>String(s).replace(/[a-z]/gi,c=>{const a=c<='Z'?65:97;return String.fromCharCode(a+(c.charCodeAt(0)-a+13)%26)});
T.CODECS={
  b64:{n:'Base64',enc:s=>T.b64(s),dec:T.unb64},
  b64url:{n:'Base64URL',enc:s=>T.b64(s,true),dec:T.unb64},
  url:{n:'URL',enc:T.url,dec:T.unurl},
  hex:{n:'Hex',enc:s=>T.hex(s),dec:T.unhex},
  html:{n:'HTML',enc:T.html,dec:T.unhtml},
  bin:{n:'Binary',enc:s=>T.bin(s),dec:T.unbin},
  rot13:{n:'ROT13',enc:T.rot13,dec:T.rot13}};
/* → {text, bytes?, binary?}; binary output is shown as spaced hex */
T.convert=(id,dir,input)=>{const c=T.CODECS[id];if(!c)throw fail('Unknown format.');
  const r=(dir==='dec'?c.dec:c.enc)(input);if(typeof r==='string')return{text:r};
  const t=T.asText(r);return t===null?{text:T.hex(r,' '),bytes:r.length,binary:true}:{text:t,bytes:r.length}};

/* ---------- MD5 (RFC 1321); the SHA family comes from Web Crypto ---------- */
const MK=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*2**32)|0);
const MR=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
T.md5=x=>{const b=bytes(x), n=b.length, X=new Int32Array(16);let a=0x67452301,bb=0xefcdab89|0,c=0x98badcfe|0,d=0x10325476;
  const block=(s,o)=>{for(let k=0;k<16;k++){const p=o+k*4;X[k]=s[p]|s[p+1]<<8|s[p+2]<<16|s[p+3]<<24}
    let A=a,B=bb,C=c,D=d;
    for(let j=0;j<64;j++){let f,g;const r=j>>4;
      if(r===0){f=B&C|~B&D;g=j}else if(r===1){f=D&B|~D&C;g=5*j+1&15}else if(r===2){f=B^C^D;g=3*j+5&15}else{f=C^(B|~D);g=7*j&15}
      const t=D;D=C;C=B;const sum=A+f+MK[j]+X[g]|0, sh=MR[r*4+(j&3)];B=B+(sum<<sh|sum>>>32-sh)|0;A=t}
    a=a+A|0;bb=bb+B|0;c=c+C|0;d=d+D|0};
  const full=n&~63;for(let o=0;o<full;o+=64)block(b,o);
  const tail=new Uint8Array(n-full<56?64:128);tail.set(b.subarray(full));tail[n-full]=0x80;
  const L=tail.length, lo=n*8>>>0, hi=Math.floor(n/0x20000000);
  for(let i=0;i<4;i++){tail[L-8+i]=lo>>>8*i&255;tail[L-4+i]=hi>>>8*i&255}
  block(tail,0);if(L===128)block(tail,64);
  return [a,bb,c,d].map(v=>[0,8,16,24].map(s=>(v>>>s&255).toString(16).padStart(2,'0')).join('')).join('')};
T.sha=async(alg,x)=>{if(!globalThis.crypto?.subtle)throw fail('This browser only allows SHA hashing on secure (https) pages.');
  return T.hex(new Uint8Array(await crypto.subtle.digest(alg,bytes(x))))};
T.ALGS=['MD5','SHA-1','SHA-256','SHA-384','SHA-512'];
T.hashAll=async x=>{const b=bytes(x), r={MD5:T.md5(b)};for(const a of T.ALGS.slice(1))r[a]=await T.sha(a,b);return r};

/* ---------- time ---------- */
T.rel=s=>{const a=Math.abs(s);for(const [n,u] of [[31536000,'year'],[2592000,'month'],[86400,'day'],[3600,'hour'],[60,'minute'],[1,'second']])
  if(a>=n){const k=Math.floor(a/n), t=k+' '+u+(k>1?'s':'');return s<0?t+' ago':'in '+t}return'just now'};
T.utc=sec=>{const d=new Date(sec*1000);return isNaN(d)?'not a valid date':d.toISOString().replace('T',' ').replace(/\.\d+Z$/,' UTC')};

/* ---------- JSON Web Tokens ---------- */
const SENSITIVE=/^(?:pass(?:word)?|passwd|pwd|secret|client[_-]?secret|api[_-]?key|ssn|credit[_-]?card|card[_-]?number|cvv|private[_-]?key)$/i;
const keysOf=(o,d=0)=>!o||typeof o!=='object'||d>4?[]:Object.entries(o).flatMap(([k,v])=>[k,...keysOf(v,d+1)]);
T.jwt=(tok,now=Date.now()/1000)=>{const t=String(tok).trim().replace(/^Bearer\s+/i,''), p=t.split('.');
  if(p.length===5)throw fail('This is an encrypted token (JWE, five parts). Only the holder of the key can read it.');
  if(p.length!==3)throw fail(`A JWT has three parts separated by dots. This has ${p.length}.`);
  const part=(s,name)=>{if(!s)throw fail(`The ${name} part is empty.`);let b,txt;
    try{b=T.unb64(s)}catch(e){throw fail(`The ${name} isn't valid Base64URL.`)}
    try{txt=T.text(b)}catch(e){throw fail(`The ${name} isn't text.`)}
    try{return{json:JSON.parse(txt),txt}}catch(e){if(name==='header')throw fail('The header isn\'t JSON.');return{json:null,txt}}};
  const H=part(p[0],'header'), P=part(p[1],'payload'), h=H.json;
  if(!h||typeof h!=='object'||Array.isArray(h))throw fail('The header must be a JSON object.');
  const alg=typeof h.alg==='string'?h.alg:'', notes=[], note=(l,x)=>notes.push({l,t:x}), pl=P.json&&typeof P.json==='object'&&!Array.isArray(P.json)?P.json:null;
  if(!alg)note('bad','The header has no alg, so there is no stated way to check the signature.');
  else if(alg.toLowerCase()==='none')note('bad','alg is “none”: the token isn\'t signed. A server that accepts it lets anyone forge any claim.');
  else if(/^HS(256|384|512)$/.test(alg))note('info',`${alg} uses a shared secret (HMAC). Anyone who knows the secret can create valid tokens, and a weak secret can be cracked offline from this one token (hashcat mode 16500).`);
  else if(/^(RS|PS|ES)(256|384|512)$|^EdDSA$|^ES256K$/.test(alg))note('ok',`${alg} is a public-key signature: servers check it with the issuer's public key. They should also pin the expected algorithm, so nobody can switch it to HS256 and sign with that public key (algorithm confusion).`);
  else note('warn',`“${alg}” isn't a standard JWS algorithm.`);
  if(alg&&alg.toLowerCase()!=='none'&&!p[2])note('warn','The signature part is empty.');
  ['jku','x5u','jwk'].filter(k=>k in h).forEach(k=>note('warn',`The header carries “${k}”, which points to its own signing key. Servers must ignore it or check it against an allowlist, or an attacker can sign with a key they control.`));
  if(typeof h.kid==='string'&&/\.\.|[/\\'";]/.test(h.kid))note('warn','The kid looks like a file path or a query. If the server uses it to find the key, it must treat it as untrusted input.');
  if(/[+/=]/.test(p[0]+p[1]))note('warn','It uses standard Base64 characters (+ / =). JWTs should use Base64URL.');
  const times=[];
  if(!pl)note('info','The payload isn\'t a JSON object, so it is shown as text.');
  else{for(const k of ['iat','nbf','exp']){const v=pl[k];if(v===undefined)continue;
      if(typeof v!=='number'||!isFinite(v)){note('warn',`${k} should be a number of seconds since 1970.`);continue}
      times.push({k,v,utc:T.utc(v),rel:T.rel(v-now)})}
    const exp=pl.exp,iat=pl.iat,nbf=pl.nbf;
    if(typeof exp!=='number')note('warn','No exp claim, so the token never expires on its own.');
    else if(exp<now)note('warn',`Expired ${T.rel(exp-now)}.`);
    else note('ok',`Expires ${T.rel(exp-now)}.`);
    if(typeof nbf==='number'&&nbf>now)note('warn',`Not valid until ${T.utc(nbf)}.`);
    if(typeof iat==='number'&&iat>now+300)note('warn','Issued in the future: a clock problem, or a hand-made token.');
    if(typeof exp==='number'&&typeof iat==='number'&&exp-iat>86400)note('info',`It stays valid for ${T.rel(exp-iat).replace(/^in /,'')}. Access tokens usually last minutes or hours.`);
    const sk=keysOf(pl).find(k=>SENSITIVE.test(k));if(sk)note('bad',`The payload has a “${sk}” field. Payloads are only encoded, not encrypted, so anyone holding the token can read it.`)}
  return{header:h,payload:pl,payloadText:P.txt,alg,parts:p,notes,times}};
T.jwtVerify=async(tok,secret)=>{const j=T.jwt(tok), m=/^HS(256|384|512)$/.exec(j.alg);
  if(!m)throw fail('Only HS256, HS384 and HS512 tokens can be checked with a secret.');
  if(!secret)throw fail('Type the secret first.');
  if(!globalThis.crypto?.subtle)throw fail('This browser only allows HMAC on secure (https) pages.');
  const key=await crypto.subtle.importKey('raw',T.utf8(secret),{name:'HMAC',hash:'SHA-'+m[1]},false,['sign']);
  const sig=new Uint8Array(await crypto.subtle.sign('HMAC',key,T.utf8(j.parts[0]+'.'+j.parts[1])));
  let got;try{got=T.unb64(j.parts[2])}catch(e){return false}
  return got.length===sig.length&&got.every((v,i)=>v===sig[i])};

/* ---------- hash identifier ---------- */
/* k: slow | legacy | fast | weak | capture | check | info. m: hashcat mode where it is stable across versions. */
T.KINDS={slow:'Slow password hash',legacy:'Older password hash',fast:'Fast hash',weak:'Weak for passwords',capture:'Captured login',check:'Checksum',info:'Not a hash'};
T.KIND_NOTE={slow:'Built for storing passwords: salted and deliberately slow.',legacy:'Salted and iterated, but GPUs crack it far faster than bcrypt, scrypt or Argon2.',fast:'Fine for checksums. Unsafe for passwords: a GPU tries billions a second.',weak:'Unsalted or too fast. Treat passwords stored this way as recoverable.',capture:'Taken from network traffic or a directory service and cracked offline.',check:'Catches accidental changes only. Anyone can forge a match.',info:''};
const IT='./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const num=n=>Number(n).toLocaleString('en-US');
const KIB=m=>m%1024?num(m)+' KiB':num(m/1024)+' MiB';
const pbk=(alg,it)=>{const min={sha256:600000,sha1:1300000,sha512:210000}[alg];return it&&min&&it<min?`Under OWASP's ${num(min)} iterations for PBKDF2-HMAC-${alg.toUpperCase()}.`:''};
const ID=[
  [/^\$2([abxy]?)\$(\d\d)\$[./A-Za-z0-9]{53}$/,m=>[{n:'bcrypt',k:'slow',m:3200,d:`Cost ${+m[2]}: 2^${+m[2]} = ${num(2**m[2])} rounds.`,w:+m[2]<10?'Cost under 10. OWASP suggests 10 or more.':''}]],
  [/^\$wp\$2[aby]\$(\d\d)\$[./A-Za-z0-9]{53}$/,m=>[{n:'WordPress bcrypt (6.8 and later)',k:'slow',d:`Cost ${+m[1]}, on a pre-hashed password.`}]],
  [/^bcrypt(_sha256)?\$\$2[aby]\$(\d\d)\$[./A-Za-z0-9]{53}$/,m=>[{n:'Django bcrypt'+(m[1]?'_sha256':''),k:'slow',d:`Cost ${+m[2]}.`}]],
  [/^(argon2\$|\$)argon2(id|i|d)\$v=(\d+)\$m=(\d+),t=(\d+),p=(\d+)\$[A-Za-z0-9+/]+\$[A-Za-z0-9+/]+$/,m=>{const [,pre,v,,mem,t,p]=m, w=[];
    if(v!=='id')w.push('argon2id is the recommended variant.');if(+mem*+t<35840)w.push('Below OWASP\'s minimum (19 MiB with 2 iterations, or an equivalent).');
    return[{n:(pre==='$'?'Argon2':'Django Argon2')+v,k:'slow',m:pre==='$'?34000:null,d:`${KIB(+mem)} of memory, ${t} iteration${t==='1'?'':'s'}, ${p} lane${p==='1'?'':'s'}.`,w:w.join(' ')}]}],
  [/^SCRYPT:(\d+):(\d+):(\d+):[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/,m=>[{n:'scrypt',k:'slow',m:8900,d:`N=${num(m[1])}, r=${m[2]}, p=${m[3]}.`}]],
  [/^scrypt:(\d+):(\d+):(\d+)\$[^$]+\$[0-9a-f]+$/,m=>[{n:'Werkzeug scrypt (Flask)',k:'slow',d:`N=${num(m[1])}, r=${m[2]}, p=${m[3]}.`}]],
  [/^\$y\$[./A-Za-z0-9]+\$[./A-Za-z0-9]*\$[./A-Za-z0-9]{43}$/,()=>[{n:'yescrypt',k:'slow',d:'The /etc/shadow default on recent Debian, Ubuntu and Fedora.'}]],
  [/^pbkdf2:(sha256|sha512|sha1)(?::(\d+))?\$[^$]+\$[0-9a-f]+$/,m=>[{n:`Werkzeug PBKDF2-HMAC-${m[1].toUpperCase()} (Flask)`,k:'slow',d:m[2]?`${num(m[2])} iterations.`:'Iterations not stated (an old Werkzeug default).',w:pbk(m[1],+m[2])}]],
  [/^pbkdf2_(sha256|sha1)\$(\d+)\$[^$]+\$[A-Za-z0-9+/]+={0,2}$/,m=>[{n:`Django PBKDF2-HMAC-${m[1].toUpperCase()}`,k:'slow',d:`${num(m[2])} iterations.`,w:pbk(m[1],+m[2])}]],
  [/^\$pbkdf2(-sha256|-sha512)?\$(\d+)\$[./A-Za-z0-9]+\$[./A-Za-z0-9]+$/,m=>{const a=(m[1]||'-sha1').slice(1);return[{n:`passlib PBKDF2-HMAC-${a.toUpperCase()}`,k:'slow',d:`${num(m[2])} iterations.`,w:pbk(a,+m[2])}]}],
  [/^(sha1|sha256|sha512|md5):(\d+):[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/,m=>[{n:`PBKDF2-HMAC-${m[1].toUpperCase()}`,k:'slow',d:`${num(m[2])} iterations.`,w:pbk(m[1],+m[2])}]],
  [/^\{PKCS5S2\}[A-Za-z0-9+/]{64}$/,()=>[{n:'Atlassian PBKDF2-HMAC-SHA1',k:'legacy',d:'10,000 iterations.'}]],
  [/^SCRAM-SHA-256\$(\d+):[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/,m=>[{n:'PostgreSQL SCRAM-SHA-256',k:'legacy',d:`PBKDF2 with ${num(m[1])} iterations.`}]],
  [/^\$6\$(?:rounds=(\d+)\$)?[^$]{0,16}\$[./A-Za-z0-9]{86}$/,m=>[{n:'sha512crypt',k:'legacy',m:1800,d:`${num(m[1]||5000)} rounds of salted SHA-512. Common in /etc/shadow.`}]],
  [/^\$5\$(?:rounds=(\d+)\$)?[^$]{0,16}\$[./A-Za-z0-9]{43}$/,m=>[{n:'sha256crypt',k:'legacy',m:7400,d:`${num(m[1]||5000)} rounds of salted SHA-256.`}]],
  [/^\$1\$[^$]{0,8}\$[./A-Za-z0-9]{22}$/,()=>[{n:'md5crypt',k:'weak',m:500,d:'1,000 rounds of MD5. Old Linux systems and Cisco IOS type 5.'}]],
  [/^\$apr1\$[^$]{0,8}\$[./A-Za-z0-9]{22}$/,()=>[{n:'Apache apr1 (MD5)',k:'weak',m:1600,d:'From .htpasswd files: 1,000 rounds of MD5.'}]],
  [/^\$([PH])\$([./0-9A-Za-z])[./0-9A-Za-z]{30}$/,m=>{const i=IT.indexOf(m[2]);return[{n:'phpass',k:'legacy',m:400,d:`2^${i} = ${num(2**i)} rounds of MD5. ${m[1]==='P'?'WordPress before 6.8':'phpBB 3'}.`}]}],
  [/^\$S\$[./0-9A-Za-z]{52}$/,()=>[{n:'Drupal 7',k:'legacy',d:'Iterated, salted SHA-512 (phpass style).'}]],
  [/^\*[0-9A-Fa-f]{40}$/,()=>[{n:'MySQL 4.1+ PASSWORD()',k:'weak',m:300,d:'SHA-1 of SHA-1, no salt. Drop the * before cracking.'}]],
  [/^0x0100[0-9A-Fa-f]{48}$/,()=>[{n:'Microsoft SQL Server 2005/2008',k:'weak',m:132,d:'Salted SHA-1.'}]],
  [/^0x0200[0-9A-Fa-f]{136}$/,()=>[{n:'Microsoft SQL Server 2012 and later',k:'weak',m:1731,d:'Salted SHA-512, one round.'}]],
  [/^md5[0-9a-f]{32}$/,()=>[{n:'PostgreSQL md5',k:'weak',m:12,d:'MD5 of the password plus the user name.'}]],
  [/^\{(SSHA512|SSHA256|SSHA|SHA)\}[A-Za-z0-9+/]+={0,2}$/i,m=>{const t=m[1].toUpperCase();return[{n:`LDAP {${t}}`,k:'weak',m:{SHA:101,SSHA:111,SSHA256:1411,SSHA512:1711}[t],d:t.startsWith('S')&&t!=='SHA'?'One round of salted SHA.':'One round of SHA-1, no salt.'}]}],
  [/^[^:\s]+:\d+:[0-9a-fA-F]{32}:[0-9a-fA-F]{32}:::$/,()=>[{n:'Windows SAM dump line (user:RID:LM:NTLM)',k:'weak',m:1000,d:'As printed by secretsdump or pwdump. The last hash is NTLM: crack it with mode 1000, or an attacker can pass it as it is (pass-the-hash).'}]],
  [/^[^:\s]+::[^:\s]*:[0-9a-fA-F]{16}:[0-9a-fA-F]{32}:[0-9a-fA-F]+$/,()=>[{n:'NetNTLMv2',k:'capture',m:5600,d:'A Windows challenge-response, for example caught by Responder. It can be cracked offline but not passed like an NTLM hash.'}]],
  [/^[^:\s]*::[^:\s]*:[0-9a-fA-F]{48}:[0-9a-fA-F]{48}:[0-9a-fA-F]{16}$/,()=>[{n:'NetNTLMv1',k:'capture',m:5500,d:'An old Windows challenge-response. Weak enough to crack quickly.'}]],
  [/^\$krb5tgs\$(23|17|18)\$/,m=>[{n:`Kerberos TGS-REP (${m[1]==='23'?'RC4':'AES'})`,k:'capture',m:{23:13100,17:19600,18:19700}[m[1]],d:'A service ticket from Kerberoasting. Cracking it reveals the service account\'s password.'}]],
  [/^\$krb5asrep\$23\$/,()=>[{n:'Kerberos AS-REP (RC4)',k:'capture',m:18200,d:'From AS-REP roasting: an account with Kerberos pre-authentication turned off.'}]],
  [/^WPA\*0[12]\*/,()=>[{n:'WPA/WPA2 handshake or PMKID',k:'capture',m:22000,d:'Wi-Fi capture in hcxtools format.'}]],
  [/^\$BLAKE2\$[0-9a-f]{128}$/,()=>[{n:'BLAKE2b-512',k:'fast',m:600,d:''}]],
  [/^(?:Bearer\s+)?eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*$/,()=>[{n:'JSON Web Token',k:'info',d:'A signed token, not a hash. Decode it in the JWT tab. hashcat mode 16500 can brute-force a weak HS256 secret.'}]],
  [/^[0-9a-f]{8}-[0-9a-f]{4}-([1-8])[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,m=>[{n:`UUID, version ${m[1]}`,k:'info',d:'A unique ID, not a hash.'}]]
];
const HEX={8:[['CRC32','check',11500],['Adler-32','check']],16:[['MySQL 3.x (OLD_PASSWORD)','weak',200],['LM, one half','weak',3000]],
  32:[['MD5','fast',0],['NTLM','weak',1000,'Windows password hash: MD4 of the password, no salt.'],['MD4','fast',900]],
  40:[['SHA-1','fast',100],['RIPEMD-160','fast',6000],['MySQL 4.1+ without the *','weak',300]],
  56:[['SHA-224','fast',1300],['SHA3-224','fast',17300]],64:[['SHA-256','fast',1400],['SHA3-256','fast',17400],['Keccak-256','fast',17800]],
  96:[['SHA-384','fast',10800],['SHA3-384','fast',17500]],128:[['SHA-512','fast',1700],['SHA3-512','fast',17600],['Whirlpool','fast',6100]]};
const B64D={16:'MD5 or NTLM',20:'SHA-1',32:'SHA-256',48:'SHA-384',64:'SHA-512'};
const SALTED={32:['MD5',[[10,'md5($pass.$salt)'],[20,'md5($salt.$pass)']]],40:['SHA-1',[[110,'sha1($pass.$salt)'],[120,'sha1($salt.$pass)']]],64:['SHA-256',[[1410,'sha256($pass.$salt)'],[1420,'sha256($salt.$pass)']]]};
/* unsalted hashes of a few famous passwords: shows why salts matter */
const KNOWN={};
[['MD5','d41d8cd98f00b204e9800998ecf8427e 5f4dcc3b5aa765d61d8327deb882cf99 e10adc3949ba59abbe56e057f20f883e 21232f297a57a5a743894a0e4a801fc3 2ab96390c7dbe3439de74d0c9b0b1767'],
 ['SHA-1','da39a3ee5e6b4b0d3255bfef95601890afd80709 5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8 7c4a8d09ca3762af61e59520943dc26494f8941b d033e22ae348aeb5660fc2140aec35850c4da997 f3bbbd66a63d4bf1747940578ec3d0103530e21d'],
 ['SHA-256','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8 8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92 8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918 f52fbd32b2b3b86ff88ef6c490628285f482af15ddcb29541f94bcf526a3f6c7'],
 ['NTLM','31d6cfe0d16ae931b73c59d7e0c089c0 8846f7eaee8fb117ad06bdd830b7586c 32ed87bdb5fdc5e9cba88547376818d4 209c6174da490caeb422f3fa5a7ae634 6608e4bc7b2b7a5f77ce3573570775af']]
  .forEach(([alg,hs])=>hs.split(' ').forEach((h,i)=>{KNOWN[h]=[alg,['','password','123456','admin','hunter2'][i]]}));
T.known=h=>KNOWN[String(h).trim().toLowerCase()]||null;
T.hashId=s=>{let t=String(s).trim().split(/\r?\n/)[0].trim();if(!t)return[];
  const c=/^\{CRYPT\}(.+)$/i.exec(t);if(c)return T.hashId(c[1]).map(x=>({...x,n:x.n+' (LDAP {CRYPT})'}));
  for(const [re,f] of ID){const m=re.exec(t);if(m)return f(m).map(x=>({m:null,w:'',d:'',...x,strong:true}))}
  if(/^[0-9a-f]+$/i.test(t)&&HEX[t.length]){let L=HEX[t.length].map(([n,k,m,d])=>({n,k,m:m??null,d:d||'',w:''}));
    if(t.length===32&&/aad3b435b51404ee/i.test(t))L.unshift({n:'LM',k:'weak',m:3000,d:'Contains the LM hash of an empty half (aad3b435b51404ee), so it is almost certainly LM.',w:''});
    return L.map(x=>({...x,strong:t.length>=32}))}
  const sm=/^([0-9a-f]+):(.+)$/i.exec(t);if(sm&&SALTED[sm[1].length]){const [a,M]=SALTED[sm[1].length];
    return M.map(([m,n])=>({n:`Salted ${a}: ${n}`,k:'weak',m,d:'hash:salt, one round. Too fast for passwords.',w:'',strong:true}))}
  const b=/^[A-Za-z0-9+/]+={0,2}$/.test(t)&&t.length%4===0?(()=>{try{return T.unb64(t)}catch(e){return null}})():null;
  if(b&&B64D[b.length])return[{n:`Base64 of a ${b.length}-byte digest (${B64D[b.length]})`,k:'fast',m:null,d:`Hex: ${T.hex(b)}`,w:'',strong:false}];
  if(t.length===13&&/^[./A-Za-z0-9]{13}$/.test(t)&&/[./0-9]/.test(t))return[{n:'DES crypt, possibly',k:'weak',m:1500,d:'Very old Unix format: only the first 8 characters of the password count.',w:'',strong:false}];
  return[]};

/* ---------- random passwords and passphrases ---------- */
const rnd32=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
T.randInt=n=>{const lim=2**32-2**32%n;let x;do x=rnd32();while(x>=lim);return x%n};
T.SETS={lower:'abcdefghijklmnopqrstuvwxyz',upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',digits:'0123456789',symbols:'!#$%&*+-=?@^_~'};
T.LOOKALIKE='Il1O0o';
const log2big=n=>{if(n<=0n)return 0;const l=n.toString(2).length;return l<=53?Math.log2(Number(n)):l-53+Math.log2(Number(n>>BigInt(l-53)))};
/* exact count of strings that use every chosen set at least once (inclusion-exclusion) */
T.passBits=(sets,len)=>{const k=sets.length;let tot=0n;
  for(let mask=0;mask<1<<k;mask++){let size=0,on=0;for(let i=0;i<k;i++)if(mask>>i&1){size+=sets[i].length;on++}
    const term=BigInt(size)**BigInt(len);tot+=(k-on)%2?-term:term}
  return log2big(tot)};
T.genPass=(o={})=>{const len=Math.round(o.len??20), keys=['lower','upper','digits','symbols'].filter(k=>o[k]??true);
  const sets=keys.map(k=>o.similar?[...T.SETS[k]].filter(c=>!T.LOOKALIKE.includes(c)).join(''):T.SETS[k]);
  if(!sets.length)throw fail('Pick at least one kind of character.');
  if(!(len>=4&&len<=128))throw fail('Length must be between 4 and 128.');
  if(len<sets.length)throw fail('Too short to fit one of each kind.');
  const all=sets.join('');let pw;
  do{pw='';for(let i=0;i<len;i++)pw+=all[T.randInt(all.length)]}while(!sets.every(s=>[...pw].some(c=>s.includes(c))));
  return{pw,bits:T.passBits(sets,len)}};
T.genPhrase=(words,o={})=>{if(!words||words.length<2)throw fail('The wordlist isn\'t loaded.');
  const n=Math.round(o.n??6), sep=o.sep??'-';if(!(n>=3&&n<=12))throw fail('Use between 3 and 12 words.');
  const W=[];for(let i=0;i<n;i++){const w=words[T.randInt(words.length)];W.push(o.cap?w[0].toUpperCase()+w.slice(1):w)}
  let bits=n*Math.log2(words.length);
  if(o.digit){const i=T.randInt(n);W[i]+=T.randInt(10);bits+=Math.log2(10*n)}
  return{pw:W.join(sep),bits}};

/* ---------- CVSS 3.1 base score ---------- */
const CW={AV:{N:.85,A:.62,L:.55,P:.2},AC:{L:.77,H:.44},PR:{N:.85,L:.62,H:.27},UI:{N:.85,R:.62},S:{U:0,C:1},C:{H:.56,L:.22,N:0},I:{H:.56,L:.22,N:0},A:{H:.56,L:.22,N:0}};
T.CVSS_KEYS=['AV','AC','PR','UI','S','C','I','A'];
const OTHER=new Set(['E','RL','RC','CR','IR','AR','MAV','MAC','MPR','MUI','MS','MC','MI','MA']);
T.cvssRound=x=>{const i=Math.round(x*100000);return i%10000===0?i/100000:(Math.floor(i/10000)+1)/10};
T.severity=s=>s===0?'None':s<4?'Low':s<7?'Medium':s<9?'High':'Critical';
T.cvssParse=v=>{let s=String(v).trim(), ver='3.1';const pre=/^CVSS:(\d+\.\d+)\//i.exec(s);
  if(/(^|\/)Au:[MSN](\/|$)/i.test(s))throw fail('That looks like a CVSS v2 vector. This calculator scores CVSS 3.0 and 3.1.');
  if(pre){if(!/^3\.[01]$/.test(pre[1]))throw fail(`This calculator scores CVSS 3.0 and 3.1, not ${pre[1]}.`);ver=pre[1];s=s.slice(pre[0].length)}
  const m={}, ignored=[];
  for(const part of s.split('/')){if(!part)continue;const kv=part.split(':');
    if(kv.length!==2||!kv[1])throw fail(`“${part}” isn't a metric:value pair, like AV:N.`);
    const k=kv[0].toUpperCase(), val=kv[1].toUpperCase();
    if(CW[k]){if(k in m)throw fail(`${k} appears twice.`);if(!(val in CW[k]))throw fail(`${k} can't be ${val}. Use ${Object.keys(CW[k]).join(', ')}.`);m[k]=val}
    else if(OTHER.has(k))ignored.push(k);
    else throw fail(`“${kv[0]}” isn't a CVSS 3.1 metric.`)}
  const miss=T.CVSS_KEYS.filter(k=>!(k in m));if(miss.length)throw fail(`Missing ${miss.join(', ')}.`);
  return{m,ver,ignored}};
T.cvssScore=m=>{const ch=m.S==='C', iss=1-(1-CW.C[m.C])*(1-CW.I[m.I])*(1-CW.A[m.A]);
  const imp=ch?7.52*(iss-.029)-3.25*(iss-.02)**15:6.42*iss;
  const pr=ch&&m.PR!=='N'?{L:.68,H:.5}[m.PR]:CW.PR[m.PR];
  const ex=8.22*CW.AV[m.AV]*CW.AC[m.AC]*pr*CW.UI[m.UI];
  const base=imp<=0?0:T.cvssRound(Math.min((ch?1.08:1)*(imp+ex),10));
  return{base,impact:imp,expl:ex,sev:T.severity(base)}};
T.cvssVector=m=>'CVSS:3.1/'+T.CVSS_KEYS.map(k=>k+':'+m[k]).join('/');
T.CVSS_M=[
  ['AV','Attack vector',[['N','Network','Exploitable remotely, for example across the internet.'],['A','Adjacent','Needs the same local network, Bluetooth range or VPN segment.'],['L','Local','Needs local access, or a user to open a file.'],['P','Physical','Needs physical access to the device.']]],
  ['AC','Attack complexity',[['L','Low','Works every time, with no special conditions.'],['H','High','Depends on things the attacker can\'t control, such as a race or a secret value.']]],
  ['PR','Privileges required',[['N','None','No account needed.'],['L','Low','Needs an ordinary user account.'],['H','High','Needs admin-level access.']]],
  ['UI','User interaction',[['N','None','No victim has to do anything.'],['R','Required','A victim must do something, such as open a link or a file.']]],
  ['S','Scope',[['U','Unchanged','The damage stays inside the vulnerable component.'],['C','Changed','The damage reaches other components, for example from a web app into its visitors\' browsers.']]],
  ['C','Confidentiality',[['N','None','No data is exposed.'],['L','Low','Some data is exposed, but the attacker can\'t choose what.'],['H','High','All data in the component is exposed, or its most sensitive part.']]],
  ['I','Integrity',[['N','None','Nothing can be changed.'],['L','Low','Some data can be changed, with limited effect.'],['H','High','Anything can be changed, or the most important data can.']]],
  ['A','Availability',[['N','None','No effect on availability.'],['L','Low','Slower, or interrupted now and then.'],['H','High','The service can be shut down completely.']]]];
/* published NVD base vectors */
T.CVSS_EX=[['Log4Shell','CVE-2021-44228','AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H'],['Shellshock','CVE-2014-6271','AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'],
  ['EternalBlue','CVE-2017-0144','AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H'],['Follina','CVE-2022-30190','AV:L/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H'],
  ['Heartbleed','CVE-2014-0160','AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N'],['Dirty COW','CVE-2016-5195','AV:L/AC:H/PR:L/UI:N/S:U/C:H/I:H/A:H']];

/* ---------- what is this? ---------- */
T.detect=s=>{const t=String(s).trim();if(!t||t.length>20000)return null;
  if(/^(?:Bearer\s+)?eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(t))return'jwt';
  if(/^(?:CVSS:3\.[01]\/)?AV:[NALP]\/AC:[LH]\/PR:[NLH]\/UI:[NR]\/S:[UC]\/C:[NLH]\/I:[NLH]\/A:[NLH]\b/i.test(t))return'cvss';
  if(!/\s/.test(t)&&T.hashId(t).some(x=>x.strong&&x.k!=='info'))return'hash';
  const txt=f=>{try{const v=f();return typeof v==='string'?v:T.asText(v)}catch(e){return null}};
  const readable=v=>v!=null&&v!==t&&/[a-z]{2}/i.test(v)&&!/�/.test(v);
  if(/^[A-Za-z0-9+/_-]{8,}={0,2}$/.test(t)&&/[A-Z]/.test(t)&&/[a-z0-9]/.test(t)&&readable(txt(()=>T.unb64(t))))return'b64';
  if(/%[0-9a-f]{2}/i.test(t)&&readable(txt(()=>T.unurl(t))))return'url';
  if(/&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(t)&&T.unhtml(t)!==t)return'html';
  if(/^(?:0x)?(?:[0-9a-f]{2}[\s:]?){3,}$/i.test(t)&&readable(txt(()=>T.unhex(t))))return'hex';
  if(/^(?:[01]{8}\s?){2,}$/.test(t)&&readable(txt(()=>T.unbin(t))))return'bin';
  return null};

/* ---------- tiny syntax colouring for the snippets ---------- */
const KW={py:'def return if elif else not and or in is for while import from as with try except raise class lambda None True False pass',
  js:'const let var function return if else for of in new await async require class this null undefined true false typeof throw',
  php:'function return if else echo new null true false foreach as require isset'};
const KWS={};for(const l in KW)KWS[l]=new Set(KW[l].split(' '));
/* → [[class, text], …]; classes: k keyword, s string, c comment, n number, f function call, v variable or decorator */
const REST=/|((?:[rbfRBF]{1,2})?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|`(?:\\.|[^`\\])*`)|(<\?php|\$[A-Za-z_]\w*|@[A-Za-z_][\w.]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+|.)/.source;
const RX={py:new RegExp('(#.*$)'+REST,'g'),php:new RegExp('((?:\\/\\/|#).*$)'+REST,'g'),js:new RegExp('(\\/\\/.*$)'+REST,'g')};
T.tokens=(line,lang)=>{const out=[], re=RX[lang]||RX.js, kw=KWS[lang]||KWS.js;re.lastIndex=0;let m;
  while((m=re.exec(line))){const [x,c,s,v,n,f,w]=m;
    const k=c?'c':s?'s':v?(x==='<?php'?'k':'v'):n?'n':f?(kw.has(f)?'k':'f'):w?(kw.has(w)?'k':''):'';
    if(out.length&&out[out.length-1][0]===k)out[out.length-1][1]+=x;else out.push([k,x])}
  return out};

/* ---------- spot the vulnerability ---------- */
T.CWE={22:'Path traversal',78:'OS command injection',79:'Cross-site scripting (XSS)',89:'SQL injection',94:'Code injection',287:'Improper authentication',347:'Missing signature check',352:'Cross-site request forgery (CSRF)',502:'Insecure deserialization',601:'Open redirect',639:'Insecure direct object reference (IDOR)',798:'Hard-coded credentials',916:'Weak password hashing',918:'Server-side request forgery (SSRF)'};
T.OWASP={22:'A01:2021 Broken Access Control',601:'A01:2021 Broken Access Control',639:'A01:2021 Broken Access Control',916:'A02:2021 Cryptographic Failures',347:'A02:2021 Cryptographic Failures',89:'A03:2021 Injection',79:'A03:2021 Injection',78:'A03:2021 Injection',94:'A03:2021 Injection',798:'A07:2021 Identification and Authentication Failures',502:'A08:2021 Software and Data Integrity Failures',918:'A10:2021 Server-Side Request Forgery'};
/* PyVuln Detector, the final-year project, is being built to flag these five */
T.PYVULN=new Set([22,79,94,601,918]);
/* bad: line numbers (1-based), first one is where the input turns dangerous; fix: replace lines from..to with add */
T.SPOT=[
  {id:'sqli',lang:'py',ctx:'Python · Flask',cwe:89,opts:[78,79,22],bad:[4,5],code:[
    '@app.route("/user")','def user():','    name = request.args.get("name", "")','    sql = f"SELECT id, email FROM users WHERE name = \'{name}\'"','    row = db.execute(sql).fetchone()','    return jsonify(dict(row) if row else {})'],
    why:'The f-string pastes the name into the SQL text, so input like \' OR \'1\'=\'1 rewrites the query itself. Pass it as a parameter instead, and the database treats it only as data.',
    fix:{from:4,to:5,add:['    row = db.execute(','        "SELECT id, email FROM users WHERE name = ?", (name,)','    ).fetchone()']}},
  {id:'xss',lang:'js',ctx:'JavaScript · browser',cwe:79,opts:[94,601,89],bad:[4],code:[
    'const params = new URLSearchParams(location.search);','const name = params.get("name") || "guest";','const box = document.querySelector("#greeting");','box.innerHTML = `Welcome back, ${name}!`;'],
    why:'innerHTML parses the name as HTML, so ?name=<img src=x onerror=alert(1)> runs script in the visitor\'s session (DOM-based XSS). textContent shows the same text without running anything.',
    fix:{from:4,to:4,add:['box.textContent = `Welcome back, ${name}!`;']}},
  {id:'traversal',lang:'py',ctx:'Python · Flask',cwe:22,opts:[918,601,639],bad:[6],code:[
    'REPORTS = "/srv/app/reports"','','@app.route("/download")','def download():','    name = request.args.get("file", "")','    return send_file(os.path.join(REPORTS, name))'],
    why:'A name like ../../etc/passwd climbs out of the reports folder, and os.path.join drops the folder completely when the name is an absolute path. send_from_directory refuses any path that leaves the folder.',
    fix:{from:6,to:6,add:['    return send_from_directory(REPORTS, name)']}},
  {id:'cmdi',lang:'py',ctx:'Python · Flask',cwe:78,opts:[94,89,22],bad:[4],code:[
    '@app.route("/ping")','def ping():','    host = request.args.get("host", "")','    out = subprocess.run(f"ping -c 1 {host}", shell=True,','                         capture_output=True, text=True)','    return out.stdout'],
    why:'With shell=True the whole string goes to a shell, so host=8.8.8.8; cat /etc/passwd runs a second command. Pass a list of arguments with no shell, and check that the host really is a host name.',
    fix:{from:4,to:5,add:['    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9.-]{0,252}", host):','        abort(400)','    out = subprocess.run(["ping", "-c", "1", host],','                         capture_output=True, text=True)']}},
  {id:'redirect',lang:'py',ctx:'Python · Flask',cwe:601,opts:[918,79,22],bad:[7],code:[
    '@app.route("/login", methods=["POST"])','def login():','    user = check_login(request.form["email"], request.form["password"])','    if user is None:','        return render_template("login.html", error="Login failed"), 401','    login_user(user)','    return redirect(request.args.get("next", "/"))'],
    why:'After a real login, next can send the user to any site, such as a look-alike page that asks for the password again. Only follow paths on your own site.',
    fix:{from:7,to:7,add:['    target = request.args.get("next", "/")','    if not target.startswith("/") or target.startswith(("//", "/\\\\")):','        target = "/"','    return redirect(target)']}},
  {id:'ssrf',lang:'py',ctx:'Python · Flask',cwe:918,opts:[601,22,78],bad:[4],code:[
    '@app.route("/preview")','def preview():','    url = request.args.get("url", "")','    page = requests.get(url, timeout=5)','    return {"title": find_title(page.text)}'],
    why:'The server fetches any address it is given, including internal ones such as http://169.254.169.254/ (cloud metadata) or http://localhost:8080/admin. Allow only the hosts you mean to fetch, and don\'t follow redirects.',
    fix:{from:4,to:4,add:['    parts = urlparse(url)','    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS:','        abort(400)','    page = requests.get(url, timeout=5, allow_redirects=False)']}},
  {id:'eval',lang:'py',ctx:'Python · Flask',cwe:94,opts:[78,502,89],bad:[4],code:[
    '@app.route("/items")','def items():','    raw = request.args.get("filters", "{}")','    filters = eval(raw)','    return jsonify(search_items(**filters))'],
    why:'eval runs the text as Python, so filters=__import__("os").system("id") executes commands on the server. That makes it code injection: the input becomes code. The filters are meant to be data, so parse them as JSON.',
    fix:{from:4,to:4,add:['    filters = json.loads(raw)']}},
  {id:'md5',lang:'php',ctx:'PHP · PDO',cwe:916,opts:[89,798,79],bad:[3],code:[
    '<?php','$email = $_POST[\'email\'];','$hash = md5($_POST[\'password\']);','$stmt = $pdo->prepare(\'INSERT INTO users (email, pass) VALUES (?, ?)\');','$stmt->execute([$email, $hash]);'],
    why:'MD5 is fast and unsalted: a GPU tries billions of guesses a second, and two users with the same password get the same hash. password_hash uses bcrypt with a random salt; check logins with password_verify. The query itself is fine: it uses placeholders.',
    fix:{from:3,to:3,add:['$hash = password_hash($_POST[\'password\'], PASSWORD_DEFAULT);']}},
  {id:'idor',lang:'js',ctx:'JavaScript · Express',cwe:639,opts:[287,22,918],bad:[2],code:[
    'app.get("/api/invoices/:id", requireLogin, async (req, res) => {','  const invoice = await Invoice.findById(req.params.id);','  if (!invoice) return res.sendStatus(404);','  res.json(invoice);','});'],
    why:'Any logged-in user can change the id in the URL and read someone else\'s invoice. Being logged in (authentication) isn\'t the same as being allowed (authorization), so look the record up by id and owner.',
    fix:{from:2,to:2,add:['  const invoice = await Invoice.findOne({ _id: req.params.id, owner: req.user.id });']}},
  {id:'pickle',lang:'py',ctx:'Python · Flask',cwe:502,opts:[22,79,601],bad:[4],code:[
    '@app.route("/cart")','def cart():','    data = base64.b64decode(request.cookies.get("cart", ""))','    items = pickle.loads(data)','    return render_template("cart.html", items=items)'],
    why:'pickle can rebuild any Python object, and some objects run code while they load. Anyone can edit their own cookie, so this is remote code execution. Store plain JSON, and sign it or keep the cart on the server.',
    fix:{from:3,to:4,add:['    data = request.cookies.get("cart", "[]")','    items = json.loads(data)  # plain data; sign it or keep it server-side']}},
  {id:'secret',lang:'js',ctx:'JavaScript · Node.js',cwe:798,opts:[89,916,918],bad:[5],code:[
    'const mysql = require("mysql2/promise");','const pool = mysql.createPool({','  host: "db.internal",','  user: "shop_app",','  password: "Shop@2024!",','  database: "shop"','});'],
    why:'The password lives in the source code, so everyone who can see the repository, or a leaked copy of it, has it, and changing it means a new release. Read it from the environment or a secrets manager.',
    fix:{from:5,to:5,add:['  password: process.env.DB_PASSWORD,']}},
  {id:'jwt',lang:'py',ctx:'Python · PyJWT',cwe:347,opts:[798,89,79],bad:[3],code:[
    'def current_user(request):','    token = request.headers["Authorization"].removeprefix("Bearer ")','    claims = jwt.decode(token, options={"verify_signature": False})','    return User.query.get(claims["sub"])'],
    why:'The signature is never checked, so anyone can write their own token with any sub, such as an admin\'s id. Verify it with the key and pin the algorithm.',
    fix:{from:3,to:3,add:['    claims = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])']}}
];

globalThis.LHT=Object.freeze(T);
})();
