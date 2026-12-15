/* DATA: tukar di sini. url '#' = belum ada pautan. yt = ID video YouTube (11 aksara). */
const DEMO = 'M7lc1UVf-VE'; // video contoh rasmi YouTube API
const bab = (tajuk, soalan) => ({
  tajuk,
  nota: [{t:`Nota: ${tajuk}`, d:'15 Dis 2026', url:'#'}],
  latihan: [{t:`Latihan: ${tajuk}`, d:soalan, url:'#'}],
  video: [{t:`Penerangan: ${tajuk}`, yt:DEMO}]
});
const DATA = {
  bm: {nama:'Bahasa Melayu', bab:[
    bab('Kata Nama','10 soalan mengenal pasti jenis kata nama.'),
    bab('Ayat Majmuk','Gabungkan ayat tunggal dengan kata hubung.'),
    bab('Penulisan Karangan','Bina rangka dan satu perenggan isi.')]},
  ask: {nama:'Asas Sains Komputer', bab:[
    bab('Pemikiran Komputasional','Kuiz leraian dan pengecaman corak.'),
    bab('Perwakilan Data','Tukar nombor perduaan kepada perpuluhan.'),
    bab('Algoritma','Lukis carta alir untuk tugasan harian.')]}
};
const $ = s => document.querySelector(s);
const tabs = [...document.querySelectorAll('.tabs button')];
const track = $('#track'), lessons = $('#lessons');
const KINDS = {nota:'Nota', latihan:'Latihan', video:'Video'};
let current;

function item(kind, x){
  if(kind === 'video') return `<figure><button class="thumb" data-yt="${x.yt}" aria-label="Main video ${x.t}"
    style="background-image:url(https://i.ytimg.com/vi/${x.yt}/hqdefault.jpg)">▶</button><figcaption>${x.t}</figcaption></figure>`;
  return `<a class="res" href="${x.url}" target="_blank" rel="noopener"><b>${x.t}</b><small>${x.d}</small>
    <em>${kind === 'nota' ? 'Buka PDF / Drive' : 'Mula latihan'}</em></a>`;
}

function renderLessons(key){
  const s = DATA[key];
  lessons.innerHTML = `<h2>${s.nama}</h2>
    <input type="search" placeholder="Cari tajuk atau bab" aria-label="Cari tajuk atau bab">
    ${s.bab.map((b,i) => `<details class="card" ${i ? '' : 'open'} data-i="${i}">
      <summary><span>Bab ${i+1}</span>${b.tajuk}</summary>
      <div class="kinds">${Object.entries(KINDS).map(([k,v],j) => `<button data-kind="${k}" aria-pressed="${!j}">${v}</button>`).join('')}</div>
      <div class="body">${b.nota.map(x => item('nota',x)).join('')}</div>
    </details>`).join('')}
    <p class="empty" hidden>Tiada bab sepadan. Cuba kata carian lain.</p>`;
}

lessons.addEventListener('input', e => {
  const q = e.target.value.toLowerCase().trim();
  let n = 0;
  lessons.querySelectorAll('details').forEach(d => {
    d.hidden = !d.querySelector('summary').textContent.toLowerCase().includes(q);
    if(!d.hidden) n++;
  });
  lessons.querySelector('.empty').hidden = n > 0;
});

lessons.addEventListener('click', e => {
  const k = e.target.closest('[data-kind]'), v = e.target.closest('.thumb'), a = e.target.closest('a[href="#"]');
  if(k){
    const d = k.closest('details'), kind = k.dataset.kind;
    d.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b === k));
    d.querySelector('.body').innerHTML = DATA[current].bab[d.dataset.i][kind].map(x => item(kind,x)).join('');
  }
  if(v) v.outerHTML = `<iframe src="https://www.youtube.com/embed/${v.dataset.yt}?autoplay=1" title="Video YouTube"
    allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  if(a){ e.preventDefault(); a.querySelector('em').textContent = 'Pautan contoh, ganti dalam app.js'; }
});

function setTheme(key){
  if(key === current) return;
  current = key;
  document.body.dataset.theme = key;
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.key === key));
  document.querySelectorAll('.slot').forEach(s => s.classList.toggle('on', s.dataset.key === key));
  if($('#about')) $('#about').hidden = key !== 'dan';
  lessons.hidden = key === 'dan';
  if(key === 'dan') lessons.innerHTML = ''; // hentikan video
  else renderLessons(key);
}

function go(key, smooth = true){
  if(track){
    const s = track.querySelector(`[data-key="${key}"]`);
    lock = Date.now() + (smooth ? 700 : 100);
    track.scrollTo({left: s.offsetLeft - (track.clientWidth - s.offsetWidth)/2, behavior: smooth ? 'smooth' : 'instant'});
  } else history.replaceState(null, '', '?s=' + key);
  setTheme(key);
}

let lock = 0, timer;
tabs.forEach(t => t.onclick = () => go(t.dataset.key));
if(track){
  document.querySelectorAll('.slot').forEach(s => {
    s.onclick = () => go(s.dataset.key);
    s.onkeydown = e => { if(e.key === 'Enter') go(s.dataset.key); };
  });
  document.querySelectorAll('.sub').forEach(a => a.onclick = e => {
    e.preventDefault(); go(a.dataset.key); $('.tabs').scrollIntoView({behavior:'smooth'});
  });
  track.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if(Date.now() < lock) return;
      const mid = track.scrollLeft + track.clientWidth/2;
      const near = [...track.children].sort((a,b) =>
        Math.abs(a.offsetLeft + a.offsetWidth/2 - mid) - Math.abs(b.offsetLeft + b.offsetWidth/2 - mid))[0];
      setTheme(near.dataset.key);
    }, 90);
  });
  go('dan', false);
  addEventListener('resize', () => go(current, false));
} else {
  const q = new URLSearchParams(location.search).get('s');
  go(DATA[q] ? q : 'bm');
}
