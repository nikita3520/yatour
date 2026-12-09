// ЗАМЕНИТЬ: площадки (v) и при необходимости ссылки на события (u)
// ЗАМЕНИТЬ при необходимости: ссылка на Telegram-канал
const TG_URL = 'https://t.me/biletikminetik';
// ЗАМЕНИТЬ: ссылка на личный Telegram-аккаунт (кнопка «Написать нам»)
const TG_DM_URL = 'https://t.me/sexurityone';
const TICKETS = '#scam';
const T = [
 ['21.12','Секретный город','Город скрыт',1],['25.12','Пенза','Россия'],
 ['29.12','Мехико','Мексика'],['31.12','Вена','Австрия'],['03.01','Бухарест','Румыния'],
 ['06.01','София','Болгария'],['08.01','Каир','Египет'],['11.01','Рига','Латвия'],['13.01','Тель-Авив','Израиль'],['15.01','Токио','Япония · финал']
].map(([d,c,cc,lock])=>({d,c,cc,lock,s:c==='Пенза'?'out':'on',v:c==='Пенза'?'уютный диван':'площадка уточняется',u:TICKETS}));

const list = document.getElementById('list'), localDate = new Date();
let nextSet = false;
T.forEach(t=>{
  const [dd,mm] = t.d.split('.'), date = new Date(mm==='12'?2026:2027, +mm-1, +dd);
  const wd = new Intl.DateTimeFormat('ru',{weekday:'long'}).format(date);
  const past = date < new Date(localDate.getFullYear(),localDate.getMonth(),localDate.getDate());
  const li = document.createElement('li');
  li.className = 'row rv' + (past?' is-past':'');
  li.dataset.m = mm;li.dataset.city=t.c;
  if(!past && !nextSet){ li.classList.add('is-next'); nextSet = true; li.insertAdjacentHTML('afterbegin','<span class="row__next">Ближайший</span>'); }
  if(t.lock){li.classList.add('lock');li.insertAdjacentHTML('beforeend','<div class="row__date">'+t.d+'<small>'+wd+'</small></div><div class="row__city" aria-hidden="true">Секретный город</div><div class="row__venue">Город скрыт<br><span class="st">скоро</span></div><a class="btn btn--ghost" href="#city" aria-label="Открыть скрытый город">Открыть</a>')}
  else li.insertAdjacentHTML('beforeend',
    `<div class="row__date">${t.d}<small>${wd}</small></div>
     <div class="row__city">${t.c}</div>
     <div class="row__venue">${t.cc} · ${t.v}<br><span class="st ${t.s==='out'?'st--out':''}">${t.s==='out'?'sold out':'в продаже'}</span></div>
     ${t.s==='out'?'<span class="btn btn--ghost is-off" aria-disabled="true">Sold out</span>':`<a class="btn btn--ghost" href="${t.u}" aria-label="Билеты — ${t.c}, ${t.d}">Билеты</a>`}`);
  list.appendChild(li);
});

// Две независимые временные точки (московское время, UTC+3)
// START — раскрытие Испании: 21.12.2026 22:00 МСК = 21.12.2026 19:00 UTC
const START = Date.UTC(2026, 11, 21, 19, 0, 0);
// ALBUM_AT — выход альбома: 25.12.2026 00:00 МСК = 24.12.2026 21:00 UTC
const ALBUM_AT = Date.UTC(2026, 11, 24, 21, 0, 0);

const $ = id => document.getElementById(id), p2 = n => String(n).padStart(2, '0');
const STEP_KEY = 'yg_steps_v1', NICK_KEY = 'yg_pass_nick_v1';
const STEP_GLOW = ['yarmaley','vrncc'], STEP_TIMER = [0,1,2,3];
const STEP_CITIES = ['Пенза','Мехико','Вена','Бухарест','София','Каир','Рига','Тель-Авив','Токио'];
let storageProblem = false, storageWarningShown = false, showStorageWarning = () => {}, syncGate = () => {};
function storageFailure(action,error){
  if(!storageProblem)console.warn(action,error);
  storageProblem=true;showStorageWarning();
}
function storageGet(key){
  try{return localStorage.getItem(key)}
  catch(error){storageFailure('Не удалось прочитать прогресс из хранилища браузера.',error);return null}
}
function storageSet(key,value){
  try{localStorage.setItem(key,value);return true}
  catch(error){storageFailure('Не удалось сохранить прогресс в хранилище браузера.',error);return false}
}
function parseSteps(raw){
  const empty={glow:[],timer:[],cities:[],door:0,age:0,queue:0};
  if(!raw)return empty;
  let value;
  try{value=JSON.parse(raw)}catch(error){console.warn('Сохранённые этапы повреждены; загружены доступные значения.',error);return empty}
  if(!value||typeof value!=='object'||Array.isArray(value))return empty;
  const picked=(items,allowed)=>allowed.filter(item=>Array.isArray(items)&&items.includes(item));
  const count=(number,max)=>Number.isInteger(number)?Math.max(0,Math.min(max,number)):0;
  return{
    glow:picked(value.glow,STEP_GLOW),
    timer:picked(value.timer,STEP_TIMER),
    cities:picked(value.cities,STEP_CITIES),
    door:count(value.door,4),
    age:count(value.age,4),
    queue:count(value.queue,4)
  };
}
function mergeSteps(a,b){
  const join=(x,y)=>[...new Set([...x,...y])];
  return{
    glow:join(a.glow,b.glow).filter(item=>STEP_GLOW.includes(item)),
    timer:join(a.timer,b.timer).filter(item=>STEP_TIMER.includes(item)),
    cities:join(a.cities,b.cities).filter(item=>STEP_CITIES.includes(item)),
    door:Math.max(a.door,b.door),
    age:Math.max(a.age,b.age),
    queue:Math.max(a.queue,b.queue)
  };
}
let STEPS=parseSteps(storageGet(STEP_KEY));

let done = false, albumOut = false, lastS = -1, previewState = '';
const cdE = ['cd-d', 'cd-h', 'cd-m', 'cd-s'].map($), c2 = $('cd2'), qe = $('qeta');
const set = (e, v) => { if (e && e.textContent !== v) e.textContent = v };
const CLOCK_CITIES = [
  ['Пенза','Europe/Moscow'],['Мехико','America/Mexico_City'],['Вена','Europe/Vienna'],
  ['Бухарест','Europe/Bucharest'],['София','Europe/Sofia'],['Каир','Africa/Cairo'],
  ['Рига','Europe/Riga'],['Тель-Авив','Asia/Jerusalem'],['Токио','Asia/Tokyo'],
  ['Секретный город','Europe/Madrid',true]
];
function renderClockList() {
  const list = $('clockList'), eventAt = new Date(START);
  CLOCK_CITIES.forEach(([city, timeZone, hidden]) => {
    const date = new Intl.DateTimeFormat('ru-RU', { timeZone, day: '2-digit', month: '2-digit' }).format(eventAt);
    const time = new Intl.DateTimeFormat('ru-RU', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(eventAt);
    const row = document.createElement('li'), localTime = document.createElement('time'), name = document.createElement('span');
    if (hidden) row.className = 'lk';
    localTime.dateTime = eventAt.toISOString();
    localTime.textContent = date + ' · ' + time;
    name.textContent = city;
    row.append(localTime, name);
    list.appendChild(row);
  });
}
renderClockList();
let serverTime = 0, serverPerf = 0, serverTimeReady = false, serverTimeRequest = null;
let timeSourceReady = !!previewState || location.protocol === 'file:';
const now = () => serverTimeReady ? serverTime + performance.now() - serverPerf : Date.now();

if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
  const requestedPreview = new URLSearchParams(location.search).get('dev');
  if (['normal', 'start', 'album'].includes(requestedPreview)) previewState = requestedPreview;
}

async function syncServerTime() {
  if (previewState || location.protocol === 'file:') {
    timeSourceReady = true;
    return false;
  }
  if (serverTimeRequest) return serverTimeRequest;
  serverTimeRequest = (async () => {
    const requestStarted = performance.now(), controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetch(location.href, { method: 'HEAD', cache: 'no-store', signal: controller.signal });
      const date = Date.parse(response.headers.get('Date') || '');
      if (!response.ok || !Number.isFinite(date)) throw new Error('В ответе сервера отсутствует корректная дата.');
      const responseReceived = performance.now();
      serverTime = date + (responseReceived - requestStarted) / 2;
      serverPerf = responseReceived;
      serverTimeReady = true;
      return true;
    } catch (error) {
      serverTimeReady = false;
      console.warn('Не удалось синхронизировать время сервера; используется системное время устройства.', error);
      return false;
    } finally {
      clearTimeout(timeoutId);
      timeSourceReady = true;
    }
  })().finally(() => { serverTimeRequest = null });
  return serverTimeRequest;
}

let activeState = 'normal';
const STATE_ORDER = { normal: 0, start: 1, album: 2 };
function syncState() {
  if (!previewState && !timeSourceReady) return activeState;
  const n = now();
  let state = previewState || (n >= ALBUM_AT ? 'album' : n >= START ? 'start' : 'normal');
  if (!previewState && STATE_ORDER[state] < STATE_ORDER[activeState]) state = activeState;
  done = state !== 'normal';
  albumOut = state === 'album';
  return state;
}
activeState = syncState();

function tick() {
  if (document.hidden || (!previewState && !timeSourceReady)) return;
  if (albumOut) return;
  const target = done ? ALBUM_AT : START;
  const d = Math.max(0, target - now()), sec = Math.floor(d / 1e3);
  if (sec === lastS) return;
  lastS = sec;
  const D = Math.floor(d / 864e5), H = p2(Math.floor(d / 36e5) % 24), M = p2(Math.floor(d / 6e4) % 60), S = p2(sec % 60);
  set(cdE[0], '' + D); set(cdE[1], H); set(cdE[2], M); set(cdE[3], S);
  const t = D + 'д ' + H + 'ч ' + M + 'м ' + S + 'с';
  set(c2, t); set(qe, t);
}

function applyReveal() {
  if (document.documentElement.classList.contains('revealed')) return;
  document.documentElement.classList.add('revealed');
  $('heroTag').textContent = 'YARMALEY × VRNCC';
  $('stateMessage').textContent = 'Мы уже в Испании.';
  $('stateMessage').hidden = false;
  $('cdlabel').textContent = 'До выхода альбома · 25.12 · 00:00 МСК';
  $('cdgrid').setAttribute('aria-label', 'Обратный отсчёт до выхода альбома');
  $('ogTitle').content = 'YARMALEY × VRNCC — Мы в Испании';
  const gateCity = $('gateCity');
  if (gateCity) {
    gateCity.textContent = 'Испания';
    gateCity.classList.add('revealed-city');
  }
  $('shareEyebrow').textContent = 'Поделиться';
  $('shareLabel').textContent = 'Отправить ссылку ↗';
  document.title = 'YARMALEY × VRNCC — Мы в Испании';
  $('ogDescription').content = 'Мы уже в Испании. Совместный альбом YARMALEY и VRNCC — 25.12.';
  $('metaDescription').content = 'Мы уже в Испании. Альбом YARMALEY и VRNCC выходит 25 декабря.';
  const allDates = $('heroDates');
  if (allDates) allDates.hidden = true;
  armedUntil = 0;
  if (PRE_RELEASE_OVS.has(prevOv)) closeOv();
  else if (prevOv === 'journal') renderJ();
}

function applyAlbum() {
  if (!document.documentElement.classList.contains('revealed')) applyReveal();
  if (document.documentElement.classList.contains('album-out')) return;
  document.documentElement.classList.add('album-out');
  $('sc-group').classList.remove('hidden-until-album');
  $('stateMessage').textContent = 'Альбом вышел.';
  $('cdlabel').textContent = 'Слушай на SoundCloud';
  document.title = 'YARMALEY × VRNCC — Альбом вышел';
  $('ogTitle').content = 'YARMALEY × VRNCC — Альбом вышел';
  $('ogDescription').content = 'Совместный альбом YARMALEY и VRNCC вышел. Слушай на SoundCloud.';
  $('metaDescription').content = 'Альбом YARMALEY и VRNCC уже вышел.';
}

tick();
const refreshState = () => {
  const nextState = syncState();
  if (nextState !== activeState) {
    activeState = nextState;
    lastS = -1;
  }
  if (done && !document.documentElement.classList.contains('revealed')) applyReveal();
  if (albumOut && !document.documentElement.classList.contains('album-out')) applyAlbum();
  tick();
  if (albumOut) clearInterval(stateInterval);
};
const stateInterval = setInterval(refreshState, 1000);
if (!previewState && location.protocol !== 'file:') syncServerTime().then(refreshState);
window.addEventListener('online', () => { syncServerTime().then(refreshState) });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshState();
    syncServerTime().then(refreshState);
  }
});
// пасхалка: 3 быстрых клика по YARMALEY или VRNCC
let taps=[];function tap(){if(done||document.documentElement.classList.contains('gated'))return;const t=Date.now();taps=taps.filter(x=>t-x<900);taps.push(t);if(taps.length>=3){taps=[];openOv('secret')}}
document.querySelector('.hero__name').addEventListener('click',tap);document.querySelector('.hero__guest b').addEventListener('click',tap);
// «оторвать билет» — поделиться
$('share').addEventListener('click',async e=>{const b=e.currentTarget;b.classList.add('go');
 const data={title:document.title,text:'Ты это видел?',url:location.href.split('#')[0]};
 try{if(navigator.share){await navigator.share(data)}else{await navigator.clipboard.writeText(data.url);$('shareLabel').textContent='Ссылка скопирована ✓'}}catch(e){if(e.name!=='AbortError')console.warn('Не удалось поделиться ссылкой:',e)}
 setTimeout(()=>b.classList.remove('go'),600)});
document.getElementById('tg').href = TG_URL;
// filters
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  list.querySelectorAll('.row').forEach(r=>r.hidden = b.dataset.m!=='all' && r.dataset.m!==b.dataset.m && !r.matches('.couch'));
}));


const jokes=[
 '— Купил билет<br>— Билет: 404',
 '— Мам, меня развели<br>— Ты сам нажал «Купить»',
 'Ваш заказ №404:<br>билеты не найдены',
 'Оплата прошла успешно.<br>Шутка. Ничего не проходило.',
 'Промокод «ЛОХ» принят.<br>Скидка: 0%',
 '— Где моё место?<br>— На диване, конечно.',
 'Кассир отошёл за билетами.<br>Кажется, надолго.',
 'Билеты разлетелись.<br>Их никто не видел.',
 'Премиум-пакет:<br>разочарование без доплаты',
 'Мама предупреждала:<br>незнакомым сайтам не верь',
 'Поздравляем! Вы выиграли<br>ничего. Но красиво.',
 '— Это точно концерт?<br>— Это точно кнопка.',
 'Тур по дивану:<br>все места с видом на телевизор',
 '— Есть билеты?<br>— Есть чувство юмора. Уже неплохо.'
];
let ji=0;document.getElementById('again').addEventListener('click',()=>{document.getElementById('meme').innerHTML=jokes[ji++%jokes.length]});

// вход: оторвать контрольный талон от билета
const gate=$('gate'),seen=storageGet('yg_seen')==='1';
function makeBc(el,k,n=+el.dataset.n){let x=0,h='',q=k*7919;const r=()=>(q=q*16807%2147483647)/2147483647;
 while(x<n*3){const w=1+Math.floor(r()*3.4);h+='<rect x="'+x+'" width="'+w+'" height="36"/>';x+=w+1+Math.floor(r()*3)}
 el.innerHTML='<svg viewBox="0 0 '+x+' 36" preserveAspectRatio="none" fill="#141414" aria-hidden="true">'+h+'</svg>'}
function rip(){try{const A=new(window.AudioContext||window.webkitAudioContext)(),n=A.sampleRate*.5,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++){const t=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-t,1.6)*(.4+.6*Math.abs(Math.sin(i/(A.sampleRate/70))))*(Math.random()<.02?1.8:1)}
 const s=A.createBufferSource();s.buffer=b;const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=1800;const g=A.createGain();g.gain.value=.35;s.connect(f);f.connect(g);g.connect(A.destination);s.start()}catch(_){}}
const lockEls=[$('top'),document.querySelector('footer')];
if(seen&&location.hash!=='#gate'){gate.remove();document.documentElement.classList.remove('gated')}else{document.documentElement.classList.add('gated');lockEls.forEach(e=>e.inert=true);$('gateBtn').focus({preventScroll:true});
 document.querySelectorAll('#gate .bc').forEach((el,k)=>makeBc(el,k+3));
 const tix=$('tix'),enter=(persist=true)=>{if(tix.classList.contains('tear'))return;if(persist)storageSet('yg_seen','1');
  const r=matchMedia('(prefers-reduced-motion:reduce)').matches;tix.classList.add('tear');gate.classList.add('open');rip();navigator.vibrate&&navigator.vibrate(30);
  setTimeout(()=>tix.classList.add('leave'),r?0:1200);setTimeout(()=>gate.classList.add('out'),r?0:1400);
  setTimeout(()=>{gate.remove();lockEls.forEach(e=>e.inert=false);document.documentElement.classList.remove('gated')},r?300:2100)};
 syncGate=()=>enter(false);
 tix.addEventListener('click',enter)}
// туман над фразой в «Инфо»
const dz=$('dossier'),dp=$('fogtext');
if(dz&&dp){dp.innerHTML=dp.textContent.trim().split(' ').map((w,i)=>'<span style="--i:'+i+'">'+w+'</span>').join(' ');
const clearFog=()=>{if(done||dz.classList.contains('clear'))return;dz.classList.add('clear');found('fog');$('dst').textContent='Доступ открыт';dz.setAttribute('aria-label','Текст открыт');dz.style.cursor='default'};
dz.addEventListener('click',clearFog);dz.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clearFog()}})}
// светящиеся слова в карточках → «уведомление» сверху
const glowSeen=new Set(STEPS.glow);
document.querySelectorAll('.hint').forEach(b=>b.addEventListener('click',()=>{if(done)return;say(b.dataset.who,b.dataset.hint);glowSeen.add(b.dataset.who);STEPS.glow=[...glowSeen];persistSteps();if(glowSeen.size>=2)found('glow')}));
// пасхалка: после «Все даты» быстро долистать список до конца → «32.12 — Твой диван» на пару секунд
let armedUntil=0;const allDates=document.querySelector('.hero__cta a[href="#dates"]');
allDates&&allDates.addEventListener('click',()=>{if(!done)armedUntil=Date.now()+9000});
function showCouch(){if(done)return;armedUntil=0;found('couch');const li=document.createElement('li');li.className='row couch';
 li.innerHTML='<div class="row__date">32.12<small>никогда</small></div><div class="row__city">Твой диван</div><div class="row__venue">Твоя комната · лучшие места<br><span class="st">в продаже</span></div><a class="btn btn--ghost" href="#scam" aria-label="Билеты — Твой диван, 32.12">Билеты</a>';
 list.appendChild(li);requestAnimationFrame(()=>requestAnimationFrame(()=>li.classList.add('in')));
 setTimeout(()=>li.classList.add('glitch'),3000);setTimeout(()=>li.classList.add('bye'),3500);setTimeout(()=>li.remove(),4400)}
let sk=0;addEventListener('scroll',()=>{if(sk||!armedUntil)return;sk=requestAnimationFrame(()=>{sk=0;if(armedUntil&&Date.now()<armedUntil&&!list.querySelector('.couch')&&list.isConnected&&list.getBoundingClientRect().bottom<=innerHeight+40)showCouch()})},{passive:true});
// ещё пасхалки
{const tz=$('tz');if(tz){const go=()=>{if(!done)openOv('clocks')};tz.addEventListener('click',go);tz.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})}}
const stack=$('toasts');
function bye(el){if(!el||el._gone)return;el._gone=true;clearTimeout(el._t);el.classList.remove('on');setTimeout(()=>el.remove(),700)}
function say(who,txt){
 const dup=[...stack.children].find(e=>!e._gone&&e.dataset.k===who+txt);
 if(dup){clearTimeout(dup._t);dup._t=setTimeout(()=>bye(dup),4200);dup.animate&&dup.animate([{scale:1},{scale:1.03},{scale:1}],{duration:320,easing:'ease-out'});return}
 const el=document.createElement('div');el.className='tw';el.dataset.k=who+txt;
 el.innerHTML='<div><div class="toast" role="status"><i></i><div><b></b><span></span></div></div></div>';
 el.querySelector('i').textContent=who[0];el.querySelector('b').textContent=who+' · сейчас';el.querySelector('span').textContent=txt;
 el.addEventListener('click',()=>bye(el));stack.prepend(el);
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
 el._t=setTimeout(()=>bye(el),4200);
 [...stack.children].filter(e=>!e._gone).slice(3).forEach(bye)}
showStorageWarning=()=>{if(!storageProblem||storageWarningShown)return;storageWarningShown=true;say('СОХРАНЕНИЕ','Браузер не сохранил прогресс. Он останется только до закрытия этой вкладки.')};
// 1) тап по таймеру — во что превращается оставшееся время
const eq=[m=>'≈ '+Math.round(m/3).toLocaleString('ru')+' треков по 3 минуты',m=>'≈ '+Math.round(m/22).toLocaleString('ru')+' серий сериала',m=>'≈ '+Math.round(m/480).toLocaleString('ru')+' ночей сна',m=>'≈ '+Math.round(m/1440*5/7)+' рабочих дней'];let ei=0;
const seenT=new Set(STEPS.timer),cg=$('cdgrid');cg&&cg.addEventListener('click',()=>{if(done)return;while(ei<eq.length&&seenT.has(ei))ei++;const k=ei<eq.length?ei++:0;seenT.add(k);STEPS.timer=[...seenT];persistSteps();say('ТАЙМЕР',eq[k]((START-now())/6e4));if(seenT.size===eq.length)found('timer')});
// 2) sold out нажимают снова и снова
const so=['Sold out. Agotado.','Серьёзно, билетов нет.','Ты вообще читаешь?','Ещё раз — и встанешь в очередь.'];let sc=0;
list.addEventListener('click',e=>{if(done||!e.target.closest('.is-off'))return;if(sc>=so.length){sc=0;openOv('queue');return}say('КАССА',so[sc++]);if(!FOUND.queue){STEPS.queue=sc;persistSteps()}});
// 3) слова с клавиатуры
let kb='';const KW={yarmaley:['yarmaley','Ты набрал моё имя. Смело.'],vrncc:['vrncc','Пенза передаёт привет.'],penza:['vrncc','Из Пензы — в большой мир.'],rofl:['ТУР','Рофл будет 21.12. Ждём.'],martini:['АЛЬБОМ','martini — один из треков альбома.']};
addEventListener('keydown',e=>{if(done||e.key.length!==1)return;kb=(kb+e.key.toLowerCase()).slice(-10);for(const k in KW)if(kb.endsWith(k)){say(KW[k][0],KW[k][1]);kb=''}});
// 4) уйдёшь со вкладки — заметим
const T0=document.title;document.addEventListener('visibilitychange',()=>{document.title=document.hidden&&!done?'Ты куда? Мы ещё не всё показали':albumOut?'YARMALEY × VRNCC — Альбом вышел':done?'YARMALEY × VRNCC — Мы в Испании':T0});
// 5) двойной тап по фото — глитч
document.querySelectorAll('.card').forEach(c=>{let lt=0;const g=()=>{if(done)return;c.classList.remove('gl');void c.offsetWidth;c.classList.add('gl');found('glitch')};
 c.addEventListener('dblclick',g);c.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||e.target.closest('.hint'))return;const n=Date.now();if(n-lt<350){lt=0;g()}else lt=n});
 c.addEventListener('animationend',()=>c.classList.remove('gl'))});
// 6) подсветка за курсором в hero
const hr=document.querySelector('.hero');let raf=0,px=0,py=0;hr.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;const r=hr.getBoundingClientRect();hr.style.setProperty('--mx',px-r.left+'px');hr.style.setProperty('--my',py-r.top+'px')})},{passive:true});
// 7) пять касаний по копирайту
let ft=[];const cp=document.querySelector('footer .wrap>small');cp.addEventListener('click',()=>{if(done)return;const t=Date.now();ft=ft.filter(x=>t-x<2000);ft.push(t);if(ft.length>=5){ft=[];say('ТУР','Пятое касание. Ты слишком любопытный. Уважаем.');found('footer')}});
// 8) для тех, кто открыл консоль
console.log('%cне ищите нас.','font:700 22px monospace');console.log('всё самое интересное — на странице.');
// онлайн-очередь в кассу (sold out → 5-й тап)
let qp=8431,qt=0;const qP=$('qpos'),qB=$('qbar'),qS=$('qst'),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
QS=[[5000,'Проверяем ваши билеты…'],[2000,'Билеты нашлись. Место — диван.'],[500,'Кто-то влез без очереди. Бывает.'],[50,'Почти ваша очередь. Не закрывайте страницу.'],[1,'Осталось совсем чуть-чуть…'],[0,'кассир ушел, нахуй пошел']];
function qDraw(){qP.textContent=qp.toLocaleString('ru');qB.style.width=(8431-qp)/8430*100+'%';qS.textContent=(QS.find(x=>qp>x[0])||QS[5])[1]}
function qStep(){qp=Math.max(1,qp-(qp>1000?rnd(300,900):qp>200?rnd(40,150):qp>20?rnd(5,15):1));qDraw();if(qp<=1){clearInterval(qt);qt=0}}
function qGo(){const qo=$('queue');if(qo&&qo.classList.contains('open')){qDraw();if(!qt&&qp>1)qt=setInterval(qStep,900)}else{clearInterval(qt);qt=0}}
// оверлеи (страницы-пасхалки): без перехода к #top, прокрутка страницы не сбрасывается
try{history.scrollRestoration='manual'}catch(_){}
const ovs=[...document.querySelectorAll('.scam')],ovId=()=>{const h=location.hash.slice(1);return ovs.some(o=>o.id===h)?h:''};
let lastFocus=null,prevOv='',gT=[],scanT=0;const OVF=['secret','queue','face','guests','city','clocks'];
const PRE_RELEASE_OVS=new Set(['secret','queue','face','guests','city','clocks','door','scan','scam']);
const GUESTS=[['✓','yarmaley — на месте'],['✓','vrncc — приехал из Пензы'],['✓','Ты — читаешь это'],['…','Тот, кому отправили ссылку, — ещё не открыл'],['…','Тот, кто рядом, — делает вид, что не смотрит'],['…','Все остальные — в пути']];
function guestsStop(){gT.forEach(clearTimeout);gT=[]}
function guestsRun(){guestsStop();const ul=$('glist');let c=0;ul.innerHTML='';$('gcount').textContent='0';$('gnote').style.opacity=0;
 GUESTS.forEach((g,i)=>gT.push(setTimeout(()=>{const li=document.createElement('li'),a=document.createElement('i'),b=document.createElement('span');a.textContent=g[0];b.textContent=g[1];if(g[0]==='✓'){li.className='ok';c++;$('gcount').textContent=c}li.append(a,b);ul.appendChild(li)},500+i*800)));
 gT.push(setTimeout(()=>{$('gnote').style.opacity=1},500+GUESTS.length*800))}
const DM=['Заперто.','Точно заперто.','Хм. Мы же писали «открыты всем».','Это временно. До 21.12, 22:00.'];let dn=0;
function doorReset(){dn=FOUND.door?0:STEPS.door;const d=$('doorb');d.classList.remove('open','shake');$('dmsg').textContent=dn?DM[dn-1]:'Дверь перед тобой. Дёрни за ручку.';$('dh').textContent='Заходи'}
$('doorb').addEventListener('click',()=>{const d=$('doorb');if(d.classList.contains('open'))return;dn++;d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');
 if(dn>=5){d.classList.add('open');found('door');$('dh').textContent='Открыто';$('dmsg').textContent='Заходи. Внутри пока никого. Приходи 21.12 в 22:00.'}else{$('dmsg').textContent=DM[dn-1];if(!FOUND.door){STEPS.door=dn;persistSteps()}}});
makeBc($('scanbc'),9,70);
document.querySelectorAll('[data-ov]').forEach(el=>{const go=()=>openOv(el.dataset.ov);el.addEventListener('click',go);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
ovs.forEach(o=>o.setAttribute('aria-modal','true'));
function showOv(id){if(done&&PRE_RELEASE_OVS.has(id))id='';if(id&&!$(id))id='';if(id&&!prevOv)lastFocus=document.activeElement;
 ovs.forEach(o=>o.classList.toggle('open',o.id===id));document.documentElement.classList.toggle('ov',!!id);
 if(id!==prevOv){lockEls.forEach(e=>e&&(e.inert=!!id));
  if(id){const x=$(id).querySelector('.scam__x');x&&x.focus({preventScroll:true})}else if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
 prevOv=id;qGo();clearTimeout(scanT);id==='guests'?guestsRun():guestsStop();if(id==='door')doorReset();if(id==='msgr')msgrReset();if(id==='journal')renderJ();if(id==='pass')renderP();
 if(id==='scan')scanT=setTimeout(()=>{if(prevOv==='scan')found('scan')},3700);if(OVF.includes(id))found(id)}
function openOv(id){if(done&&PRE_RELEASE_OVS.has(id))return;try{if(!(history.state&&history.state.ov===id))history.pushState({ov:id},'','#'+id)}catch(_){}showOv(id)}
function closeOv(){if(history.state&&history.state.ov){history.back();return}try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}showOv('')}
addEventListener('popstate',()=>showOv(ovId()));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);
 if(id==='top'&&a.closest('.scam')){e.preventDefault();closeOv()}else if(ovs.some(o=>o.id===id)){e.preventDefault();openOv(id)}});
addEventListener('keydown',e=>{
 const active=document.querySelector('.scam.open');
 if(!active)return;
 if(e.key==='Escape'){closeOv();return}
 if(e.key!=='Tab')return;
 const controls=[...active.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>!el.hidden&&getComputedStyle(el).visibility!=='hidden'&&el.getClientRects().length);
 if(!controls.length){e.preventDefault();return}
 const first=controls[0],last=controls[controls.length-1];
 if(e.shiftKey&&(document.activeElement===first||!active.contains(document.activeElement))){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&(document.activeElement===last||!active.contains(document.activeElement))){e.preventDefault();first.focus()}
});
// пасхалка: возрастное ограничение → секьюрити → фейс-контроль
const AGE=['Стоп. Паспорт с собой?','21+ — это не про рост.','Ладно, на вид тебе есть. Но мы проверим.','Ещё раз нажмёшь — пойдём на фейс-контроль.'];let ai=0;
document.querySelectorAll('[data-age]').forEach(el=>{const go=()=>{if(done)return;if(ai>=AGE.length){ai=0;openOv('face');return}say('СЕКЬЮРИТИ',AGE[ai++]);if(!FOUND.face){STEPS.age=ai;persistSteps()}};
 el.addEventListener('click',go);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
// бегущая строка: тянется за пальцем/мышью, потом плавно возвращается к автопрокрутке
const mqBox=document.querySelector('.marquee'),mqIn=mqBox&&mqBox.firstElementChild;
if(mqIn){let x=0,base=-40,v=-40,drag=false,lx=0,lt=0,vis=false,run=false,last=0,fl=[],orig=null,marqueePeriod=0,marqueeCopies=0;
 const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
 const motionPaused=()=>motionPref.matches||document.documentElement.classList.contains('lite');
 const marqueeLine=T.filter(t=>!t.lock).map(t=>t.c).join(' ✦ ')+' ✦ ';
 let currentMarqueeLine=marqueeLine;
 function setMarqueeLine(text){
  currentMarqueeLine=text;
  const first=document.createElement('span');first.textContent=text;mqIn.replaceChildren(first);
  marqueePeriod=first.getBoundingClientRect().width;
  marqueeCopies=marqueePeriod?Math.max(2,Math.ceil(mqBox.clientWidth/marqueePeriod)+1):2;
  for(let i=1;i<marqueeCopies;i++){const copy=document.createElement('span');copy.textContent=text;copy.setAttribute('aria-hidden','true');mqIn.appendChild(copy)}
 }
 setMarqueeLine(marqueeLine);
 addEventListener('resize',()=>{const needed=marqueePeriod?Math.max(2,Math.ceil(mqBox.clientWidth/marqueePeriod)+1):2;if(needed!==marqueeCopies)setMarqueeLine(currentMarqueeLine)},{passive:true});
 document.fonts&&document.fonts.ready.then(()=>{if(mqIn.isConnected)setMarqueeLine(currentMarqueeLine)});
 const PZ='ПЕНЗА  ✦  '.repeat(8);
 const penza=()=>{if(done||orig!==null)return;orig=marqueeLine;setMarqueeLine(PZ);base=-520;say('vrncc','Пенза всегда рядом.');found('penza');setTimeout(()=>{setMarqueeLine(orig);orig=null;base=-40},4500)};
 const frame=t=>{if(!mqBox.isConnected||!vis||motionPaused()&&!drag){run=false;return}const dt=Math.min(.05,(t-last)/1000);last=t;
  if(!drag){v+=(base-v)*Math.min(1,dt*2.2);x+=v*dt}
  if(marqueePeriod)x=((x%marqueePeriod)-marqueePeriod)%marqueePeriod;mqIn.style.transform='translate3d('+x+'px,0,0)';requestAnimationFrame(frame)};
 const start=()=>{if(!run&&vis&&(!motionPaused()||drag)){run=true;last=performance.now();requestAnimationFrame(frame)}};
 const motionChanged=()=>{if(!motionPaused())start()};
 if(motionPref.addEventListener)motionPref.addEventListener('change',motionChanged);else motionPref.addListener(motionChanged);
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;start()}).observe(mqBox);
 mqBox.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;lt=performance.now();v=0;mqBox.classList.add('grab');try{mqBox.setPointerCapture(e.pointerId)}catch(_){}start()});
 mqBox.addEventListener('pointermove',e=>{if(!drag)return;const n=performance.now(),dx=e.clientX-lx;x+=dx;v=Math.max(-3000,Math.min(3000,dx/Math.max(1,n-lt)*1000*.6+v*.4));lx=e.clientX;lt=n});
 const end=()=>{if(drag&&Math.abs(v)>1200&&performance.now()-lt<110){const n=Date.now();fl=fl.filter(t=>n-t<8000);fl.push(n);if(fl.length>=3){fl=[];penza()}}drag=false;mqBox.classList.remove('grab')};mqBox.addEventListener('pointerup',end);mqBox.addEventListener('pointercancel',end)}
// ===== охота за пасхалками: журнал находок, пароль, пропуск =====
const EGGS=[
['secret','Не ищите нас','Имена умеют говорить, если постучать трижды.','static','Нас здесь нет.'],
['couch','Твой диван','После «Все даты» не останавливайся: в конце списка бывает лишняя строка.','confetti','Место найдено. Оно твоё.'],
['fog','Туман','Одна фраза в «Инфо» спрятана в дымке.','fog','Туман рассеется. Когда-нибудь.'],
['glow','Светящиеся слова','В описаниях артистов есть слова, которые светятся не просто так.','sparkle','Не всё то золото, что светится.'],
['timer','Время в единицах','Цифры таймера любят прикосновения.','ripple','Время относительно. Таймер — нет.'],
['queue','Очередь','Серая кнопка не просто серая. Нажми на неё пять раз.','stamp','Вы первый. Ну, почти.'],
['face','Фейс-контроль','21+ проверяют не только на входе. Попробуй нажать несколько раз.','flash','Лицо одобрено.'],
['penza','Пенза','Строка с городами любит скорость.','streak','Скорость Пензы. Не путать с «Сапсаном».'],
['guests','Список гостей','«Не опоздай» — а кто уже пришёл?','confetti','Все в сборе. Почти.'],
['door','Дверь','«Открыты всем» — проверь сам.','iris','Открыто. Заходи.'],
['scan','Сканер','Билеты тоже проверяют. Дождись результата.','flash','Билет не найден. Зато ты нашёлся.'],
['city','Секретный город','Первая строка списка — не совсем город.','iris','Город есть. Адрес не скажем.'],
['glitch','Глитч','Карточки артистов не любят двойных касаний.','static','Это не баг. Это фича.'],
['footer','Копирайт','Копирайт внизу любит пять быстрых касаний.','ripple','Читаешь мелкий шрифт — уважаем.'],
['vhs','Кассета','Задержи палец на названии YARMALEY.','static','Be kind, rewind.'],
['cities','Города шутят','Строки городов умеют отвечать. Нужно выбрать пять разных.','confetti','Шутки кончились. Города — нет.'],
['clocks','Часовые пояса','Посмотри местные дату и время раскрытия в других городах. Нажми на МСК.','ripple','Время — понятие географическое.'],
['boarding','Номер досье','Один номер повторяется на билете и в досье. Введи его посланнику — это находка, не пароль.','confetti','Номер принят. Но это ещё не пароль.']];
const FKEY='yg_found_v3';
function parseFound(raw,key){
 if(!raw)return{};
 try{const value=JSON.parse(raw);return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}
 catch(error){console.warn('Сохранённый журнал повреждён; проверяю доступную резервную запись.',key,error);return{}}
}
function mergeFound(target,source){
 let changed=false;
 EGGS.forEach(([id])=>{if(Number.isFinite(source[id])&&source[id]>(target[id]||0)){target[id]=source[id];changed=true}});
 if(Number.isFinite(source._done)&&source._done>(target._done||0)){target._done=source._done;changed=true}
 return changed;
}
let FOUND={};
mergeFound(FOUND,parseFound(storageGet(FKEY),FKEY));
mergeFound(FOUND,parseFound(storageGet('yg_found_v2'),'yg_found_v2'));
function persistFound(){
 const raw=storageGet(FKEY);
 mergeFound(FOUND,parseFound(raw,FKEY));
 const value=JSON.stringify(FOUND);
 if(raw!==value)storageSet(FKEY,value);
}
const FN=()=>EGGS.filter(e=>FOUND[e[0]]).length;
function found(id){if(done)return;const e=EGGS.find(x=>x[0]===id);if(!e)return;mergeFound(FOUND,parseFound(storageGet(FKEY),FKEY));if(FOUND[id])return;FOUND[id]=Date.now();const n=FN(),T=EGGS.length,all=n===T;if(all)FOUND._done=Date.now();
 persistFound();
 updJ();setTimeout(()=>{if(done)return;fx(all?{t:'Все пасхалки найдены',l:'Пароль открыт — загляни в журнал.',k:'confetti',n,T}:{t:e[1],l:e[4],k:e[3],n,T,first:n===1})},350)}
function restoreFog(){
 if(!FOUND.fog||!dz)return;
 dz.classList.add('clear');$('dst').textContent='Доступ открыт';dz.setAttribute('aria-label','Текст открыт');dz.style.cursor='default';
}
function syncProgressFromStore(){
 glowSeen.clear();STEPS.glow.forEach(value=>glowSeen.add(value));
 seenT.clear();STEPS.timer.forEach(value=>seenT.add(value));
 seenC.clear();STEPS.cities.forEach(value=>seenC.add(value));
 ei=0;while(ei<eq.length&&seenT.has(ei))ei++;
 if(!FOUND.door)dn=STEPS.door;
 if(!FOUND.face)ai=STEPS.age;
 if(!FOUND.queue)sc=STEPS.queue;
}
function persistSteps(){
 const raw=storageGet(STEP_KEY);
 STEPS=mergeSteps(STEPS,parseSteps(raw));
 const value=JSON.stringify(STEPS);
 if(raw!==value)storageSet(STEP_KEY,value);
 syncProgressFromStore();
}
restoreFog();
// пароль для посланника хранится в base64; ЗАМЕНИТЬ при необходимости
const PW=atob('c2V4dXJpdHlvbmU=');
const nrm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,''),ISL=ch=>/[а-яёa-z0-9]/i.test(ch);
function updJ(){set($('jlink'),'Журнал находок · '+FN()+'/'+EGGS.length);if(prevOv==='journal')renderJ()}
function renderJ(){const n=FN(),T=EGGS.length;$('jdead').textContent=done?'Охота завершена. Журнал остаётся на память.':'Охота идёт до 21.12, 22:00 по Москве.';$('jnum').textContent=n+' / '+T;$('jbar').style.width=n/T*100+'%';
 const ul=$('jlist');ul.innerHTML='';
 EGGS.forEach((e,i)=>{const ok=!!FOUND[e[0]],li=document.createElement('li'),a=document.createElement('i'),d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');
  li.className=ok?'ok':'';a.textContent=ok?'✓':String(i+1);b.textContent=ok?e[1]:'???';s.textContent=ok?'найдено':e[2];d.append(b,s);li.append(a,d);ul.appendChild(li)});
 const L=[...PW].filter(ISL).length,rev=Math.floor(n/T*L);let c=0;
 $('jpw').textContent=[...PW].map(ch=>ISL(ch)?(c++<rev?ch.toUpperCase():'•'):ch).join('');$('jpwc').textContent=rev+' из '+L+' букв'}
function cyrb53(str,seed=0){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)}
const SALT='yg·0417';
const BOARD='GATE 21 · SEAT 12A · AGP'; // ЗАМЕНИТЬ при необходимости; показывается только тем, кто нашёл всё
function renderP(){const T=EGGS.length,n=FN(),mask=EGGS.reduce((m,e,i)=>m+(FOUND[e[0]]?2**i:0),0),
 last=Math.max(0,...EGGS.map(e=>FOUND[e[0]]||0)),ts=FOUND._done||last||Date.now(),t=Math.floor(ts/6e4),nick=($('pnick').value||'').trim().slice(0,16);
 const code='YM-'+mask.toString(36).toUpperCase()+'-'+t.toString(36).toUpperCase()+'-'+cyrb53(SALT+mask+'.'+t+'.'+nick.toLowerCase()).toString(36).toUpperCase().slice(0,5);
 $('pgate').textContent=n===T?BOARD:'GATE ?? · SEAT ?? · ???';$('pcode').textContent=code;$('pcount').textContent=n+' из '+T;$('pstat').textContent=n===T?'всё найдено':'найдено не всё';$('pwho').textContent=nick||'без имени';
 $('ptime').textContent=new Date(ts).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 makeBc($('pbc'),(mask%9973)+7,60);return code}
$('pnick').addEventListener('input',renderP);
const savedNick=storageGet(NICK_KEY);
if(savedNick!==null)$('pnick').value=savedNick.slice(0,16);
$('pnick').addEventListener('input',()=>storageSet(NICK_KEY,$('pnick').value.slice(0,16)));
$('pcopy').addEventListener('click',()=>{const c=renderP(),no=()=>say('ПРОПУСК','Не вышло скопировать — сделай скриншот.');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(()=>say('ПРОПУСК','Код скопирован. Отправь его посланнику.'),no);else no()});
// вход к посланнику по паролю
const BADM=['Неверно.','Посланник молчит.','Подсказка: слова нужно заслужить. Загляни в журнал находок.'];let bad=0;
const MKEY='yg_messenger_unlocked_v1';let messengerUnlocked=false;
messengerUnlocked=storageGet(MKEY)==='1';
function showMessengerAccess(message){$('pwmsg').textContent=message;$('pwform').hidden=true;$('pwhelp').hidden=true;$('pwintro').hidden=true;$('pwgo').href=TG_DM_URL;$('pwgo').hidden=false}
function msgrReset(){bad=0;$('pw').value='';$('pw').classList.remove('bad');$('pwmsg').textContent='';$('pwgo').hidden=true;
 if(messengerUnlocked){showMessengerAccess('Доступ уже открыт. Посланник на связи.');return}
 $('pwform').hidden=false;$('pwhelp').hidden=false;$('pwintro').hidden=false;
 $('pwintro').textContent=FN()===EGGS.length?'Все находки собраны. Пароль можно посмотреть в журнале или попробовать угадать.':'Сначала собери все 18 находок — пароль откроется в журнале.'}
$('pwform').addEventListener('submit',e=>{e.preventDefault();const i=$('pw'),v=nrm(i.value);
 if(v==='0417'&&!FOUND.boarding&&!done){found('boarding');i.value='';$('pwmsg').textContent='Номер досье засчитан как находка. Это не пароль для посланника.';return}
 if(FN()!==EGGS.length){$('pwmsg').textContent='Сначала собери все 18 находок. Пароль откроется в журнале.';return}
 if(v&&v===nrm(PW)){
  let message='Доступ разрешён. Посланник на связи.';
  const saved=storageSet(MKEY,'1');messengerUnlocked=true;
  if(!saved)message='Доступ открыт, но браузер не сохранил его. При следующем открытии пароль понадобится снова.';
  showMessengerAccess(message);i.blur();window.open(TG_DM_URL,'_blank','noopener')
 }else{bad++;i.classList.remove('bad');void i.offsetWidth;i.classList.add('bad');$('pwmsg').textContent=BADM[Math.min(bad-1,BADM.length-1)]}});
// новые пасхалки: кассета (долгое нажатие), шутки городов, дно страницы
const vfx=document.createElement('div');vfx.className='vhsfx';document.body.appendChild(vfx);
(()=>{const nm=document.querySelector('.hero__name');let t=0,sx=0,sy=0;const cancel=()=>{clearTimeout(t);t=0};
 nm.addEventListener('pointerdown',e=>{if(done)return;sx=e.clientX;sy=e.clientY;cancel();t=setTimeout(()=>{t=0;if(done)return;document.documentElement.classList.add('vhs');say('YARMALEY','Нашёл кассету. Перемотка закончена.');found('vhs');setTimeout(()=>document.documentElement.classList.remove('vhs'),5000)},1200)});
 nm.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>12)cancel()});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>nm.addEventListener(ev,cancel))})();
const CJ={Пенза:'Домашний концерт. Билеты — у мамы.',Мехико:'Тако будет. Сет-лист пока секретный.',Вена:'Вальс включим. Но только в бэкстейдже.',Бухарест:'Дракулу не обещаем. Бит — да.',София:'Город красивый, а наш диван всё равно ближе.',Каир:'Пирамиды большие. Бас тоже.',Рига:'Бальзам и бит. Дальше по обстановке.','Тель-Авив':'Море рядом, а нам опять на саундчек.',Токио:'Джетлаг уже в лайнапе.'},seenC=new Set(STEPS.cities);
list.addEventListener('click',e=>{if(done)return;const r=e.target.closest('.row');if(!r||e.target.closest('a,.is-off')||!CJ[r.dataset.city])return;const c=r.dataset.city;say('ТУР',c+': '+CJ[c]);seenC.add(c);STEPS.cities=[...seenC];persistSteps();if(seenC.size>=5)found('cities')});
let bt=0,btDone=false;new IntersectionObserver(([e])=>{clearTimeout(bt);if(e.isIntersecting&&!btDone&&!done)bt=setTimeout(()=>{if(done)return;btDone=true;say('ТУР','Ты дошёл до дна. Мы тоже.')},4000)},{threshold:.9}).observe(document.querySelector('footer .wrap>small'));
syncProgressFromStore();
updJ();
// ===== эффект «пасхалка найдена» =====
const fxEl=$('fx'),fxQ=[];let fxBusy=false,fxT=0;
(()=>{const p=fxEl.querySelector('.fx__parts'),R=(a,b)=>(a+Math.random()*(b-a)).toFixed(2);for(let i=0;i<22;i++){const e=document.createElement('i');e.style.cssText='--x:'+R(0,100)+'vw;--y:'+R(5,90)+'vh;--dx:'+R(-20,20)+'vw;--r:'+Math.round(R(-360,360))+'deg;--d:'+R(0,.6)+'s;--t:'+R(1.8,3)+'s;--s:'+R(.6,1.5);p.appendChild(e)}})();
function fx(o){if(fxBusy){if(fxQ.length<3)fxQ.push(o);return}fxBusy=true;const r=fxEl;r.className='fx';void r.offsetWidth;
 r.querySelector('b').textContent=o.t;r.querySelector('.fx__l').textContent=o.l+(o.first?' Журнал — внизу сайта.':'');r.querySelector('.fx__x').textContent=o.x||'';r.querySelector('em').textContent=o.n+' / '+o.T;r.querySelector('.fx__bar i').style.width=o.n/o.T*100+'%';
 r.classList.add('on','fx--'+o.k);clearTimeout(fxT);
 fxT=setTimeout(()=>{r.className='fx';fxBusy=false;const q=fxQ.shift();if(q)setTimeout(()=>fx(q),200)},3100)}
// адаптация под слабые устройства: меньше эффектов (#lite — принудительно)
(()=>{const h=document.documentElement,nv=navigator,cn=nv.connection;
 if((nv.deviceMemory&&nv.deviceMemory<=1)||(cn&&cn.saveData)||location.hash==='#lite'){h.classList.add('lite');return}
 const few=nv.hardwareConcurrency&&nv.hardwareConcurrency<=2;
 let n=0,slow=0,last=0;const f=t=>{n++;if(n>30&&last&&t-last>34)slow++;last=t;if(n<150)requestAnimationFrame(f);else if(slow>(few?15:30))h.classList.add('lite')};requestAnimationFrame(f)})();
// не крутим бесконечные анимации, пока их не видно
[['.dossier','']].forEach(([q,c])=>{const el=document.querySelector(q);if(!el)return;new IntersectionObserver(([e])=>{el.style.setProperty('--ps',e.isIntersecting?'running':'paused')}).observe(el)});
// marquee
// reveal + dock
const io = new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{const t=e.target,d=Math.min(i,6)*70;t.style.transitionDelay=d+'ms';t.classList.add('in');io.unobserve(t);setTimeout(()=>{t.classList.remove('rv','in');t.style.transitionDelay=''},1100+d)}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const tracklistImage=document.querySelector('#tracklist .tracklist-photo img');
tracklistImage&&tracklistImage.addEventListener('contextmenu',e=>e.preventDefault());
showOv(ovId());
if(done)applyReveal();if(albumOut)applyAlbum();
showStorageWarning();
addEventListener('storage',e=>{
 if(e.key==='yg_seen'&&e.newValue==='1')syncGate();
 if(e.key===FKEY||e.key==='yg_found_v2'){
  if(mergeFound(FOUND,parseFound(e.newValue,e.key))){
   persistFound();syncProgressFromStore();restoreFog();updJ();
   if(prevOv==='pass')renderP();
   if(prevOv==='msgr')msgrReset();
  }
 }
 if(e.key===STEP_KEY&&e.newValue!==null){
  const before=JSON.stringify(STEPS);STEPS=mergeSteps(STEPS,parseSteps(e.newValue));syncProgressFromStore();
  if(prevOv==='door'&&before!==JSON.stringify(STEPS))doorReset();
 }
 if(e.key===MKEY&&e.newValue==='1'){messengerUnlocked=true;if(prevOv==='msgr')msgrReset()}
 if(e.key===NICK_KEY&&e.newValue!==null&&document.activeElement!==$('pnick'))$('pnick').value=e.newValue.slice(0,16);
});