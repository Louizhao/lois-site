/* LOWKEY app logic — rail, modal, i18n, saved (localStorage). No external deps. */
(function(){
'use strict';
function isTouch(){ return window.matchMedia && window.matchMedia('(hover:none)').matches; }
var $ = function(s){ return document.querySelector(s); };
var state = {
  hover: false,
  lang: localStorage.getItem('lk_lang') || 'en',
  saved: JSON.parse(localStorage.getItem('lk_saved') || '[]'),
  filter: 'all',
  active: 0,          // index inside filtered list
  modal: null,        // piece object
  view: 'front',
  size: null
};
function t(k){ return I18N[state.lang][k]; }
function pad(n){ return n < 10 ? '0' + n : '' + n; }
function filtered(){
  if (state.filter === 'all') return PIECES;
  return PIECES.filter(function(p){ return p.type === state.filter; });
}
function imgSrc(p, view){ return 'assets/webp/piece-' + pad(p.n) + '-' + view; }

/* ---------- placeholder until real photos arrive ---------- */
function placeholder(p, view){
  var shapes = {
    front: '<path d="M150 96 L150 78 M150 78 q-6 -14 6 -14 q12 0 6 14" stroke="#b98a5a" stroke-width="4" fill="none"/><path d="M150 96 L96 120 L104 250 L118 250 L124 150 L150 158 L176 150 L182 250 L196 250 L204 120 Z" fill="#d9d9d9" stroke="#c4c4c4"/>',
    side:  '<path d="M150 96 L150 78 M150 78 q-6 -14 6 -14 q12 0 6 14" stroke="#b98a5a" stroke-width="4" fill="none"/><path d="M150 96 L126 120 L132 250 L170 250 L176 120 Z" fill="#d9d9d9" stroke="#c4c4c4"/>',
    detail:'<rect x="96" y="110" width="108" height="140" fill="#d9d9d9"/><path d="M96 160 q54 26 108 0 M96 200 q54 26 108 0" stroke="#c4c4c4" stroke-width="3" fill="none"/>'
  };
  var label = pad(p.n) + ' · ' + view.toUpperCase() + (state.lang==='zh' ? ' · 待替换图片' : ' · IMAGE PENDING');
  if (!shapes[view]) view = 'front';
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">' +
    '<rect width="300" height="400" fill="#fafafa"/>' + shapes[view] +
    '<text x="150" y="330" font-family="Helvetica,Arial,sans-serif" font-size="13" fill="#9a9a9a" text-anchor="middle" letter-spacing="2">' + label + '</text>' +
    '<text x="150" y="352" font-family="Helvetica,Arial,sans-serif" font-size="12" fill="#c0c0c0" text-anchor="middle">' + p.name[state.lang==='zh'?'z':'e'] + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function videoPlaceholder(p){
  var zh = state.lang === 'zh';
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#f7f7f7"/>' +
    '<circle cx="150" cy="176" r="34" fill="none" stroke="#c9c9c9" stroke-width="2"/><path d="M143 163 L163 176 L143 189 Z" fill="#c9c9c9"/>' +
    '<text x="150" y="248" font-family="Helvetica,Arial,sans-serif" font-size="12" fill="#9a9a9a" text-anchor="middle" letter-spacing="2">' + (zh ? '视频待添加' : 'VIDEO PENDING') + '</text>' +
    '<text x="150" y="272" font-family="Menlo,Consolas,monospace" font-size="10" fill="#bdbdbd" text-anchor="middle">assets/videos/piece-' + pad(p.n) + '.mp4</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function setImg(imgEl, p, view, fb){
  imgEl.onerror = function(){
    if (imgEl.dataset.stage === undefined || imgEl.dataset.stage === '0'){ imgEl.dataset.stage='1'; imgEl.src = imgSrc(p,view)+'.png'; }
    else if (imgEl.dataset.stage === '1'){ imgEl.dataset.stage='2'; imgEl.src = imgSrc(p,view)+'.jpg'; }
    else { imgEl.onerror = null; if (fb) setImg(imgEl, p, fb); else imgEl.src = placeholder(p, view); }
  };
  imgEl.dataset.stage = '0';
  imgEl.src = imgSrc(p, view) + '.webp';
}

/* ---------- i18n ---------- */
function applyLang(){
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i=0;i<nodes.length;i++){ var k = nodes[i].getAttribute('data-i18n'); if (t(k)) nodes[i].textContent = t(k); }
  $('#langBtn').textContent = state.lang === 'en' ? '中文' : 'EN';
  renderTabs(); renderRail(false); updateBar(); renderGrid(); renderStudio(); setTimeout(initReveal, 0);
  if (state.modal) fillModal(state.modal);
}

/* ---------- tabs ---------- */
function renderTabs(){
  var wrap = $('#tabs'); wrap.innerHTML = '';
  var defs = [['all',PIECES.length],['outerwear',count('outerwear')],['shirt',count('shirt')],['dress',count('dress')]];
  defs.forEach(function(d){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab' + (state.filter===d[0] ? ' active':'');
    b.innerHTML = t('tab.'+d[0]) + ' <sup>' + d[1] + '</sup>';
    b.onclick = function(){ state.filter = d[0]; renderTabs(); renderRail(true); state.active = 0; updateBar(); };
    wrap.appendChild(b);
  });
}
function count(type){ return PIECES.filter(function(p){ return p.type===type; }).length; }

/* ---------- rail ---------- */
function renderRail(animate){
  var track = $('#railTrack'); track.innerHTML = '';
  var list = filtered();
  list.forEach(function(p, i){
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'piece' + (animate ? ' hang' : '');
    el.style.setProperty('--i', i);
    el.style.setProperty('--rot', [-14,-14,-14,-14,-14,-14,-14,-14,-14,-14][p.n-1] + 'deg');
    el.style.setProperty('--len', p.len || 1);
    var gwrap = document.createElement('span'); gwrap.className = 'garment';
    var imgS = document.createElement('img'); imgS.className = 'g-side' + (p.pseudo ? ' pseudo' : ''); imgS.alt = p.name.e;
    setImg(imgS, p, p.pseudo ? 'front' : 'side');
    var imgF = document.createElement('img'); imgF.className = 'g-front'; imgF.alt = p.name.e;
    setImg(imgF, p, 'front');
    gwrap.appendChild(imgS); gwrap.appendChild(imgF);
        var lab = document.createElement('span');
    lab.className = 'plabel';
    lab.innerHTML = '<b>• ' + pad(p.n) + '</b><span class="pname"> — ' + p.name.e.toUpperCase() + '</span>';
    el.appendChild(gwrap); el.appendChild(lab);
    el.addEventListener('animationend', function(ev){ if (ev.animationName === 'hang') el.classList.remove('hang'); });
    el.onmouseenter = function(){ el.classList.remove('hang'); state.active = i; updateBar(); markActive(); };
    el.onclick = function(ev){
      if (isTouch()) {
        ev.stopPropagation();
        if (Date.now() < suppressClick) return;
        var now = Date.now();
        if (lastTapIdx === i && now - lastTapTime < 320) { lastTapTime = 0; openModal(p); return; }
        lastTapIdx = i; lastTapTime = now;
        focusIndex(i);
      } else { openModal(p); }
    };
    track.appendChild(el);
  });
  markActive();
}
function markActive(){
  var els = document.querySelectorAll('.piece');
  for (var i=0;i<els.length;i++) els[i].classList.toggle('active', state.hover && i===state.active);
}
function updateBar(){
  var list = filtered();
  var p = list[Math.min(state.active, list.length-1)];
  if (!p) return;
  var L = state.lang==='zh' ? 'z' : 'e';
  $('#barIndex').textContent = pad(p.n) + t('of') + pad(PIECES.length);
  $('#barCat').textContent = p.cat[L];
  $('#barName').textContent = p.name[L];
}

/* ---------- grid ---------- */
function renderGrid(){
  var g = $('#grid'); g.innerHTML = '';
  PIECES.forEach(function(p, i){
    var L = state.lang==='zh' ? 'z' : 'e';
    var c = document.createElement('article');
    c.className = 'card';
    var img = document.createElement('img');
    setImg(img, p, 'grid', 'front'); img.alt = p.name.e;
    img.onclick = function(){ openModal(p); };
    var meta = document.createElement('div'); meta.className = 'card-meta';
    meta.innerHTML = '<h4>' + p.name[L] + ' <span class="arr">↗</span></h4><p class="eyebrow">' + p.cat[L] + '</p>';
    var top = document.createElement('div'); top.className = 'card-top';
    top.innerHTML = '<span class="micro dim">' + pad(p.n) + '</span>';
    var plus = document.createElement('button');
    plus.type='button'; plus.className='plus' + (isSaved(p.n)? ' on':''); plus.textContent = isSaved(p.n)?'✓':'+';
    plus.onclick = function(){ toggleSave(p.n); plus.textContent = isSaved(p.n)?'✓':'+'; plus.classList.toggle('on', isSaved(p.n)); };
    top.appendChild(plus);
    c.appendChild(top); c.appendChild(img); c.appendChild(meta);
    c.classList.add('reveal'); c.style.transitionDelay = ((i%4)*70) + 'ms';
    g.appendChild(c);
  });
}
function renderStudio(){
  var fig = $('#studioImg'); fig.innerHTML = '';
  var cap = $('#studioCap');
  cap.textContent = t('studio.cap');
  var img = document.createElement('img'); img.alt = 'LOIS';
  var cands = ['assets/studio/lois-brand-ambassador.webp','assets/studio/lois-brand-ambassador.png','assets/studio/lois-brand-ambassador.jpg'];
  var i = 0;
  img.onload = function(){ document.querySelector('.studio-fig').classList.add('photo'); };
  img.onerror = function(){
    i++;
    if (i < cands.length) { img.src = cands[i]; return; }
    img.onerror = null;
    document.querySelector('.studio-fig').classList.remove('photo');
    setImg(img, PIECES[9], 'front');
  };
  img.src = cands[0];
  fig.appendChild(img);
}

/* ---------- saved ---------- */
function isSaved(n){ return state.saved.indexOf(n) > -1; }
function toggleSave(n){
  if (isSaved(n)) state.saved = state.saved.filter(function(x){ return x!==n; });
  else state.saved.push(n);
  localStorage.setItem('lk_saved', JSON.stringify(state.saved));
  $('#savedCount').textContent = state.saved.length;
}

/* ---------- modal ---------- */
function openModal(p){
  state.modal = p; state.view = 'front'; state.size = null;
  fillModal(p);
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  history.replaceState(null,'','#piece-' + pad(p.n));
}
function closeModal(){
  state.modal = null;
  $('#modal').hidden = true;
  document.body.style.overflow = '';
  history.replaceState(null,'',location.pathname);
}
function fillModal(p){
  var L = state.lang==='zh' ? 'z' : 'e';
  $('#sheetRef').textContent = t('modal.ref') + pad(p.n);
  $('#mCat').textContent = p.cat[L];
  $('#mName').textContent = p.name[L];
  $('#mDesc').textContent = p.desc[L];
  $('#mTag').textContent = t('modal.tag');
  var v = $('#views'); v.innerHTML = '';
  ['front','side','look','video'].forEach(function(key, i){
    var b = document.createElement('button');
    b.type='button'; b.className='view-tab'+(state.view===key?' active':'');
    b.textContent = t('view.'+key);
    b.onclick = function(){ state.view = key; fillModal(p); };
    v.appendChild(b);
  });
  var im = $('#viewImg'), vd = $('#viewVid');
  im.classList.remove('zoomed');
  if (state.view === 'video') {
    $('#viewBox').classList.add('is-video');
    im.style.display = 'none';
    vd.style.display = 'block';
    var n2 = pad(p.n);
    var tryPoster = 0, posters = ['assets/videos/web/piece-'+n2+'-poster.webp','assets/videos/piece-'+n2+'\u5c01\u9762.jpg','assets/videos/piece-'+n2+'-cover.jpg','assets/videos/piece-'+n2+'-poster.webp'];
    var trySrc = 0, vids = ['assets/videos/web/piece-'+n2+'.mp4','assets/videos/piece-'+n2+'.mp4'];
    vd.onerror = function(){
      trySrc++;
      if (trySrc < vids.length) { vd.src = vids[trySrc]; vd.load(); }
      else { vd.style.display='none'; vd.removeAttribute('src'); im.style.display='block'; im.src = videoPlaceholder(p); }
    };
    vd.poster = posters[0];
    vd.src = vids[0];
    vd.load();
    var pv = new Image();
    pv.onerror = function(){ if (++tryPoster < posters.length) { pv.src = posters[tryPoster]; } };
    pv.onload = function(){ vd.poster = pv.src; };
    pv.src = posters[0];
  } else {
    $('#viewBox').classList.remove('is-video');
    vd.pause(); vd.style.display = 'none'; vd.removeAttribute('src');
    im.style.display = 'block';
    setImg(im, p, state.view);
  }
  var s = $('#sizes'); s.innerHTML = '';
  SIZES.forEach(function(z){
    var b = document.createElement('button');
    b.type='button'; b.className='size'+(state.size===z?' active':''); b.textContent=z;
    b.onclick = function(){ state.size = z; fillModal(p); };
    s.appendChild(b);
  });
  var dl = $('#detailList'); dl.innerHTML = '';
  p.det[L].forEach(function(d){ var li=document.createElement('li'); li.textContent=d; dl.appendChild(li); });
  var sv = $('#saveBtn');
  sv.textContent = isSaved(p.n) ? t('modal.saved') : t('modal.save');
  sv.classList.toggle('is-saved', isSaved(p.n));
}

/* ---------- wiring ---------- */
function init(){
  $('#savedCount').textContent = state.saved.length;
  applyLang();

  $('#langBtn').onclick = function(){
    state.lang = state.lang==='en' ? 'zh' : 'en';
    localStorage.setItem('lk_lang', state.lang);
    applyLang();
  };
  $('#replayBtn').onclick = function(){ renderRail(true); bindRailSwipe(); };
  $('#prevBtn').onclick = function(){ step(-1); };
  $('#nextBtn').onclick = function(){ step(1); };
  $('#exploreBtn').onclick = function(){ var l=filtered(); openModal(l[Math.min(state.active,l.length-1)]); };
  $('#closeBtn').onclick = closeModal;
  $('#modalBg').onclick = closeModal;
  document.addEventListener('click', function(e){
    if (!isTouch() || !state.hover) return;
    if (!e.target.closest || !e.target.closest('#railTrack')) { state.hover = false; markActive(); var w = $('#railWrap'); if (w) w.classList.remove('locked'); }
  });
  document.addEventListener('keydown', function(e){
    if (e.key==='Escape') closeModal();
    if (state.modal) return;
    if (e.key==='ArrowRight') step(1);
    if (e.key==='ArrowLeft') step(-1);
  });
  $('#saveBtn').onclick = function(){ if(!state.modal) return; toggleSave(state.modal.n); fillModal(state.modal); renderGrid(); };
  $('#copyBtn').onclick = function(){
    if (!state.modal) return;
    var url = location.origin ? location.href.split('#')[0] + '#piece-' + pad(state.modal.n) : location.href.split('#')[0] + '#piece-' + pad(state.modal.n);
    var btn = $('#copyBtn span');
    function done(){ btn.textContent = t('copied'); setTimeout(function(){ btn.textContent = t('modal.copy'); }, 1200); }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done);
    else { var ta=document.createElement('textarea'); ta.value=url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
  };
  var vbEl = $('#viewBox'), vimEl = $('#viewImg');
  vbEl.setAttribute('data-zoomhint', state.lang === 'zh' ? '移动放大' : 'move to zoom');
  function zoomFollow(e){
    if (state.view === 'video') return;
    var r = vbEl.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
    if (px < 0) px = 0; if (px > 100) px = 100;
    if (py < 0) py = 0; if (py > 100) py = 100;
    vimEl.style.transformOrigin = px + '% ' + py + '%';
    vimEl.classList.add('zoomed');
  }
  vbEl.addEventListener('mousemove', zoomFollow);
  vbEl.addEventListener('mouseleave', function(){ vimEl.classList.remove('zoomed'); });
  vbEl.addEventListener('click', function(e){
    if (window.matchMedia('(hover:none)').matches) zoomFollow(e);
  });
  vbEl.addEventListener('touchmove', function(e){ if (e.touches[0]) zoomFollow(e.touches[0]); }, {passive:true});
  vbEl.addEventListener('touchend', function(){ vimEl.classList.remove('zoomed'); });

  var m = location.hash.match(/piece-(\d+)/);
  if (m){ var n = parseInt(m[1],10); var p = PIECES.filter(function(x){return x.n===n;})[0]; if (p) setTimeout(function(){ openModal(p); }, 400); }
}
var suppressClick = 0;
var lastTapIdx = -1, lastTapTime = 0;
function focusIndex(i){
  var l = filtered(); if (!l.length) return;
  if (i < 0) i = 0; if (i > l.length - 1) i = l.length - 1;
  state.active = i; state.hover = true;
  updateBar(); markActive();
  var wrap = $('#railWrap'); if (wrap) wrap.classList.add('locked');
  var el = document.querySelectorAll('.piece')[i];
  if (el) el.scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'});
}
function bindRailSwipe(){
  var wrap = $('#railWrap'); if (!wrap || wrap.dataset.swipe) return;
  wrap.dataset.swipe = '1';
  var x0 = 0, y0 = 0, dx = 0, dy = 0, live = false;
  wrap.addEventListener('touchstart', function(e){
    if (!isTouch() || !state.hover) { live = false; return; }
    var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; dy = 0; live = true;
  }, {passive:true});
  wrap.addEventListener('touchmove', function(e){
    if (!live) return; var t = e.touches[0]; dx = t.clientX - x0; dy = t.clientY - y0;
  }, {passive:true});
  wrap.addEventListener('touchend', function(){
    if (!live) return; live = false;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    var dir = dx < 0 ? 1 : -1;              // finger left -> next (right side)
    var l = filtered();
    var ni = state.active + dir;
    if (ni < 0 || ni > l.length - 1) return; // stop at the ends
    suppressClick = Date.now() + 600;
    focusIndex(ni);
  });
}
function step(d){
  var l = filtered(); if(!l.length) return;
  state.active = (state.active + d + l.length) % l.length;
  updateBar(); markActive();
  var el = document.querySelectorAll('.piece')[state.active];
  if (el) el.scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'});
}
function initReveal(){
  var els = document.querySelectorAll('.reveal, .grid-sec .sec-title, .studio-text, .studio-fig');
  if (!('IntersectionObserver' in window)){ for (var i=0;i<els.length;i++) els[i].classList.add('in'); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  for (var j=0;j<els.length;j++){ els[j].classList.add('reveal'); io.observe(els[j]); }
}
document.addEventListener('DOMContentLoaded', function(){ init(); renderRail(true); bindRailSwipe(); });
window.addEventListener('load', initReveal);
})();
