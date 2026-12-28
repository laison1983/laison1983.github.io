const stage = document.getElementById('stage');
const fit = () => {
  const s = Math.min(innerWidth / 1540, innerHeight / 868);
  const w = innerWidth / s, h = innerHeight / s;
  const set = (name, v) => stage.style.setProperty(name, v);
  set('--s', s);
  set('--w', w + 'px');
  set('--h', h + 'px');
  set('--k', Math.min((w - 321) / 1219, (h - 47) / 821));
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
  stage.classList.toggle('detail', page.id.startsWith('trip-'));
  document.querySelector('.return').href = page.id === 'trip-fukuoka' ? '#plan' : '#works';
  light(null);
}
addEventListener('hashchange', show);
show();

// 地圖：滑鼠移到地區即顯示介紹卡
const later = () => { clearTimeout(timer); timer = setTimeout(() => light(null), 600); };
document.querySelectorAll('#works path').forEach(p => {
  ['mouseenter', 'focus', 'click'].forEach(ev => p.addEventListener(ev, () => light(p.dataset.r)));
  p.addEventListener('mouseleave', later);
});
document.querySelectorAll('.panel').forEach(p => {
  p.addEventListener('mouseenter', () => clearTimeout(timer));
  p.addEventListener('mouseleave', later);
});
