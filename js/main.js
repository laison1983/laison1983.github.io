const stage = document.getElementById('stage');
const phone = matchMedia('(max-width:900px), (max-width:1100px) and (orientation:portrait)');
const fit = () => {
  // 手機版：介紹卡移出地圖畫布，改為底部彈出
  const home = document.querySelector(phone.matches ? '#works' : '#works .canvas');
  document.querySelectorAll('.panel').forEach(p => p.parentElement !== home && home.append(p));
  stage.style.setProperty('--m', document.documentElement.clientWidth / 610);
  if (phone.matches) return;
  const s = Math.min(innerWidth / 1540, innerHeight / 868);
  const w = innerWidth / s, h = innerHeight / s;
  const set = (name, v) => stage.style.setProperty(name, v);
  set('--s', s);
  set('--w', w + 'px');
  set('--h', h + 'px');
  set('--k', Math.min((w - 321) / 1219, (h - 47) / 821));
  const mw = w - 321, mh = h - 47; // 旅程頁鋪滿畫面，同時保留全部文字
  set('--j', Math.min(Math.max(mw / 1219, mh / 821), mh / 700, mw / 1170));
};
addEventListener('resize', fit);
fit();

// 依網址 # 切換頁面
let timer;
const light = r => {
  clearTimeout(timer);
  document.querySelectorAll('#works [data-r]:not(path)').forEach(e => e.classList.toggle('on', e.dataset.r === r));
};
function show() {
  const page = document.getElementById(location.hash.slice(1)) || document.getElementById('journey');
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p === page));
  page.scrollTop = 0;
  scrollTo(0, 0);
  stage.classList.toggle('detail', page.id.startsWith('trip-'));
  document.querySelector('.return').href = page.id === 'trip-fukuoka' ? '#plan' : '#works';
  light(null);
}
// 進出福岡行程、進入地區行程時播放轉場，畫面遮住後才換頁
const fx = document.getElementById('fx');
let swapTimer, endTimer;
let last = location.hash.slice(1);
addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  const road = id === 'trip-fukuoka' || (last === 'trip-fukuoka' && id === 'plan');
  const play = (road || id.startsWith('trip-')) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  last = id;
  clearTimeout(swapTimer);
  clearTimeout(endTimer);
  fx.className = '';
  if (!play) return show();
  const region = id.replace('trip-', '');
  const card = document.querySelector(`.panel[data-r="${region}"] img`);
  fx.querySelector('b').textContent = road ? '新世紀福岡騎士' : card.alt;
  fx.querySelector('small').textContent = road ? 'Fukuoka' : region;
  void fx.offsetWidth; // 重新啟動動畫
  fx.className = road ? 'road' : 'shoji';
  swapTimer = setTimeout(show, 700);
  endTimer = setTimeout(() => fx.className = '', 1700);
});
show();

// 電腦版：滑鼠滑過地區即顯示介紹卡
const touchLayout = matchMedia('(max-width:900px), (max-width:1100px) and (orientation:portrait)');
document.querySelectorAll('#works path').forEach(p => {
  p.addEventListener('mouseenter', () => { if (!touchLayout.matches) light(p.dataset.r); });
  p.addEventListener('mouseleave', () => { if (!touchLayout.matches) later(); });
});
document.querySelectorAll('.panel').forEach(p => {
  p.addEventListener('mouseenter', () => clearTimeout(timer));
  p.addEventListener('mouseleave', () => { if (!touchLayout.matches) later(); });
});
// 地圖：點擊地區才顯示介紹卡；點空白處、按 × 或 Esc 關閉
document.querySelectorAll('#works path').forEach(p => {
  p.addEventListener('click', () => light(p.dataset.r));
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); light(p.dataset.r); } });
});
document.getElementById('works').addEventListener('click', e => { if (!e.target.closest('path, .panel, .chips')) light(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') light(null); });

// 手機版：地區按鈕與關閉鈕
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => light(b.dataset.go)));
document.querySelectorAll('.close').forEach(b => b.addEventListener('click', () => light(null)));

// 開場動畫：首次進入或點 logo 時播放，結束後進入旅程頁
const opening = document.getElementById('opening');
let introTimer;
function finishIntro() {
  clearTimeout(introTimer);
  opening.classList.add('done');
  if (location.hash !== '#journey') location.hash = 'journey';
}
function playIntro() {
  clearTimeout(introTimer);
  opening.classList.remove('done', 'play');
  void opening.getBoundingClientRect(); // 重新啟動動畫
  opening.classList.add('play');
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  introTimer = setTimeout(finishIntro, quick ? 1500 : 7800);
}
opening.querySelector('button').addEventListener('click', finishIntro);
addEventListener('hashchange', () => { if (location.hash === '#intro') playIntro(); });
playIntro();

// 手機、平板：下拉選單，並把標語移到頁尾
const side = document.querySelector('aside');
const menu = side.querySelector('.menu');
const openMenu = on => { side.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => openMenu(!side.classList.contains('open')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) openMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
addEventListener('hashchange', () => openMenu(false));
const compact = matchMedia('(max-width:900px), (max-width:1100px) and (orientation:portrait)');
const sig = document.querySelector('.sig');
const placeBrand = () => document.querySelector(compact.matches ? '.brandline' : 'aside').append(sig);
compact.addEventListener('change', placeBrand);
placeBrand();

// 避免段落最後一行只剩一兩個字：把結尾幾個字綁在一起
document.querySelectorAll('.zh, .jp, .story p, .text p, .plan p, .guide-list li, .guide-list header p, .bye').forEach(el => {
  const node = el.lastChild;
  if (!node || node.nodeType !== 3 || node.length < 6) return;
  const tail = document.createElement('span');
  tail.className = 'nw';
  tail.textContent = node.splitText(node.length - 4).textContent;
  el.lastChild.remove();
  el.append(tail);
});

addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('kbd'); });
addEventListener('pointerdown', () => document.body.classList.remove('kbd'));
