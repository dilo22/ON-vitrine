{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const SEQ=Array.from({length:62}, (_,i)=>`animation/${i}.webp`), SEQN=[1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71, 73, 75, 77, 79, 81, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103]; /* l'animation : une suite d'images (numéro d'image à 30 i/s), sans lecteur vidéo */
let seqImgs=null;
function seqLoad(){if(!seqImgs)seqImgs=Promise.all(SEQ.map(b=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=b})));return seqImgs}
if('scrollRestoration' in history)history.scrollRestoration='manual';

/* ---------------- audio ---------------- */
const SND=["switch", "tick", "drawer", "boot"];
let actx=null,master=null,buf={},soundOn=true;
try{soundOn=localStorage.getItem('on-sound')!=='off'}catch(e){}

function audioInit(){
  if(actx)return;
  try{actx=new(window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=soundOn?1:0;master.connect(actx.destination);actx.resume&&actx.resume()}catch(e){actx=null;return}
  for (const k of SND) {
    buf[k] = fetch(`audio/${k}.mp3`)
      .then(response => response.arrayBuffer())
      .then(data => actx.decodeAudioData(data))
      .catch(() => null);
  }
}
async function play(k,vol=1){if(!actx||!soundOn)return;const b=await buf[k];if(!b)return;const s=actx.createBufferSource(),g=actx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(master);s.start()}
const tick=()=>{audioInit();play('tick',.6)};
const sndBtn=$('#snd');
function setSound(on){soundOn=on;sndBtn.setAttribute('aria-pressed',on);sndBtn.setAttribute('aria-label',on?'Couper le son':'Activer le son');if(master)master.gain.value=on?1:0;try{localStorage.setItem('on-sound',on?'on':'off')}catch(e){}}
setSound(soundOn);
sndBtn.addEventListener('click',()=>{audioInit();setSound(!soundOn);if(soundOn)play('tick',.7)});

/* ---------------- intro : le logo s'allume ---------------- */
const intro=$('#intro'),power=$('#power');
document.documentElement.style.overflow='hidden';
function enter(withSound){
  if(intro.classList.contains('on'))return;
  if(!withSound || reduce){
    setSound(false);
    intro.classList.add('gone');
    document.documentElement.style.overflow='';
    $('.brand').focus({preventScroll:true});
    afterIntro();
    return;
  }
  if(withSound){audioInit();setSound(true);play('switch',1)}else setSound(false);
  power.setAttribute('aria-pressed','true');power.setAttribute('aria-label','Projet ON est allumé');intro.classList.add('on');
  setTimeout(()=>{
    const from=power.getBoundingClientRect(),to=$('.brand img').getBoundingClientRect();
    const s=to.width/from.width,dx=(to.left+to.width/2)-(from.left+from.width/2),dy=(to.top+to.height/2)-(from.top+from.height/2);
    intro.classList.add('leave');power.style.transform=`translate(${dx}px,${dy}px) scale(${s})`;
    document.documentElement.style.overflow='';
    setTimeout(()=>{intro.classList.add('gone');$('.brand').focus({preventScroll:true});afterIntro()},950);
  },reduce?300:3200);
}
power.addEventListener('click',()=>enter(true));
$('#skip').addEventListener('click',()=>enter(false));

/* ---------------- 2 pages ---------------- */
const PAGES={accueil:'Projet ON · Rallumez un écran',nous:'Qui sommes-nous ? · Projet ON'};
let curPage='';
function show(pg){if(pg===curPage)return false;$$('.page').forEach(m=>m.classList.toggle('on',m.id==='p-'+pg));$$('#menu a').forEach(a=>{if(a.dataset.r===pg)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});curPage=pg;document.title=PAGES[pg];return true}
let curHash=location.hash;
function route(){
  const h=curHash.slice(1);
  if(h&&!(h in PAGES)){const el=document.getElementById(h);if(!el)return;const p=el.closest('.page');if(p)show(p.id.slice(2));setTimeout(()=>el.scrollIntoView({behavior:reduce?'auto':'smooth'}),40);return}
  show(h||'accueil');scrollTo(0,0);
}
/* les liens internes passent par le script : ça marche aussi dans un aperçu ou sur iPhone */
function go(h){curHash=h;try{if(location.hash!==h)history.pushState(null,'',h)}catch(e){}route()}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();go(a.getAttribute('href'))});
addEventListener('hashchange',()=>{curHash=location.hash;route()});
addEventListener('scroll',()=>$('#top').classList.toggle('sh',scrollY>8),{passive:true});

/* ---------------- reveals & counters ---------------- */
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -5% 0px'});
const watch=r=>$$('.rv',r).forEach(el=>io.observe(el));
const cio=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){cio.unobserve(e.target);const el=e.target,to=+el.dataset.to,t0=performance.now();if(reduce)return;const st=n=>{const k=Math.min(1,(n-t0)/1300);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st)};el.textContent='0';requestAnimationFrame(st)}},{threshold:.6});
$$('.count').forEach(el=>cio.observe(el));

/* ---------------- l'interrupteur joue l'animation dans la fenêtre ---------------- */
const win=$('#win'),cv=$('#winCv'),cx=cv.getContext('2d'),sw=$('#sw');let vt=[],raf=0,run=0;
const DUR=103/30*1000;
const lit=(n,on=true)=>$('#rd'+n).classList.toggle('lit',on);
function fit(){const r=win.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)}
function cover(im,a){const s=Math.max(cv.width/im.naturalWidth,cv.height/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;cx.globalAlpha=a;cx.drawImage(im,(cv.width-w)/2,(cv.height-h)/2,w,h)}
let shown=-1;
function frame(imgs,n){let i=0;while(i+1<SEQN.length&&SEQN[i+1]<=n)i++;if(i===shown)return;const a=imgs[i]||imgs.find(Boolean);if(!a)return;cover(a,1);shown=i}
function finish(){cancelAnimationFrame(raf);win.classList.add('ended');lit(1);setTimeout(()=>{if(win.classList.contains('on'))lit(2)},500)}
function lightWin(on){
  const id=++run;
  sw.setAttribute('aria-pressed',on);sw.setAttribute('aria-label',on?'Éteindre':'Allumer : jouer l’animation');
  $('#swl').classList.toggle('act',!on);$('#swr').classList.toggle('act',on);
  vt.forEach(clearTimeout);vt=[];cancelAnimationFrame(raf);win.classList.remove('ended','boot','playing');lit(1,false);lit(2,false);
  win.classList.toggle('on',on);
  if(!on){tick();return}
  audioInit();play('switch',.8);
  seqLoad().then(imgs=>{
    if(id!==run)return;
    if(!imgs.some(Boolean)){finish();return}
    fit();shown=-1;frame(imgs,1);win.classList.add('playing');
    const t0=performance.now();
    vt.push(setTimeout(()=>play('drawer',.7),380));
    vt.push(setTimeout(()=>{play('boot',.8);win.classList.add('boot');lit(1)},2620));
    const step=now=>{if(id!==run)return;const p=Math.min(1,(now-t0)/DUR);frame(imgs,1+p*102);if(p<1)raf=requestAnimationFrame(step);else finish()};
    raf=requestAnimationFrame(step);
  });
}
sw.addEventListener('click',()=>lightWin(sw.getAttribute('aria-pressed')!=='true'));
$('#winGo').addEventListener('click',()=>lightWin(true));
win.addEventListener('pointerenter',()=>seqLoad(),{once:true});

/* ---------------- FAQ ---------------- */
const FAQ=[
['C’est vraiment gratuit ?','La Balise est gratuite. Le projet prévoit aussi de remettre gratuitement les appareils et de proposer des ateliers gratuits.'],
['Comment recevoir un appareil ?','Les distributions n’ont pas encore commencé. En attendant, vous pouvez parler de vos besoins à une personne qui vous accompagne, par exemple au CCAS.'],
['Que deviennent mes données si je donne ?','Avant d’être offert, chaque appareil est vérifié et ses données sont effacées par un professionnel.'],
['Mon vieux téléphone ne marche plus. Je peux le donner ?','Oui. S’il se répare, il est réparé. Sinon, ses pièces sont récupérées ou il part au recyclage.'],
['Je n’ai pas de forfait ni d’Internet.','Il existe des recharges solidaires, des offres sociales et des Wi-Fi gratuits. On cherche ensemble la solution pendant les Escales.'],
['Pourquoi signer la charte et laisser mon e-mail ?','La charte est en démonstration. Utilisez un nom et une adresse fictifs. La carte reste dans ce navigateur et aucun message n’est envoyé. Vous pouvez effacer la carte après votre essai.']];
$('#faq').innerHTML=FAQ.map(([q,a])=>`<details class="q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
$$('details.q').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)tick()}));


/* ---------------- La Balise : le vrai site, dans le téléphone ---------------- */

function fill(f) {
  if (f.dataset.ok) return;
  f.dataset.ok = '1';
  f.src = BALISE_URL || '../';
}
function loadBalise(){fill($('#balFrame'));sizeBal()}
/* La Balise s'affiche à la taille d'un vrai téléphone (390 px), réduite pour tenir dans la maquette */
function sizeBal(){const f=$('#balFrame'),sc=f.parentElement,top=parseFloat(getComputedStyle(f).top)||0,bar=sc.querySelector('.bar'),h=sc.clientHeight-top-(bar?bar.offsetHeight:0),k=sc.clientWidth/390;f.style.width='390px';f.style.height=Math.round(h/k)+'px';f.style.transform='scale('+k+')'}
addEventListener('resize',()=>{if($('#balFrame').dataset.ok)sizeBal()});
const modal=$('#balModal');
$$('.balise-out').forEach(a=>a.addEventListener('click',e=>{if(BALISE_URL){if(a.tagName==='BUTTON')open(BALISE_URL,'_blank','noopener');return}e.preventDefault();modal.hidden=false;document.documentElement.style.overflow='hidden';fabUpdate();fill($('#balBig'));$('#balClose').focus();tick()}));
if(BALISE_URL)$$('.balise-out').forEach(a=>{a.href=BALISE_URL;a.target='_blank';a.rel='noopener'});
function closeModal(){modal.hidden=true;document.documentElement.style.overflow='';fabUpdate()}
$('#balClose').addEventListener('click',closeModal);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});

const devObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){loadBalise();setTimeout(()=>e.target.classList.add('in'),250);devObs.unobserve(e.target)}},{rootMargin:'300px 0px'});
devObs.observe($('#dev'));

/* ---------------- équipe + flèche interactive ---------------- */
const roles = ['Direction de projet','Communication','Rédaction','Graphisme','Infographie','Photographie'];
$('#crew').innerHTML=roles.map((role,i)=>`<div class="mem rv"><span aria-hidden="true">0${i+1}</span><b>${role}</b></div>`).join('');
const arrow=$('#arrow'),link=$('#link');
arrow.addEventListener('click',()=>{const on=!link.classList.contains('on');link.classList.toggle('on',on);arrow.setAttribute('aria-pressed',on);audioInit();on?play('switch',.8):tick()});

/* ---------------- check-list : « Avant d'y aller, je coche » ---------------- */
const cks=$$('#check input'),ckSw=$('#ckSw'),ckCount=$('#ckCount'),ckDone=$('#ckdone');
let CK=[];try{CK=JSON.parse(localStorage.getItem('on-check')||'[]')}catch(e){}
cks.forEach((c,i)=>{c.checked=!!CK[i]});
function ckRender(anim){
  const n=cks.filter(x=>x.checked).length,all=n===cks.length;
  ckCount.textContent=all?'Prêt : ON':n+' sur '+cks.length;
  ckSw.classList.toggle('on',all);ckDone.hidden=!all;
  if(all&&anim){audioInit();play('switch',.7)}
  if(typeof cardRender==='function'&&D)cardRender();
}
cks.forEach(c=>c.addEventListener('change',()=>{tick();CK=cks.map(x=>x.checked);try{localStorage.setItem('on-check',JSON.stringify(CK))}catch(e){}ckRender(true)}));

/* ---------------- charte du donateur ---------------- */
/* Envoi du mail : remplir ces 3 valeurs avec un compte EmailJS (voir README.md). Vides = démo, le mail est montré mais pas envoyé. */

const MOM={matin:['10:00','vers 10 h'],midi:['12:00','vers 12 h'],aprem:['15:00','vers 15 h'],soir:['17:30','vers 17 h 30']};
const CHECK_TXT=['Je sauvegarde mes photos et mes contacts','Je déconnecte mon compte Google ou Apple','Je retire ma carte SIM','J’ajoute le chargeur si je l’ai'];
let D=null;try{D=JSON.parse(localStorage.getItem('on-donateur')||'null')}catch(e){}
const saveD=()=>{try{D?localStorage.setItem('on-donateur',JSON.stringify(D)):localStorage.removeItem('on-donateur')}catch(e){}};
const ch=$('#charte'),chForm=$('#chForm'),fab=$('#fab');
let chOpener=null;
const dLong=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}catch(e){return d}};
const today=()=>{const t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10)};
const plusDays=n=>{const t=new Date();t.setDate(t.getDate()+n);t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10)};
function showView(v){$$('.ch-v',ch).forEach(x=>x.hidden=x.dataset.v!==v);ch.querySelector('.ch-panel').scrollTop=0}
function openCharte(v){
  chOpener=document.activeElement;
  if(v==='form')fillForm();
  if(v==='card')cardRender();
  showView(v);ch.hidden=false;document.documentElement.style.overflow='hidden';fabUpdate();
  setTimeout(()=>{const h=ch.querySelector('.ch-v:not([hidden]) h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}},30);
}
function closeCharte(){
  if(ch.hidden)return;
  ch.hidden=true;document.documentElement.style.overflow='';
  try{sessionStorage.setItem('on-hello','1')}catch(e){}
  fabUpdate();if(chOpener&&chOpener.focus)chOpener.focus({preventScroll:true});
}
$$('[data-close]',ch).forEach(b=>b.addEventListener('click',closeCharte));
$$('[data-go]',ch).forEach(b=>b.addEventListener('click',()=>{tick();openCharte(b.dataset.go)}));
document.addEventListener('click',e=>{const b=e.target.closest('[data-charte]');if(!b)return;e.preventDefault();tick();openCharte(D?'card':'form')});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ch.hidden)closeCharte()});

function fillForm(){
  document.getElementById('demo').hidden = Boolean(MAIL.service && MAIL.template && MAIL.publicKey);
  const f=chForm.elements,d=D||{};
  f.date.min=today();f.date.value=d.date||plusDays(7);f.moment.value=d.moment||'aprem';
  if(d.lieu)f.lieu.value=d.lieu;f.ok.checked=!!d.ok;$('#chErr').textContent='';
}
/* pas d'envoi de formulaire classique : ça marche aussi dans un aperçu protégé */
chForm.addEventListener('submit',e=>{e.preventDefault();signer()});
$('#chSubmit').addEventListener('click',signer);
chForm.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){e.preventDefault();signer()}});
function signer(){
  const f=chForm.elements,err=$('#chErr');
  const v={prenom:f.prenom.value.trim(),nom:f.nom.value.trim(),email:f.email.value.trim(),date:f.date.value,moment:f.moment.value,lieu:f.lieu.value,ok:f.ok.checked};
  let bad=null;
  if(!v.prenom)bad=['prenom','Écrivez votre prénom.'];
  else if(!v.nom)bad=['nom','Écrivez votre nom.'];
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email))bad=['email','Vérifiez votre adresse e-mail, par exemple : prenom@mail.fr'];
  else if(!v.date||v.date<today())bad=['date','Choisissez un jour à partir d’aujourd’hui.'];
  else if(!v.ok)bad=['ok','Cochez la case pour recevoir le rappel.'];
  if(bad){err.textContent=bad[1];f[bad[0]].focus();return}
  const first=!D;
  D=Object.assign(D||{},v);
  if(first){D.num='ON-'+String(new Date().getFullYear()).slice(2)+'-'+String(Math.floor(1000+Math.random()*9000));D.signed=Date.now();D.dep=0}
  saveD();audioInit();play('switch',.9);
  openCharte('card');sendMail(first?'rappel':'change');
}

function rdvTxt(){return dLong(D.date)+', '+MOM[D.moment][1]+' · '+D.lieu}
function cardRender(){
  if(!D)return;
  const n=cks.filter(x=>x.checked).length,off=!!D.dep;
  $('#cardT').textContent=off?'Merci, '+D.prenom+' !':'Bravo, '+D.prenom+' !';
  $('#cardLead').textContent=off?'Vous êtes donateur officiel ON. Votre appareil va être vérifié, effacé, puis offert. On vous écrira quand il aura trouvé quelqu’un.':'Vous êtes donateur ON. Plus qu’une étape pour devenir donateur officiel : déposer votre appareil.';
  $('#dcard').classList.toggle('off',off);
  $('#dcSt').textContent=off?'Carte de démonstration':'Donateur en route';
  $('#dcName').textContent=D.prenom+' '+D.nom;
  $('#dcNum').textContent='N° '+D.num;
  $('#dcRdv').textContent=off?'Appareil déposé le '+new Date(D.dep).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'Rendez-vous : '+rdvTxt();
  $('#s1t').textContent='le '+new Date(D.signed).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
  $('#s2').classList.toggle('ok',n===cks.length);$('#s2t').textContent=n===cks.length?'Les 4 cases sont cochées':n+(n>1?' cases':' case')+' sur 4 · à cocher avant d’y aller';
  $('#s3').classList.toggle('ok',off);$('#s3t').textContent=off?'Merci pour votre don':'Montrez votre numéro à l’accueil';
  $('#cardBtns').hidden=off;$('#after').hidden=!off;$('#editBtn').hidden=off;
  const dep=$('#depBtn');dep.dataset.c='';dep.textContent='J’ai déposé mon appareil';
  mailRender(off?'merci':'rappel');
}
function mailParts(kind){
  if(kind==='merci')return{sujet:'Merci '+D.prenom+' : vous êtes donateur officiel ON',corps:['Bonjour '+D.prenom+',','Votre appareil est bien arrivé. Vous êtes maintenant donateur officiel du Projet ON.','Il va être vérifié, ses données vont être effacées par un professionnel, puis il sera offert à une personne qui en a besoin. On vous écrira quand il aura trouvé quelqu’un.','Un proche a aussi un téléphone qui dort dans un tiroir ? Parlez-lui de ON.'],liste:null};
  return{sujet:(kind==='change'?'Nouveau rendez-vous ON : ':'Votre rendez-vous ON : ')+dLong(D.date),corps:['Bonjour '+D.prenom+',','Merci d’avoir signé la charte du donateur ON. Votre rendez-vous : '+rdvTxt()+'.','Avant d’y aller, je coche :'],liste:CHECK_TXT,fin:'Votre numéro de donateur : '};
}
function mailRender(kind){
  const m=mailParts(kind),box=$('#mailPrev');box.textContent='';
  const h=document.createElement('div');h.className='mh';h.innerHTML='De : <b>Projet ON</b><br>À : <b></b><br>Objet : <b></b>';h.querySelectorAll('b')[1].textContent=D.email;h.querySelectorAll('b')[2].textContent=m.sujet;box.appendChild(h);
  m.corps.forEach(t=>{const p=document.createElement('p');p.textContent=t;p.style.margin='0 0 8px';box.appendChild(p)});
  if(m.liste){const ul=document.createElement('ul');m.liste.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li)});box.appendChild(ul);
    const p=document.createElement('p');p.textContent=m.fin;const s=document.createElement('span');s.className='mnum';s.textContent=D.num;p.appendChild(s);p.appendChild(document.createTextNode(' Montrez-le à l’accueil : il fera de vous un donateur officiel.'));box.appendChild(p)}
  $('#mailBox').querySelector('summary').textContent=kind==='merci'?'Voir le mail de remerciement':'Voir le mail de rappel';
}
async function sendMail(kind){
  const msg=$('#cardMsg'),m=mailParts(kind==='change'?'change':kind);
  if(!(MAIL.service&&MAIL.template&&MAIL.publicKey)){
    msg.textContent='Démonstration. Voici un aperçu du message. Aucun e-mail envoyé.';
    $('#mailBox').open=true;return;
  }
  msg.textContent='Envoi du mail…';
  try{
    const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:MAIL.service,template_id:MAIL.template,user_id:MAIL.publicKey,template_params:(()=>{const txt=m.corps.slice(1).join('\n\n')+(m.liste?'\n\n- '+m.liste.join('\n- ')+'\n\n'+m.fin+D.num+'. Montrez-le à l’accueil : il fera de vous un donateur officiel.':'');return{to_email:D.email,prenom:D.prenom,nom:D.nom,numero:D.num,sujet:m.sujet,rdv:rdvTxt(),message:txt,message_html:esc(txt).replace(/\n/g,'<br>')}})()})});
    msg.textContent=r.ok?'Mail envoyé à '+D.email+'. Pensez à regarder dans vos indésirables.':'Le mail n’a pas pu partir. Votre carte est bien enregistrée.';
  }catch(e){msg.textContent='Le mail n’a pas pu partir (pas de connexion ?). Votre carte est bien enregistrée.'}
}
/* rappel dans l'agenda : un fichier .ics, avec une alerte la veille et une heure avant */
function icsText(){
  const z=n=>String(n).padStart(2,'0'),[hh,mm]=MOM[D.moment][0].split(':').map(Number);
  const d=D.date.replace(/-/g,''),st=d+'T'+z(hh)+z(mm)+'00',e2=new Date(D.date+'T'+MOM[D.moment][0]+':00');e2.setMinutes(e2.getMinutes()+30);
  const en=e2.getFullYear()+z(e2.getMonth()+1)+z(e2.getDate())+'T'+z(e2.getHours())+z(e2.getMinutes())+'00';
  const now=new Date(),stamp=now.getUTCFullYear()+z(now.getUTCMonth()+1)+z(now.getUTCDate())+'T'+z(now.getUTCHours())+z(now.getUTCMinutes())+'00Z';
  const t=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  const fold=l=>{let o='',b=0,line='';for(const ch of l){const n=new TextEncoder().encode(ch).length;if(b+n>73){o+=line+'\r\n ';line='';b=1}line+=ch;b+=n}return o+line};
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Projet ON//Charte du donateur//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+D.num+'-'+D.date+'@projet-on','DTSTAMP:'+stamp,'DTSTART:'+st,'DTEND:'+en,
    'SUMMARY:'+t('Déposer mon ancien téléphone · Projet ON'),'LOCATION:'+t(D.lieu+', Toulon'),
    'DESCRIPTION:'+t('Avant d’y aller, je coche :\n- '+CHECK_TXT.join('\n- ')+'\n\nMon numéro de donateur : '+D.num+'\nJe le montre à l’accueil pour devenir donateur officiel.'),
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P1D','DESCRIPTION:'+t('Demain : je dépose mon ancien téléphone (Projet ON)'),'END:VALARM',
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT1H','DESCRIPTION:'+t('Dans une heure : je dépose mon ancien téléphone (Projet ON)'),'END:VALARM',
    'END:VEVENT','END:VCALENDAR'];
  return L.map(fold).join('\r\n')+'\r\n';
}
$('#icsBtn').addEventListener('click',async()=>{
  tick();const msg=$('#cardMsg'),txt=icsText(),name='Rappel-ON-'+D.date+'.ics';
  try{
    const u=URL.createObjectURL(new Blob([txt],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');
    a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
    msg.textContent='Rappel prêt : ouvrez le fichier pour l’ajouter à votre agenda (il sonne la veille et une heure avant). Rien ne s’ouvre ? Notez votre rendez-vous : '+rdvTxt()+'.';
  }catch(e){msg.textContent='Le rappel n’a pas pu être créé sur cet appareil. Notez la date : '+rdvTxt()+'.'}
});
$('#depBtn').addEventListener('click',()=>{
  const b=$('#depBtn');
  if(!b.dataset.c){b.dataset.c='1';b.textContent='Je confirme : il est déposé';tick();return}
  D.dep=Date.now();saveD();audioInit();play('switch',1);cardRender();fabUpdate();
  $('#cardMsg').textContent='';sendMail('merci');ch.querySelector('.ch-panel').scrollTop=0;
});
$('#editBtn').addEventListener('click',()=>{tick();openCharte('form')});
$('#resetBtn').addEventListener('click',()=>{
  const b=$('#resetBtn');
  if(!b.dataset.c){b.dataset.c='1';b.textContent='Oui, effacer ma carte de cet appareil';return}
  b.dataset.c='';b.textContent='Effacer ma carte';D=null;saveD();closeCharte();fabUpdate();
});
$('#shareBtn').addEventListener('click',async()=>{
  const text='J’ai donné mon ancien téléphone avec le Projet ON, à Toulon. Il va rallumer l’écran de quelqu’un. Et toi, il y en a un qui dort dans ton tiroir ?';
  try{if(navigator.share){await navigator.share({title:'Projet ON',text});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);$('#cardMsg').textContent='Message copié : collez-le dans un SMS ou sur WhatsApp.'}catch(e){$('#cardMsg').textContent=text}
});
/* le bouton flottant se cache quand un autre bouton « charte » est déjà à l'écran */
let ctaSeen=new Set();
const ctaObs=new IntersectionObserver(es=>{for(const e of es){e.isIntersecting?ctaSeen.add(e.target):ctaSeen.delete(e.target)}fabUpdate()});
$$('[data-charte]').forEach(b=>{if(b!==fab)ctaObs.observe(b)});
function fabUpdate(){
  $('#fabT').textContent=D?(D.dep?'Carte de démonstration':'Ma carte ON'):'Simuler un don';
  if(!intro.classList.contains('gone')||!ch.hidden||!$('#balModal').hidden||ctaSeen.size){fab.classList.add('hide');return}
  fab.classList.remove('hide');
}
function afterIntro(){
  fabUpdate();
  route();
}
ckRender(false);
watch(document);
if (location.hash) enter(false);
else route();
}
