// OneClick World: "Latest from the network" and "Featured series".
// Reads each country site's own blog list (data/blogs.json) live, so new stories on
// OneClick Ireland or OneClick Spain appear here automatically.
// To add another country: add it to SOURCES (its site needs a data/blogs.json).
(function () {
  var SOURCES = [
    { id: 'ireland', name: 'Ireland', base: 'https://oneclickireland.com/', json: 'https://oneclickireland.com/data/blogs.json' },
    { id: 'spain', name: 'Spain', base: 'https://oneclickspain.com', json: 'https://oneclickspain.com/data/blogs.json' }
  ];
  var FLAG = {
    ireland: 'linear-gradient(90deg,#169B62 0 33.3%,#fff 33.3% 66.6%,#FF883E 66.6%)',
    spain: 'linear-gradient(180deg,#AA151B 0 25%,#F1BF00 25% 75%,#AA151B 75%)'
  };
  // Cross-country series. Each link only shows once its "from" time (UTC) has passed.
  var SERIES = [
    { title: 'Ireland & Spain: 500 Years of Shared History', blurb: 'Kinsale, A Coruña, the Wild Geese and the Irish families who became Spanish, told from both sides.', items: [
      { site: 'ireland', label: 'Part One: the Irish connection', url: 'https://oneclickireland.com/blog-ireland-spain-500-years.html', from: '2026-11-17T00:00:00Z' },
      { site: 'spain', label: 'Part Two: the Irish families who became Spanish', url: 'https://oneclickspain.com/culture/irish-families-who-became-spanish.html', from: '2026-11-18T00:00:00Z' },
      { site: 'spain', label: 'Your surname story: readers’ call-out', url: 'https://oneclickspain.com/culture/surname-call.html', from: '2026-11-24T00:00:00Z' }
    ] },
    { title: 'The Atlantic Table', blurb: 'Two coasts, one ocean, and a lot in common on the plate: from Galway Bay to Galicia and the Basque Country.', items: [
      { site: 'ireland', label: 'From Galway Bay to Galicia', url: 'https://oneclickireland.com/blog-galway-to-galicia-food.html', from: '2026-11-26T09:00:00Z' },
      { site: 'ireland', label: 'Colcannon and caldo galego', url: 'https://oneclickireland.com/blog-colcannon-caldo-galego.html', from: '2026-11-26T09:00:00Z' },
      { site: 'spain', label: 'Galicia & the Basque Country: Atlantic kitchens', url: 'https://oneclickspain.com/culture/galicia-basque-atlantic-kitchens.html', from: '2026-11-26T09:00:00Z' }
    ] },
    { title: 'The Sound of the Atlantic: a music weekend', blurb: 'Uilleann pipes, the gaita and the Highland pipes, The Chieftains’ Santiago and Bill Whelan’s Caracena. With videos.', items: [
      { site: 'ireland', label: 'The Sound of the Atlantic', url: 'https://oneclickireland.com/blog-sound-of-the-atlantic.html', from: '2026-11-28T15:00:00Z' },
      { site: 'spain', label: 'The Music of Galicia', url: 'https://oneclickspain.com/culture/music-of-galicia.html', from: '2026-11-29T10:00:00Z' },
      { site: 'ireland', label: 'Caracena: from Kinsale to Titchfield Abbey', url: 'https://oneclickireland.com/blog-caracena.html', from: '2026-11-29T15:00:00Z' }
    ] }
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function abs(base, u) { return !u ? '' : /^https?:/.test(u) ? u : base.replace(/\/$/, '') + '/' + u.replace(/^\//, ''); }
  var now = new Date().toISOString();

  // ---- Featured series ----
  var sbox = document.getElementById('series');
  if (sbox) {
    var shown = SERIES.map(function (s) {
      var live = s.items.filter(function (i) { return i.from <= now; });
      return live.length ? { s: s, live: live } : null;
    }).filter(Boolean).reverse(); // newest series first
    sbox.innerHTML = shown.map(function (o) {
      return '<div class="series card"><div class="series-flags"><span style="background:' + FLAG.ireland + '"></span><span style="background:' + FLAG.spain + '"></span></div>' +
        '<h3>' + esc(o.s.title) + '</h3><p>' + esc(o.s.blurb) + '</p><ul>' + o.live.map(function (i) {
          return '<li><a href="' + esc(i.url) + '" target="_blank" rel="noopener"><span class="mini" style="background:' + FLAG[i.site] + '"></span>' + esc(i.label) + ' →</a></li>';
        }).join('') + '</ul></div>';
    }).join('');
  }

  // ---- Latest stories ----
  var grid = document.getElementById('stories');
  if (!grid) return;
  Promise.all(SOURCES.map(function (src) {
    return fetch(src.json, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var list = (d.blogs || []).filter(function (b) { return b.live !== false && (!b.from || b.from <= now); });
      return list.reverse().map(function (b) { return { src: src, b: b }; }); // newest first
    }).catch(function () { return []; });
  })).then(function (lists) {
    var total = lists.reduce(function (n, l) { return n + l.length; }, 0);
    var out = [], i = 0;
    while (out.length < 6 && lists.some(function (l) { return l[i]; })) {   // alternate countries
      lists.forEach(function (l) { if (l[i] && out.length < 6) out.push(l[i]); }); i++;
    }
    if (!out.length) { grid.innerHTML = '<p>Stories are loading…</p>'; return; }
    grid.innerHTML = out.map(function (o) {
      var b = o.b, url = abs(o.src.base, b.url), img = abs(o.src.base, b.image);
      return '<a class="tile story" href="' + esc(url) + '" target="_blank" rel="noopener">' +
        '<div class="story-img"' + (img ? ' style="background-image:url(\'' + esc(img) + '\')"' : '') + '><span class="story-flag" style="background:' + FLAG[o.src.id] + '"></span><span class="badge">OneClick ' + esc(o.src.name) + '</span></div>' +
        '<div class="body"><div class="stat">' + esc(b.tag || 'Story') + '</div><h3>' + esc(b.title) + '</h3><p>' + esc(b.blurb || '') + '</p><span class="go">Read on OneClick ' + esc(o.src.name) + ' →</span></div></a>';
    }).join('');
    var c = document.getElementById('story-count');
    if (c && total) c.textContent = total + ' stories and features published so far across our country sites, with new ones every week.';
  });
})();
