(function () {
  var D = window.HOBA_DATA;
  var WISH_KEY = "hoba_wishlist";
  var DAY = 86400000;
  var STORE = { products: [], source: "sample", updated: null };

  /* ---------- icons (our own drawings) ---------- */
  function svg(vb, body, cls) {
    return '<svg class="' + (cls || "ico") + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + body + "</svg>";
  }
  var I = {
    heart: svg("0 0 24 24", '<path d="M12 20.5s-7.6-4.7-9.3-9.4C1.4 7.5 3.6 4 7.1 4c2.1 0 3.8 1.2 4.9 2.9C13.1 5.2 14.8 4 16.9 4c3.5 0 5.7 3.5 4.4 7.1-1.7 4.7-9.3 9.4-9.3 9.4z"/>'),
    user: svg("0 0 24 24", '<circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c.6-4.3 4-6.8 8.2-6.8s7.6 2.5 8.2 6.8"/>'),
    search: svg("0 0 24 24", '<circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.6 15.6 21 21"/>'),
    menu: svg("0 0 24 24", '<path d="M3 6h18M3 12h18M3 18h18"/>'),
    close: svg("0 0 24 24", '<path d="M5 5l14 14M19 5 5 19"/>'),
    check: svg("0 0 24 24", '<path d="M4 12.8l5 5L20.5 6.3"/>', "ico check"),
    left: svg("0 0 24 24", '<path d="M15 5l-7 7 7 7"/>'),
    right: svg("0 0 24 24", '<path d="M9 5l7 7-7 7"/>'),
    grid: svg("0 0 24 24", '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    tag: svg("0 0 64 64", '<path d="M8 30V12a4 4 0 0 1 4-4h18l26 26-22 22z"/><circle cx="20" cy="20" r="4"/>', "ico big"),
    compare: svg("0 0 64 64", '<circle cx="18" cy="12" r="5"/><circle cx="46" cy="52" r="5"/><path d="M18 17v30a5 5 0 0 0 5 5h12M30 44l6 8-6 8M46 47V17a5 5 0 0 0-5-5H29M34 4l-6 8 6 8"/>', "ico big"),
    chart: svg("0 0 64 64", '<path d="M8 8v48h48"/><path d="M16 42l10-12 9 7 15-19"/><path d="M42 18h8v8"/>', "ico big"),
    spray: svg("0 0 64 64", '<path d="M21 28h20v26a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4zM25 28v-7h12v7M29 21v-7h13l5 4M47 12v2M52 16h-2M51 10l-2 2"/>', "tile-ico"),
    washer: svg("0 0 64 64", '<rect x="12" y="6" width="40" height="52" rx="5"/><path d="M12 18h40"/><circle cx="32" cy="38" r="12"/><path d="M24 40c4-3 8 3 16-1"/><circle cx="19" cy="12" r="1.5"/><circle cx="25" cy="12" r="1.5"/>', "tile-ico"),
    baby: svg("0 0 64 64", '<path d="M23 26h18v26a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6zM26 26v-6h12v6M29 20v-6a3 3 0 0 1 6 0v6M23 36h8M23 44h8"/>', "tile-ico"),
    paw: svg("0 0 64 64", '<path d="M32 33c-8 0-15 9-15 15 0 5 4 7 8 7 3 0 5-2 7-2s4 2 7 2c4 0 8-2 8-7 0-6-7-15-15-15z"/><ellipse cx="17" cy="27" rx="4.5" ry="6"/><ellipse cx="26" cy="17" rx="4.5" ry="6"/><ellipse cx="38" cy="17" rx="4.5" ry="6"/><ellipse cx="47" cy="27" rx="4.5" ry="6"/>', "tile-ico"),
    bottle: svg("0 0 64 64", '<path d="M22 30h20v24a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4zM27 30v-7h10v7M32 23v-9h11M43 14v4M27 42h10"/>', "tile-ico"),
    battery: svg("0 0 64 64", '<rect x="8" y="20" width="42" height="24" rx="4"/><path d="M50 27h5v10h-5M31 24l-6 9h9l-6 9"/>', "tile-ico"),
    pencil: svg("0 0 64 64", '<path d="M12 52l4-13 27-27 9 9-27 27zM38 17l9 9M16 39l9 9"/>', "tile-ico")
  };

  var LOGO =
    '<svg class="logo-svg" viewBox="0 0 132 42" role="img" aria-label="Hoba">' +
      '<g transform="rotate(-14 20 21)">' +
        '<path d="M5 10h21l10 11-10 11H5a3.5 3.5 0 0 1-3.5-3.5v-15A3.5 3.5 0 0 1 5 10z" fill="#ffcf3f"/>' +
        '<circle cx="27" cy="21" r="2.8" fill="#4b2fd6"/>' +
        '<path d="M13.5 13.5h4.2l-.7 9.5h-2.8zM15.6 25.3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z" fill="#4b2fd6"/>' +
      "</g>" +
      '<text x="42" y="31" class="logo-word">hoba</text>' +
    "</svg>";

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function usd(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function usd0(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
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
    a.saving = Math.max(0, avg90 - current);
    a.level = highest > lowest ? (current - lowest) / (highest - lowest) : 0;
    a.verdict = a.level <= 0.2 ? "good" : a.level <= 0.6 ? "fair" : "high";
    return a;
  }

  /* ---------- layout pieces ---------- */
  function header() {
    var nav = D.menu.map(function (m) {
      return '<li><a href="deals.html?dept=' + m[0] + '">' + esc(m[1]) + "</a></li>";
    }).join("");
    var drawer = D.departments.map(function (d) {
      return '<li><a href="deals.html?dept=' + d.id + '"><span class="dr-ico">' + d.icon + "</span>" + esc(d.name) + "</a></li>";
    }).join("");
    return (
      '<header class="site-header">' +
        '<div class="band"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>' +
          '<div class="container">' +
            '<div class="top-row">' +
              '<button class="burger" data-menu-toggle aria-label="Open menu">' + I.menu + "</button>" +
              '<a class="logo" href="index.html">' + LOGO + "</a>" +
              '<ul class="top-icons">' +
                '<li class="only-mobile"><a href="index.html#search" class="icon-link" aria-label="Search">' + I.search + "</a></li>" +
                '<li><a href="wishlist.html" class="icon-link"><span class="ico-wrap">' + I.heart +
                  '<span class="count" data-wish-count>0</span></span><span class="lbl">Wishlist</span></a></li>' +
                '<li><a href="#" class="icon-link" title="Coming soon">' + I.user + '<span class="lbl">Account</span></a></li>' +
              "</ul>" +
            "</div>" +
            '<nav class="main-nav" aria-label="Main"><ul>' +
              '<li><button class="menu-btn" data-menu-toggle>' + I.menu + "<span>menu</span></button></li>" +
              nav +
              '<li><a class="top-deals" href="deals.html">top deals</a></li>' +
            "</ul></nav>" +
          "</div>" +
        "</div>" +
        '<div class="drawer" data-menu aria-hidden="true">' +
          '<div class="drawer-panel">' +
            '<div class="drawer-head"><a class="logo" href="index.html">' + LOGO + '</a><button class="drawer-close" data-menu-toggle aria-label="Close menu">' + I.close + "</button></div>" +
            '<p class="drawer-title">Departments</p><ul class="drawer-list">' + drawer + "</ul>" +
            '<p class="drawer-title">Deals</p><ul class="drawer-list plain">' +
              '<li><a href="deals.html?section=trending">Trending deals</a></li>' +
              '<li><a href="deals.html?section=drops">Price drops</a></li>' +
              '<li><a href="deals.html?section=lowest">Record-low prices</a></li>' +
              '<li><a href="wishlist.html">My wishlist</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="drawer-shade" data-menu-toggle></div>' +
        "</div>" +
      "</header>"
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
          '<div><h4>About Hoba</h4><ul><li><a href="#">About us</a></li><li><a href="#">How it works</a></li><li><a href="#">FAQs</a></li><li><a href="#">Contact</a></li></ul>' +
            '<h4 class="gap">Hoba for shops</h4><ul><li><a href="#">Partner with us</a></li></ul></div>' +
          '<div><h4>General</h4><ul><li><a href="#">Privacy</a></li><li><a href="#">Disclaimer</a></li><li><a href="#">Affiliate disclosure</a></li><li><a href="#">Notice &amp; takedown</a></li></ul></div>' +
        "</div>" +
        '<div class="footer-note">' +
          (isSample()
            ? "Products and prices shown on Hoba right now are sample data while the site is being built."
            : "Prices change often and are set by each store. As an Amazon Associate, Hoba may earn from qualifying purchases.") +
        "</div>" +
        '<div class="copyright">© ' + new Date().getFullYear() + " Hoba</div>" +
      "</div></footer>"
    );
  }

  /* mode: which list the card sits in, so the badge says what matters there */
  function card(p, mode) {
    var a = analyse(p); if (!a) return "";
    var wished = getWish().indexOf(p.id) !== -1;
    var dept = deptById(p.dept);
    var badge = "";
    if (a.isDrop) badge = mode === "drops" ? a.dropPct + "% price drop" : "-" + a.dropPct + "%";
    else if (a.isLowest) badge = mode === "lowest" ? "record low" : "lowest price";
    else if (a.belowAvgPct >= 3) badge = "save " + usd0(a.saving);
    var was = a.isDrop ? '<span class="was">was ' + usd(a.weekAgo) + "</span>" : "";
    var img = p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' : '<span class="img-ico">' + (p.icon || "🛍️") + "</span>";
    var href = "product.html?id=" + p.id;
    return (
      '<article class="card">' +
        '<div class="card-img">' +
          '<a href="' + href + '" tabindex="-1">' + img + "</a>" +
          (badge ? '<span class="badge">' + badge + "</span>" : "") +
          (isSample() ? '<span class="sample-tag">sample</span>' : "") +
          '<button class="heart' + (wished ? " on" : "") + '" data-wish="' + p.id + '" aria-label="Save to wishlist">' + I.heart + "</button>" +
        "</div>" +
        '<h3 class="card-title"><a href="' + href + '">' +
          '<span class="card-brand">' + esc(dept ? dept.name : "Hoba pick") + "</span>" +
          '<span class="card-name">' + esc(p.name) + "</span></a></h3>" +
        '<div class="card-price"><span class="now">' + usd(a.current) + "</span>" + was + "</div>" +
      "</article>"
    );
  }

  function rail(items, kind) {
    return (
      '<div class="rail at-start rail-' + kind + '">' +
        '<button class="rail-btn prev" data-rail="-1" aria-label="Scroll left">' + I.left + "</button>" +
        '<div class="rail-track">' + items + "</div>" +
        '<button class="rail-btn next" data-rail="1" aria-label="Scroll right">' + I.right + "</button>" +
      "</div>"
    );
  }
  function syncRails() {
    document.querySelectorAll(".rail").forEach(function (r) {
      var t = r.querySelector(".rail-track"); if (!t) return;
      var max = t.scrollWidth - t.clientWidth;
      r.classList.toggle("at-start", t.scrollLeft <= 10);
      r.classList.toggle("at-end", t.scrollLeft >= max - 2);
    });
  }

  function renderInto(sel, html) { var el = document.querySelector(sel); if (el) el.innerHTML = html; }

  function bySection(section) {
    return STORE.products.filter(function (p) {
      var a = analyse(p); if (!a) return false;
      if (section === "trending") return true;
      if (section === "drops") return a.isDrop;
      if (section === "lowest") return a.isLowest;
      if (section === "savings") return a.belowAvgPct >= 5;
      if (section === "under60") return a.current < 60;
      return true;
    });
  }
  function sorted(section) {
    var list = bySection(section).slice();
    var key = {
      trending: function (p) { return p.featured ? 1 : 0; },
      drops: function (p) { return analyse(p).dropPct; },
      savings: function (p) { return analyse(p).belowAvgPct; },
      under60: function (p) { return -analyse(p).current; }
    }[section];
    if (key) list.sort(function (x, y) { return key(y) - key(x); });
    return list;
  }

  function tile(href, img, label, cls) {
    return '<a class="tile ' + (cls || "") + '" href="' + href + '">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : "") +
      '<span class="tile-label">' + esc(label) + "</span></a>";
  }

  /* ---------- pages ---------- */
  function home() {
    renderInto("[data-depts]", rail(D.departments.filter(function (d) { return d.img; }).map(function (d) {
      return tile("deals.html?dept=" + d.id, d.img, d.name, "photo");
    }).join(""), "tiles"));
    ["trending", "drops", "lowest", "savings", "under60"].forEach(function (s) {
      renderInto("[data-" + s + "]", rail(sorted(s).slice(0, 12).map(function (p) { return card(p, s); }).join(""), "cards"));
    });
    renderInto("[data-popular]", rail(D.popularCategories.map(function (c) {
      return tile("deals.html?dept=" + c.dept, c.img, c.name, "tint");
    }).join(""), "tiles"));
    renderInto("[data-trend-cats]", rail(D.trendingCategories.map(function (c) {
      return '<a class="pill" href="deals.html">' + esc(c) + "</a>";
    }).join(""), "pills"));
    renderInto("[data-everyday]", rail(D.everyday.map(function (e) {
      return '<a class="tile tint icon-tile" href="deals.html">' + (I[e.icon] || "") + '<span class="tile-label">' + esc(e.name) + "</span></a>";
    }).join(""), "tiles"));
    renderInto("[data-brands]", rail(D.brands.map(function (b) {
      return '<a class="brand-box" href="deals.html"><span>' + esc(b) + "</span></a>";
    }).join(""), "brands"));
    renderInto("[data-finest]", D.finestBrands.map(function (b) {
      return '<li><a href="deals.html">' + esc(b) + "</a></li>";
    }).join(""));
  }

  function deals() {
    var params = new URLSearchParams(location.search);
    var section = params.get("section") || "";
    var dept = params.get("dept") || "";
    var q = (params.get("q") || "").toLowerCase();
    var titles = { trending: "Trending deals", drops: "Price drops", lowest: "Record-low prices" };
    var deptObj = deptById(dept);
    renderInto("[data-page-title]", q ? "Results for “" + esc(params.get("q")) + "”" : esc(deptObj ? deptObj.name : (titles[section] || "Top deals")));
    var filters = [["", "All"], ["drops", "Price drops"], ["lowest", "Record lows"]];
    renderInto("[data-filters]", filters.map(function (f) {
      var href = "deals.html?" + (dept ? "dept=" + encodeURIComponent(dept) + "&" : "") + (f[0] ? "section=" + f[0] : "");
      return '<a class="pill' + (f[0] === (section === "trending" ? "" : section) ? " active" : "") + '" href="' + href + '">' + f[1] + "</a>";
    }).join(""));
    var list = sorted(section || "trending").filter(function (p) { return (!dept || p.dept === dept) && (!q || (p.name + " " + p.dept).toLowerCase().indexOf(q) !== -1); });
    renderInto("[data-deals]", list.length ? list.map(function (p) { return card(p, section); }).join("") :
      '<div class="empty"><p>No products here yet.</p><a class="btn" href="deals.html">See all deals</a></div>');
  }

  function departments() {
    renderInto("[data-all-depts]", D.departments.map(function (d) {
      return d.img ? tile("deals.html?dept=" + d.id, d.img, d.name, "photo")
        : '<a class="tile tint emoji-tile" href="deals.html?dept=' + d.id + '"><span class="emoji">' + d.icon + '</span><span class="tile-label">' + esc(d.name) + "</span></a>";
    }).join(""));
  }

  function wishlist() {
    var ids = getWish();
    var list = STORE.products.filter(function (p) { return ids.indexOf(p.id) !== -1; });
    renderInto("[data-wishlist]", list.length ? list.map(function (p) { return card(p); }).join("") :
      '<div class="empty"><p>Your wishlist is empty. Tap the heart on a product to save it here.</p><a class="btn" href="index.html">Browse deals</a></div>');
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
      renderInto("[data-product]", '<div class="empty"><p>Product not found.</p><a class="btn" href="index.html">Back to deals</a></div>');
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
        '<div class="sec-head"><div><h2>Price history</h2><p>How the Amazon price changed over time</p></div>' +
          '<button class="btn btn-ghost" title="Coming soon" disabled>Set price alert</button></div>' +
        '<div class="range-tabs" data-ranges>' +
          '<button data-range="30">1m</button><button data-range="90">3m</button><button data-range="180">6m</button><button data-range="365" class="active">Year</button>' +
        "</div>" +
        '<div class="chart-wrap" data-chart></div>' +
        '<div class="stats" data-stats></div>' +
      "</section>" +
      '<section class="section"><div class="sec-head"><div><h2>More in ' + esc(dept ? dept.name : "deals") + "</h2></div>" +
        '<a class="more" href="deals.html?dept=' + encodeURIComponent(p.dept) + '">View all</a></div>' +
        '<div class="card-grid">' + STORE.products.filter(function (x) { return x.dept === p.dept && x.id !== p.id; }).slice(0, 6).map(function (q) { return card(q); }).join("") + "</div></section>";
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
        document.querySelectorAll("[data-sample-note]").forEach(function (el) { if (!isSample()) el.remove(); });
        renderInto("[data-footer]", footer());
        if (page === "home") home();
        if (page === "deals") deals();
        if (page === "departments") departments();
        if (page === "wishlist") wishlist();
        if (page === "product") product();
        updateWishCount();
        syncRails();
        document.querySelectorAll(".rail-track").forEach(function (t) {
          t.addEventListener("scroll", syncRails, { passive: true });
        });
      });
    window.addEventListener("resize", syncRails);
    window.addEventListener("load", syncRails);
    document.addEventListener("load", function (e) { if (e.target.tagName === "IMG") syncRails(); }, true);

    document.addEventListener("click", function (e) {
      var w = e.target.closest("[data-wish]");
      if (w) {
        e.preventDefault();
        var added = toggleWish(Number(w.getAttribute("data-wish")));
        if (w.classList.contains("btn")) w.textContent = added ? "♥ Saved" : "♡ Save";
        else w.classList.toggle("on", added);
        if (page === "wishlist") wishlist();
        return;
      }
      var r = e.target.closest("[data-rail]");
      if (r) {
        var track = r.parentNode.querySelector(".rail-track");
        track.scrollBy({ left: Number(r.getAttribute("data-rail")) * track.clientWidth * 0.8, behavior: "smooth" });
        return;
      }
      var t = e.target.closest("[data-menu-toggle]");
      if (t) {
        var m = document.querySelector("[data-menu]");
        var open = m.classList.toggle("open");
        m.setAttribute("aria-hidden", open ? "false" : "true");
        document.body.classList.toggle("no-scroll", open);
      }
    });
    document.addEventListener("keydown", function (e) {
      var m = document.querySelector("[data-menu].open");
      if (e.key === "Escape" && m) { m.classList.remove("open"); document.body.classList.remove("no-scroll"); }
    });
    var form = document.querySelector("[data-search]");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = form.querySelector("input").value.trim();
      location.href = "deals.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  window.HOBA_ANALYSE = analyse; // used by tests
  document.addEventListener("DOMContentLoaded", boot);
})();
