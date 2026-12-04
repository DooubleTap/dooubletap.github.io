/* dooubletap.github.io — home page script. No dependencies, no network requests.
   localStorage keys: lang, theme, notice-ok. */
(function(){
'use strict';

var root = document.documentElement;
var store = {
  get: function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set: function(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
};
function $(s, c){ return (c || document).querySelector(s); }
function $$(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function lang(){ return root.lang === 'en' ? 'en' : 'fr'; }
function t(fr, en){ return lang() === 'en' ? en : fr; }
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- language: markup is French, English lives in data-en ---------- */
function setLang(l){
  root.lang = l;
  $$('[data-en]').forEach(function(el){
    if(!el.hasAttribute('data-fr')) el.setAttribute('data-fr', el.innerHTML);
    el.innerHTML = el.getAttribute('data-' + l);
  });
  [['data-en-label', 'aria-label', 'label'], ['data-en-ph', 'placeholder', 'ph'], ['data-en-alt', 'alt', 'alt']].forEach(function(m){
    $$('[' + m[0] + ']').forEach(function(el){
      var k = 'data-fr-' + m[2];
      if(!el.hasAttribute(k)) el.setAttribute(k, el.getAttribute(m[1]) || '');
      el.setAttribute(m[1], el.getAttribute(l === 'en' ? m[0] : k));
    });
  });
  $$('[data-set-lang]').forEach(function(b){
    b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false');
  });
  store.set('lang', l);
  document.dispatchEvent(new CustomEvent('langchange'));
}
$$('[data-set-lang]').forEach(function(b){
  b.addEventListener('click', function(){ setLang(b.getAttribute('data-set-lang')); });
});

/* ---------- theme (button + double-click on the big name) ---------- */
function syncTheme(){
  var dark = root.getAttribute('data-theme') === 'dark';
  var m = $('meta[name=theme-color]');
  if(m) m.setAttribute('content', dark ? '#0a0c15' : '#f6f7fb');
}
function flip(){
  var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  store.set('theme', next);
  syncTheme();
}
var tb = $('#theme-btn');
if(tb) tb.addEventListener('click', flip);
syncTheme();

/* ---------- privacy notice ---------- */
var notice = $('#notice');
if(notice && !store.get('notice-ok')){
  notice.hidden = false;
  $('button', notice).addEventListener('click', function(){ notice.hidden = true; store.set('notice-ok', '1'); });
}

/* ---------- reveal on scroll ---------- */
if('IntersectionObserver' in window && !reduce){
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(function(el){ io.observe(el); });
  var links = $$('.nav a.l');
  var spy = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting) links.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  links.forEach(function(a){ var s = $(a.getAttribute('href')); if(s) spy.observe(s); });
}else{
  $$('.rv').forEach(function(el){ el.classList.add('in'); });
}

/* ---------- hero: interactive jobsite.im board ---------- */
var brows = $('#b-rows');
if(brows){
  var U = [
    ['Truck 1','Alex A.','7:00',true,1], ['Truck 2','Blake B.','12:00',false,0], ['Truck 4','Drew D.','8:00',false,0],
    ['Truck 5','Elliot E.','7:00',true,2], ['Van 1','Jordan J.','16:00',true,3], ['Van 2','Sam S.','6:30',true,0]
  ].map(function(u){ return {u:u[0], n:u[1], t:u[2], c:u[3], s:u[4]}; });
  var STAT = function(){ return [t('Prévue','Planned'), t('En cours','In progress'), t('Terminée','Done'), 'T/S']; };
  var bday = $('#b-day'), bprog = $('#b-prog'), bcount = $('#b-count'), paused = 0;
  var drawBoard = function(){
    var st = STAT(), done = 0;
    brows.innerHTML = U.map(function(r, i){
      if(r.c) done++;
      return '<li><span class="u">' + r.u + '</span><span class="n">' + r.n + '</span><span class="tm">' + r.t + '</span>' +
        '<button type="button" class="chip s' + r.s + '" data-i="' + i + '" data-a="s" aria-label="' + t('Changer le statut', 'Change status') + '">' + st[r.s] + '</button>' +
        '<button type="button" class="chk' + (r.c ? ' on' : '') + '" data-i="' + i + '" data-a="c" aria-pressed="' + r.c + '" aria-label="' + t('Confirmer', 'Confirm') + '">✓</button></li>';
    }).join('');
    bprog.style.width = (done / U.length * 100) + '%';
    bcount.textContent = done + ' ' + t('sur', 'of') + ' ' + U.length + ' ' + t('confirmées', 'confirmed');
    bday.textContent = t('Mardi', 'Tuesday');
  };
  brows.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var r = U[+b.getAttribute('data-i')];
    if(b.getAttribute('data-a') === 'c') r.c = !r.c; else r.s = (r.s + 1) % 4;
    paused = Date.now(); drawBoard();
  });
  drawBoard();
  document.addEventListener('langchange', drawBoard);
  if(!reduce) setInterval(function(){
    if(Date.now() - paused < 6000 || document.hidden) return;
    var open = U.filter(function(r){ return !r.c; });
    if(open.length){ open[0].c = true; if(open[0].s === 0) open[0].s = 1; }
    else{ U[1].c = false; U[2].c = false; U[1].s = 0; U[2].s = 0; }
    drawBoard();
  }, 2600);
}

/* ---------- screenshot tilt ---------- */
if(!reduce && window.matchMedia && matchMedia('(hover:hover)').matches){
  $$('.shot').forEach(function(w){
    var inn = $('.shot-in', w);
    w.addEventListener('pointermove', function(e){
      var r = w.getBoundingClientRect();
      inn.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 8).toFixed(2) + 'deg');
      inn.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2) + 'deg');
    });
    w.addEventListener('pointerleave', function(){ inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--ry', '0deg'); });
  });
}

/* ---------- GitHub snapshot ---------- */
var GH = window.GH_DATA;
if(GH){
  var repos = GH.repos, own = repos.filter(function(r){ return !r.fork; });
  var repoLangs = function(r){
    var L = r.langs, tot = 0, out = [], k;
    if(L){ for(k in L) tot += L[k]; for(k in L) if(L[k] / tot >= .2) out.push(k); }
    if(!out.length && r.lang) out.push(r.lang);
    return out;
  };
  var langCount = {};
  own.forEach(function(r){ repoLangs(r).forEach(function(l){ langCount[l] = (langCount[l] || 0) + 1; }); });
  var stars = repos.reduce(function(s, r){ return s + r.stars; }, 0);

  var fill = function(){
    var vals = {
      public_repos: GH.user.public_repos, own: own.length, forks: repos.length - own.length,
      stars: stars, followers: GH.user.followers, since: GH.user.created.slice(0, 4)
    };
    $$('[data-gh]').forEach(function(el){ el.textContent = vals[el.getAttribute('data-gh')]; });
    $$('[data-gh-date]').forEach(function(el){
      el.textContent = new Date(GH.generated + 'T12:00:00').toLocaleDateString(lang() === 'en' ? 'en-CA' : 'fr-CA', {year:'numeric', month:'long', day:'numeric'});
    });
    $$('a[data-lang]').forEach(function(a){
      var n = langCount[a.getAttribute('data-lang')] || 0, s = $('sup', a);
      if(!s && n){ s = document.createElement('sup'); a.appendChild(s); }
      if(s) s.textContent = n || '';
    });
  };

  var bars = $('#lang-bars');
  var drawBars = function(){
    if(!bars) return;
    var list = Object.keys(langCount).map(function(k){ return [k, langCount[k]]; })
      .sort(function(a, b){ return b[1] - a[1]; }).slice(0, 8);
    var max = list.length ? list[0][1] : 1;
    bars.innerHTML = list.map(function(p){
      return '<li><span class="name">' + esc(p[0]) + '</span>' +
        '<span class="track" role="presentation"><span class="fill" data-w="' + (p[1] / max * 100).toFixed(1) + '"></span></span>' +
        '<span class="n">' + p[1] + '</span></li>';
    }).join('');
    bars.setAttribute('aria-label', list.map(function(p){ return p[0] + ': ' + p[1]; }).join(', '));
  };

  var years = $('#years'), ylabels = $('#year-labels');
  var drawYears = function(){
    if(!years) return;
    var first = 9999, last = new Date(GH.generated).getFullYear(), by = {}, y;
    repos.forEach(function(r){
      y = +r.created.slice(0, 4); if(y < first) first = y;
      by[y] = by[y] || {own:0, fork:0}; by[y][r.fork ? 'fork' : 'own']++;
    });
    var max = 0;
    for(y = first; y <= last; y++){ var b = by[y] || {own:0, fork:0}; max = Math.max(max, b.own + b.fork); }
    var cols = '', labs = '', desc = [];
    for(y = first; y <= last; y++){
      var c = by[y] || {own:0, fork:0}, tot = c.own + c.fork;
      desc.push(y + ': ' + c.own + ' / ' + c.fork);
      cols += '<div class="year" title="' + y + ' — ' + c.own + ' ' + t('perso', 'own') + ', ' + c.fork + ' forks">' +
        '<span class="tot" data-h="' + (tot / max * 100) + '">' + (tot || '') + '</span>' +
        '<span class="seg own" data-h="' + (c.own / max * 100) + '"></span>' +
        '<span class="seg fork" data-h="' + (c.fork / max * 100) + '"></span></div>';
      labs += '<span>' + String(y).slice(2) + '</span>';
    }
    years.innerHTML = cols; ylabels.innerHTML = labs;
    years.setAttribute('aria-label', t('Nouveaux dépôts par année (perso / forks) : ', 'New repositories per year (own / forks): ') + desc.join(', '));
  };

  var animate = function(){
    $$('#lang-bars .fill').forEach(function(f){ f.style.width = f.getAttribute('data-w') + '%'; });
    $$('#years .seg').forEach(function(s){ s.style.height = s.getAttribute('data-h') + '%'; });
    $$('#years .tot').forEach(function(s){ s.style.bottom = s.getAttribute('data-h') + '%'; });
  };

  var list = $('#repo-list'), q = $('#repo-q'), sel = $('#repo-lang'), more = $('#repo-more'), count = $('#repo-count');
  var type = 'all', shown = 12;
  var drawRepos = function(){
    if(!list) return;
    var term = (q.value || '').trim().toLowerCase(), lf = sel.value;
    var rs = repos.filter(function(r){
      if(type === 'own' && r.fork) return false;
      if(type === 'fork' && !r.fork) return false;
      if(lf && r.lang !== lf) return false;
      if(term && (r.name + ' ' + r.desc).toLowerCase().indexOf(term) < 0) return false;
      return true;
    }).sort(function(a, b){ return a.pushed < b.pushed ? 1 : -1; });
    var loc = lang() === 'en' ? 'en-CA' : 'fr-CA';
    list.innerHTML = rs.slice(0, shown).map(function(r){
      var d = new Date(r.pushed + 'T12:00:00').toLocaleDateString(loc, {year:'numeric', month:'short'});
      return '<li class="repo">' +
        '<a class="nm" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.name) + '</a>' +
        '<p>' + (r.desc ? esc(r.desc) : t('Pas de description.', 'No description.')) + '</p>' +
        '<div class="rm">' + (r.lang ? '<span>' + esc(r.lang) + '</span>' : '') +
        (r.stars ? '<span>★ ' + r.stars + '</span>' : '') +
        '<span>' + d + '</span>' +
        (r.fork ? '<span class="fk">fork</span>' : '') + '</div></li>';
    }).join('') || '<li class="empty">' + t('Aucun dépôt ne correspond.', 'No repository matches.') + '</li>';
    more.hidden = rs.length <= shown;
    count.textContent = Math.min(shown, rs.length) + ' / ' + rs.length;
  };
  if(list){
    var ls = {};
    repos.forEach(function(r){ if(r.lang) ls[r.lang] = (ls[r.lang] || 0) + 1; });
    Object.keys(ls).sort().forEach(function(l){
      var o = document.createElement('option'); o.value = l; o.textContent = l + ' (' + ls[l] + ')'; sel.appendChild(o);
    });
    q.addEventListener('input', function(){ shown = 12; drawRepos(); });
    sel.addEventListener('change', function(){ shown = 12; drawRepos(); });
    $$('#repo-type button').forEach(function(b){
      b.addEventListener('click', function(){
        type = b.getAttribute('data-type'); shown = 12;
        $$('#repo-type button').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        drawRepos();
      });
    });
    more.addEventListener('click', function(){ shown += 12; drawRepos(); });
  }

  var drawAll = function(){ fill(); drawBars(); drawYears(); drawRepos(); };
  drawAll();
  var charts = $('#charts'), drawn = false;
  var go = function(){ drawn = true; requestAnimationFrame(function(){ requestAnimationFrame(animate); }); };
  if(charts && 'IntersectionObserver' in window && !reduce){
    var cio = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ go(); cio.disconnect(); } }, {threshold:.25});
    cio.observe(charts);
  }else go();
  document.addEventListener('langchange', function(){ drawAll(); if(drawn) animate(); });
}

$$('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
if(store.get('lang') === 'en') setLang('en');
})();
