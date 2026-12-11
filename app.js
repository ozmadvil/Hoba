(function () {
  var D = window.HOBA_DATA;
  var WISH_KEY = "hoba_wishlist";
  var DAY = 86400000;
  var STORE = { products: [], source: "sample", updated: null };

  var LOGO =
    '<svg viewBox="0 0 150 44" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hoba">' +
      '<g transform="rotate(-12 22 22)">' +
        '<path d="M8 10 h22 l10 12 l-10 12 h-22 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4z" fill="#ffcf3f"/>' +
        '<circle cx="31" cy="22" r="3.2" fill="#5b3df5"/>' +
        '<text x="16" y="28" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="17" fill="#5b3df5">!</text>' +
      '</g>' +
      '<text x="48" y="31" font-family="Arial Rounded MT Bold, Arial Black, Arial, sans-serif" font-weight="900" font-size="27" fill="#1d1a3a" letter-spacing="-0.5">Hoba</text>' +
    '</svg>';

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function usd(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function fmtDate(d) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function isSample() { return STORE.source === "sample"; }
  function deptById(id) { return D.departments.find(function (d) { return d.id === id; }); }

  /* ---------- wishlist ---------- */
  function getWish() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { return []; }
  }
  function setWish(list) { localStorage.setItem(WISH_KEY, JSON.stringify(list)); updateWishCount(); }
  function toggleWish(id) {
    var list = getWish(); var i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    setWish(list); return i === -1;
  }
  function updateWishCount() {
    var n = getWish().length;
    document.querySelectorAll("[data-wish-count]").forEach(function (el) { el.textContent = n; });
  }

  /* ---------- price history analysis ----------
     history: [[ "YYYY-MM-DD", price ], ...] change points, oldest first.
     A price holds until the next point. */
  function priceAt(h, t) {
    var v = h[0][1];
    for (var i = 0; i < h.length; i++) { if (Date.parse(h[i][0]) <= t) v = h[i][1]; else break; }
    return v;
  }
  function daily(h, sinceT) {
    var end = Date.parse(h[h.length - 1][0]);
    var start = Math.max(Date.parse(h[0][0]), sinceT || 0);
    var out = [];
    for (var t = start; t <= end; t += DAY) out.push([t, priceAt(h, t)]);
    if (!out.length) out.push([end, h[h.length - 1][1]]);
    return out;
  }
  function analyse(p) {
    var h = p.history || [];
    if (!h.length) return null;
    var last = Date.parse(h[h.length - 1][0]);
    var current = h[h.length - 1][1];
    var prices = daily(h).map(function (x) { return x[1]; });
    var lowest = Math.min.apply(null, prices);
    var highest = Math.max.apply(null, prices);
    var d90 = daily(h, last - 90 * DAY).map(function (x) { return x[1]; });
    var avg90 = d90.reduce(function (a, b) { return a + b; }, 0) / d90.length;
    var week = priceAt(h, last - 7 * DAY);
    var spanDays = (last - Date.parse(h[0][0])) / DAY;
    var a = { current: current, lowest: lowest, highest: highest, avg90: avg90, weekAgo: week, spanDays: spanDays };
    a.isDrop = week > 0 && current <= week * 0.95;
    a.dropPct = a.isDrop ? Math.round((1 - current / week) * 100) : 0;
    a.isLowest = spanDays >= 60 && current <= lowest + 0.001;
    a.belowAvgPct = Math.round((1 - current / avg90) * 100);
    a.level = highest > lowest ? (current - lowest) / (highest - lowest) : 0;
    a.verdict = a.level <= 0.2 ? "good" : a.level <= 0.6 ? "fair" : "high";
    return a;
  }

  /* ---------- layout pieces ---------- */
  function header() {
    var nav = D.departments.slice(0, 9).map(function (d) {
      return '<li><a href="deals.html?dept=' + d.id + '">' + d.icon + " " + esc(d.name) + "</a></li>";
    }).join("");
    return (
      '<div class="sample-bar" data-sample-bar>Site under construction: products and prices shown are samples only</div>' +
      '<header class="site-header"><div class="container">' +
        '<div class="header-inner">' +
          '<a class="logo" href="index.html">' + LOGO + "</a>" +
          '<div class="header-actions">' +
            '<a class="header-link" href="wishlist.html">♡ <span class="label">Wishlist</span> <span class="wish-count" data-wish-count>0</span></a>' +
            '<a class="header-link" href="#" title="Coming soon">👤 <span class="label">Account</span></a>' +
            '<button class="menu-toggle" aria-label="Menu" aria-expanded="false" data-menu-toggle>☰</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<nav class="main-nav" data-menu><div class="container"><ul>' + nav +
        '<li><a href="departments.html"><strong>All departments</strong></a></li>' +
      "</ul></div></nav></header>"
    );
  }

  function footer() {
    var depts = D.departments.slice(0, 10).map(function (d) {
      return '<li><a href="deals.html?dept=' + d.id + '">' + esc(d.name) + "</a></li>";
    }).join("");
    return (
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer-grid">' +
          "<div><h4>Departments</h4><ul>" + depts + "</ul></div>" +
          '<div><h4>My account</h4><ul><li><a href="wishlist.html">Wishlist</a></li><li><a href="#">Log in</a></li><li><a href="#">Sign up</a></li></ul></div>' +
          '<div><h4>About Hoba</h4><ul><li><a href="#">About us</a></li><li><a href="#">How it works</a></li><li><a href="#">FAQ</a></li><li><a href="#">Contact</a></li></ul></div>' +
          '<div><h4>Deals</h4><ul>' +
            '<li><a href="deals.html?section=trending">Trending deals</a></li>' +
            '<li><a href="deals.html?section=drops">Price drops</a></li>' +
            '<li><a href="deals.html?section=lowest">Lowest price ever</a></li>' +
          "</ul></div>" +
          '<div><h4>General</h4><ul><li><a href="#">Privacy</a></li><li><a href="#">Disclaimer</a></li><li><a href="#">Affiliate disclosure</a></li></ul></div>' +
        "</div>" +
        '<div class="footer-note">© ' + new Date().getFullYear() +
          " Hoba. Prices change often and are set by each store." +
          (isSample() ? " Products and prices shown now are samples." : " As an Amazon Associate, Hoba may earn from qualifying purchases.") +
        "</div>" +
      "</div></footer>"
    );
  }

  function card(p) {
    var a = analyse(p); if (!a) return "";
    var wished = getWish().indexOf(p.id) !== -1;
    var badges = "", sub = "";
    if (a.isDrop) {
      badges += '<span class="badge">-' + a.dropPct + "%</span>" + '<span class="badge drop">Price drop</span>';
      sub = '<span class="price-was">was ' + usd(a.weekAgo) + "</span>";
    } else if (a.belowAvgPct >= 5) {
      badges += '<span class="badge">-' + a.belowAvgPct + "%</span>";
    }
    if (a.isLowest) badges += '<span class="badge low">Lowest ever</span>';
    var note = a.isDrop ? "Dropped this week" : "90-day avg " + usd(Math.round(a.avg90 * 100) / 100);
    var img = p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : (p.icon || "🛍️");
    return (
      '<article class="deal-card">' +
        '<a href="product.html?id=' + p.id + '" class="deal-img" aria-label="' + esc(p.name) + '">' + img + "</a>" +
        '<div class="badges">' + badges + "</div>" +
        (isSample() ? '<span class="sample-tag">Sample</span>' : "") +
        '<button class="wish-btn" data-wish="' + p.id + '" aria-label="Add to wishlist">' + (wished ? "♥" : "♡") + "</button>" +
        '<div class="deal-body">' +
          '<a href="product.html?id=' + p.id + '" class="deal-name">' + esc(p.name) + "</a>" +
          '<div class="deal-price"><span class="price-now">' + usd(a.current) + "</span>" + sub + "</div>" +
          '<div class="price-note">' + note + "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderInto(sel, html) { var el = document.querySelector(sel); if (el) el.innerHTML = html; }

  function bySection(section) {
    return STORE.products.filter(function (p) {
      var a = analyse(p); if (!a) return false;
      if (section === "trending") return p.featured;
      if (section === "drops") return a.isDrop;
      if (section === "lowest") return a.isLowest;
      return true;
    });
  }

  /* ---------- pages ---------- */
  function home() {
    renderInto("[data-depts]", D.departments.slice(0, 9).map(function (d) {
      return '<a class="dept-tile" href="deals.html?dept=' + d.id + '"><div class="dept-icon">' + d.icon +
        '</div><div class="dept-name">' + esc(d.name) + "</div></a>";
    }).join(""));
    // Each product appears once on the home page: trending first, then drops, then record lows.
    var shown = {};
    function pick(section, sortKey) {
      var list = bySection(section).filter(function (p) { return !shown[p.id]; });
      if (sortKey) list.sort(function (x, y) { return analyse(y)[sortKey] - analyse(x)[sortKey]; });
      list = list.slice(0, 5);
      list.forEach(function (p) { shown[p.id] = true; });
      return list.map(card).join("");
    }
    renderInto("[data-trending]", pick("trending"));
    renderInto("[data-drops]", pick("drops", "dropPct"));
    renderInto("[data-lowest]", pick("lowest"));
    renderInto("[data-popular]", D.popularCategories.map(function (c) { return '<a class="chip" href="#">' + esc(c) + "</a>"; }).join(""));
    renderInto("[data-trend-cats]", D.trendingCategories.map(function (c) { return '<li><a href="#">' + esc(c) + "</a></li>"; }).join(""));
    renderInto("[data-everyday]", D.everyday.map(function (e) {
      return '<a class="everyday-tile" href="#"><span>' + e.icon + "</span>" + esc(e.name) + "</a>";
    }).join(""));
    renderInto("[data-brands]", D.brands.map(function (b) { return '<a class="brand-tile" href="#">' + esc(b) + "</a>"; }).join(""));
  }

  function deals() {
    var params = new URLSearchParams(location.search);
    var section = params.get("section") || "";
    var dept = params.get("dept") || "";
    var titles = { trending: "Trending deals", drops: "Price drops", lowest: "Lowest price ever" };
    var deptObj = deptById(dept);
    renderInto("[data-page-title]", esc(deptObj ? deptObj.name : (titles[section] || "All deals")));
    var filters = [["", "All"], ["trending", "Trending"], ["drops", "Price drops"], ["lowest", "Lowest ever"]];
    renderInto("[data-filters]", filters.map(function (f) {
      var href = "deals.html?" + (dept ? "dept=" + encodeURIComponent(dept) + "&" : "") + (f[0] ? "section=" + f[0] : "");
      return '<a class="filter-btn' + (f[0] === section ? " active" : "") + '" href="' + href + '">' + f[1] + "</a>";
    }).join(""));
    var list = bySection(section).filter(function (p) { return !dept || p.dept === dept; });
    renderInto("[data-deals]", list.length ? list.map(card).join("") :
      '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div><p>No products here yet.</p><a class="btn" href="deals.html">See all deals</a></div>');
  }

  function departments() {
    renderInto("[data-all-depts]", D.departments.map(function (d) {
      return '<a class="dept-page-tile" href="deals.html?dept=' + d.id + '"><span>' + d.icon + "</span>" + esc(d.name) + "</a>";
    }).join(""));
  }

  function wishlist() {
    var ids = getWish();
    var list = STORE.products.filter(function (p) { return ids.indexOf(p.id) !== -1; });
    renderInto("[data-wishlist]", list.length ? list.map(card).join("") :
      '<div class="empty" style="grid-column:1/-1"><div class="big">♡</div><p>Your wishlist is empty. Tap the heart on a product card to save it here.</p><a class="btn" href="index.html">Browse deals</a></div>');
  }

  /* ---------- product page + chart ---------- */
  function chartSVG(points) {
    var W = 720, H = 260, L = 56, R = 14, T = 14, B = 30;
    if (points.length < 2) points = points.concat([[points[0][0] + DAY, points[0][1]]]);
    var ys = points.map(function (p) { return p[1]; });
    var min = Math.min.apply(null, ys), max = Math.max.apply(null, ys);
    var pad = (max - min) * 0.12 || max * 0.1 || 1;
    min = Math.max(0, min - pad); max = max + pad;
    var t0 = points[0][0], t1 = points[points.length - 1][0];
    function x(t) { return L + (t - t0) / (t1 - t0) * (W - L - R); }
    function y(v) { return T + (1 - (v - min) / (max - min)) * (H - T - B); }
    var d = "";
    points.forEach(function (p, i) {
      if (i === 0) { d += "M" + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1); return; }
      d += " H" + x(p[0]).toFixed(1) + " V" + y(p[1]).toFixed(1); // step line: a price holds until it changes
    });
    var area = d + " V" + (H - B) + " H" + L + " Z";
    var grid = "";
    for (var i = 0; i <= 4; i++) {
      var v = min + (max - min) * i / 4, yy = y(v).toFixed(1);
      grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" class="grid"/>' +
        '<text x="' + (L - 8) + '" y="' + yy + '" class="ylab">' + usd(Math.round(v)) + "</text>";
    }
    var labels = "";
    [0, 0.5, 1].forEach(function (f) {
      var t = t0 + (t1 - t0) * f;
      labels += '<text x="' + x(t).toFixed(1) + '" y="' + (H - 8) + '" class="xlab" text-anchor="' +
        (f === 0 ? "start" : f === 1 ? "end" : "middle") + '">' + fmtDate(t) + "</text>";
    });
    var lo = Math.min.apply(null, ys);
    var loP = points.find(function (p) { return p[1] === lo; });
    var last = points[points.length - 1];
    return '<svg viewBox="0 0 ' + W + " " + H + '" class="chart" role="img" aria-label="Price history chart">' +
      grid + '<path d="' + area + '" class="area"/><path d="' + d + '" class="line"/>' +
      '<circle cx="' + x(loP[0]).toFixed(1) + '" cy="' + y(loP[1]).toFixed(1) + '" r="5" class="lowdot"/>' +
      '<circle cx="' + x(last[0]).toFixed(1) + '" cy="' + y(last[1]).toFixed(1) + '" r="5" class="nowdot"/>' +
      labels + "</svg>";
  }

  function product() {
    var id = Number(new URLSearchParams(location.search).get("id"));
    var p = STORE.products.find(function (x) { return x.id === id; });
    if (!p || !analyse(p)) {
      renderInto("[data-product]", '<div class="empty"><div class="big">🔍</div><p>Product not found.</p><a class="btn" href="index.html">Back to deals</a></div>');
      return;
    }
    var a = analyse(p);
    var dept = deptById(p.dept);
    document.title = p.name + " | Hoba price history";
    var verdictText = { good: "Good price right now", fair: "Fair price", high: "Price is on the high side" }[a.verdict];
    var verdictTip = {
      good: "It's close to the lowest price we've seen. Buying now makes sense.",
      fair: "It's been cheaper before. If you're not in a hurry, it may be worth waiting.",
      high: "It's near the highest price we've seen. Waiting is probably better."
    }[a.verdict];
    var wished = getWish().indexOf(p.id) !== -1;
    var img = p.image ? '<img src="' + esc(p.image) + '" alt="">' : (p.icon || "🛍️");
    var buy = p.url
      ? '<a class="btn btn-buy" href="' + esc(p.url) + '" target="_blank" rel="nofollow sponsored noopener">View on Amazon</a>'
      : '<span class="btn btn-buy disabled" title="Sample product">View on Amazon</span>';
    var html =
      '<nav class="crumbs"><a href="index.html">Home</a> › ' +
        (dept ? '<a href="deals.html?dept=' + dept.id + '">' + esc(dept.name) + "</a> › " : "") +
        "<span>" + esc(p.name) + "</span></nav>" +
      '<h1 class="product-title">' + esc(p.name) + "</h1>" +
      '<div class="product-top">' +
        '<div class="product-img">' + img + (isSample() ? '<span class="sample-tag">Sample</span>' : "") + "</div>" +
        '<div class="product-side">' +
          '<div class="insight insight-' + a.verdict + '">' +
            "<h2>" + verdictText + "</h2><p>" + verdictTip + "</p>" +
            '<div class="level"><div class="level-bar"><span style="left:' + (a.level * 100).toFixed(1) + '%"></span></div>' +
            '<div class="level-labels"><span>Lowest ' + usd(a.lowest) + "</span><span>Highest " + usd(a.highest) + "</span></div></div>" +
          "</div>" +
          '<div class="price-box">' +
            '<div class="deal-price"><span class="price-now big">' + usd(a.current) + "</span>" +
              (a.isDrop ? '<span class="price-was">was ' + usd(a.weekAgo) + '</span><span class="badge">-' + a.dropPct + "%</span>" : "") +
            "</div>" +
            '<div class="price-stamp">Amazon price as of ' + fmtDate(STORE.updated || p.history[p.history.length - 1][0]) +
              (isSample() ? " (sample data)" : "") + ". Prices can change at any time.</div>" +
            '<div class="buy-row">' + buy +
              '<button class="btn btn-ghost" data-wish="' + p.id + '">' + (wished ? "♥ Saved" : "♡ Save") + "</button></div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<section class="history">' +
        '<div class="section-head"><div><h2>Price history</h2><p>How the Amazon price changed over time</p></div>' +
          '<button class="btn btn-ghost" title="Coming soon" disabled>🔔 Set price alert</button></div>' +
        '<div class="range-tabs" data-ranges>' +
          '<button data-range="30">1m</button><button data-range="90">3m</button><button data-range="180">6m</button><button data-range="365" class="active">Year</button>' +
        "</div>" +
        '<div class="chart-wrap" data-chart></div>' +
        '<div class="stats" data-stats></div>' +
      "</section>" +
      '<section class="section"><div class="section-head"><div><h2>More in ' + esc(dept ? dept.name : "deals") + "</h2></div>" +
        '<a class="more-link" href="deals.html?dept=' + encodeURIComponent(p.dept) + '">View all</a></div>' +
        '<div class="card-grid">' + STORE.products.filter(function (x) { return x.dept === p.dept && x.id !== p.id; }).slice(0, 5).map(card).join("") + "</div></section>";
    renderInto("[data-product]", html);

    function drawRange(days) {
      var last = Date.parse(p.history[p.history.length - 1][0]);
      var pts = daily(p.history, last - days * DAY);
      renderInto("[data-chart]", chartSVG(pts));
      var vals = pts.map(function (x) { return x[1]; });
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      var avg = vals.reduce(function (s, v) { return s + v; }, 0) / vals.length;
      renderInto("[data-stats]",
        "<div><span>Current</span><strong>" + usd(a.current) + "</strong></div>" +
        '<div><span>Lowest</span><strong class="lo">' + usd(lo) + "</strong></div>" +
        "<div><span>Average</span><strong>" + usd(Math.round(avg * 100) / 100) + "</strong></div>" +
        '<div><span>Highest</span><strong class="hi">' + usd(hi) + "</strong></div>");
      document.querySelectorAll("[data-range]").forEach(function (b) {
        b.classList.toggle("active", Number(b.getAttribute("data-range")) === days);
      });
    }
    drawRange(365);
    document.querySelector("[data-ranges]").addEventListener("click", function (e) {
      var b = e.target.closest("[data-range]"); if (b) drawRange(Number(b.getAttribute("data-range")));
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    renderInto("[data-header]", header());
    var page = document.body.getAttribute("data-page");
    fetch("data/products.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .catch(function () { return { products: [] }; })
      .then(function (data) {
        STORE.products = data.products || [];
        STORE.source = data.source || "sample";
        STORE.updated = data.updated || null;
        if (!isSample()) { var bar = document.querySelector("[data-sample-bar]"); if (bar) bar.remove(); }
        renderInto("[data-footer]", footer());
        if (page === "home") home();
        if (page === "deals") deals();
        if (page === "departments") departments();
        if (page === "wishlist") wishlist();
        if (page === "product") product();
        updateWishCount();
      });

    document.addEventListener("click", function (e) {
      var w = e.target.closest("[data-wish]");
      if (w) {
        e.preventDefault();
        var added = toggleWish(Number(w.getAttribute("data-wish")));
        if (w.classList.contains("btn")) w.textContent = added ? "♥ Saved" : "♡ Save";
        else w.textContent = added ? "♥" : "♡";
        if (page === "wishlist") wishlist();
        return;
      }
      var t = e.target.closest("[data-menu-toggle]");
      if (t) {
        var m = document.querySelector("[data-menu]");
        var open = m.classList.toggle("open");
        t.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
  }

  window.HOBA_ANALYSE = analyse; // used by tests
  document.addEventListener("DOMContentLoaded", boot);
})();
