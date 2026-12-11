(function () {
  var D = window.HOBA_DATA;
  var WISH_KEY = "hoba_wishlist";

  var LOGO =
    '<svg viewBox="0 0 150 44" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hoba">' +
      '<g transform="rotate(-12 22 22)">' +
        '<path d="M8 10 h22 l10 12 l-10 12 h-22 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4z" fill="#ffcf3f"/>' +
        '<circle cx="31" cy="22" r="3.2" fill="#5b3df5"/>' +
        '<text x="16" y="28" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="17" fill="#5b3df5">!</text>' +
      '</g>' +
      '<text x="48" y="31" font-family="Arial Rounded MT Bold, Arial Black, Arial, sans-serif" font-weight="900" font-size="27" fill="#1d1a3a" letter-spacing="-0.5">Hoba</text>' +
    '</svg>';

  function getWish() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { return []; }
  }
  function setWish(list) {
    localStorage.setItem(WISH_KEY, JSON.stringify(list));
    updateWishCount();
  }
  function toggleWish(id) {
    var list = getWish();
    var i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    setWish(list);
    return i === -1;
  }
  function updateWishCount() {
    var n = getWish().length;
    document.querySelectorAll("[data-wish-count]").forEach(function (el) { el.textContent = n; });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function usd(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function pct(p) { return Math.round((1 - p.price / p.was) * 100); }

  function header() {
    var nav = D.departments.slice(0, 9).map(function (d) {
      return '<li><a href="deals.html?dept=' + d.id + '">' + esc(d.name) + "</a></li>";
    }).join("");
    return (
      '<div class="sample-bar">Site under construction: all products and prices shown are samples only</div>' +
      '<header class="site-header"><div class="container">' +
        '<div class="header-inner">' +
          '<a class="logo" href="index.html">' + LOGO + "</a>" +
          '<div class="header-actions">' +
            '<a class="header-link" href="wishlist.html">♡ <span class="label">Wishlist</span> <span class="wish-count" data-wish-count>0</span></a>' +
            '<a class="header-link" href="#" title="Coming soon">👤 <span class="label">My account</span></a>' +
            '<button class="menu-toggle" aria-label="Menu" data-menu-toggle>☰</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<nav class="main-nav" data-menu><div class="container"><ul>' + nav +
        '<li><a href="departments.html"><strong>All departments</strong></a></li>' +
      "</ul></div></nav></header>"
    );
  }

  function footer() {
    var depts = D.departments.slice(0, 5).map(function (d) {
      return '<li><a href="deals.html?dept=' + d.id + '">' + esc(d.name) + "</a></li>";
    }).join("");
    return (
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer-grid">' +
          "<div><h4>Hoba</h4><p>We compare prices for you and show when it's really worth buying.</p></div>" +
          "<div><h4>Departments</h4><ul>" + depts + "</ul></div>" +
          '<div><h4>Deals</h4><ul>' +
            '<li><a href="deals.html?section=trending">Trending deals</a></li>' +
            '<li><a href="deals.html?section=drops">Price drops</a></li>' +
            '<li><a href="deals.html?section=lowest">Lowest price ever</a></li>' +
          "</ul></div>" +
          '<div><h4>Hoba</h4><ul>' +
            '<li><a href="wishlist.html">Wishlist</a></li>' +
            '<li><a href="departments.html">All departments</a></li>' +
          "</ul></div>" +
        "</div>" +
        '<div class="footer-note">© ' + new Date().getFullYear() + " Hoba. Products and prices on this site are samples. Real prices change all the time and are set by each store.</div>" +
      "</div></footer>"
    );
  }

  function card(p) {
    var wished = getWish().indexOf(p.id) !== -1;
    var badges = '<span class="badge">-' + pct(p) + "%</span>";
    if (p.section === "drops") badges += '<span class="badge drop">Price drop</span>';
    if (p.section === "lowest") badges += '<span class="badge low">Lowest ever</span>';
    return (
      '<article class="deal-card">' +
        '<a href="#" class="deal-img" aria-label="' + esc(p.name) + '">' + p.icon + "</a>" +
        '<div class="badges">' + badges + "</div>" +
        '<span class="sample-tag">Sample</span>' +
        '<button class="wish-btn" data-wish="' + p.id + '" aria-label="Add to wishlist">' + (wished ? "♥" : "♡") + "</button>" +
        '<div class="deal-body">' +
          '<a href="#" class="deal-name">' + esc(p.name) + "</a>" +
          '<div class="deal-price"><span class="price-now">' + usd(p.price) + "</span>" +
          '<span class="price-was">' + (p.section === "drops" ? "was " : "") + usd(p.was) + "</span></div>" +
          '<div class="price-note">Sample price</div>' +
        "</div>" +
      "</article>"
    );
  }

  function renderInto(sel, html) {
    var el = document.querySelector(sel);
    if (el) el.innerHTML = html;
  }

  function productsBy(section, limit) {
    var list = D.products.filter(function (p) { return !section || p.section === section; });
    return limit ? list.slice(0, limit) : list;
  }

  function home() {
    renderInto("[data-depts]", D.departments.slice(0, 9).map(function (d) {
      return '<a class="dept-tile" href="deals.html?dept=' + d.id + '"><div class="dept-icon">' + d.icon +
        '</div><div class="dept-name">' + esc(d.name) + "</div></a>";
    }).join(""));
    renderInto("[data-trending]", productsBy("trending", 5).map(card).join(""));
    renderInto("[data-drops]", productsBy("drops", 5).map(card).join(""));
    renderInto("[data-lowest]", productsBy("lowest", 5).map(card).join(""));
    renderInto("[data-popular]", D.popularCategories.map(function (c) {
      return '<a class="chip" href="#">' + esc(c) + "</a>";
    }).join(""));
    renderInto("[data-trend-cats]", D.trendingCategories.map(function (c) {
      return '<li><a href="#">' + esc(c) + "</a></li>";
    }).join(""));
    renderInto("[data-everyday]", D.everyday.map(function (e) {
      return '<a class="everyday-tile" href="#"><span>' + e.icon + "</span>" + esc(e.name) + "</a>";
    }).join(""));
    renderInto("[data-brands]", D.brands.map(function (b) {
      return '<a class="brand-tile" href="#">' + esc(b) + "</a>";
    }).join(""));
  }

  function deals() {
    var params = new URLSearchParams(location.search);
    var section = params.get("section") || "";
    var dept = params.get("dept") || "";
    var titles = { trending: "Trending deals", drops: "Price drops", lowest: "Lowest price ever" };
    var deptObj = D.departments.find(function (d) { return d.id === dept; });
    var title = deptObj ? deptObj.name : (titles[section] || "All deals");
    renderInto("[data-page-title]", esc(title));

    var filters = [["", "All"], ["trending", "Trending"], ["drops", "Price drops"], ["lowest", "Lowest ever"]];
    renderInto("[data-filters]", filters.map(function (f) {
      var href = "deals.html?" + (dept ? "dept=" + dept + "&" : "") + (f[0] ? "section=" + f[0] : "");
      return '<a class="filter-btn' + (f[0] === section ? " active" : "") + '" href="' + href + '">' + f[1] + "</a>";
    }).join(""));

    var list = D.products.filter(function (p) {
      return (!section || p.section === section) && (!dept || p.dept === dept);
    });
    renderInto("[data-deals]", list.length ? list.map(card).join("") :
      '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div><p>No sample products in this department yet.</p><a class="btn" href="deals.html">See all deals</a></div>');
  }

  function departments() {
    renderInto("[data-all-depts]", D.departments.map(function (d) {
      return '<a class="dept-page-tile" href="deals.html?dept=' + d.id + '"><span>' + d.icon + "</span>" + esc(d.name) + "</a>";
    }).join(""));
  }

  function wishlist() {
    var ids = getWish();
    var list = D.products.filter(function (p) { return ids.indexOf(p.id) !== -1; });
    renderInto("[data-wishlist]", list.length ? list.map(card).join("") :
      '<div class="empty" style="grid-column:1/-1"><div class="big">♡</div><p>Your wishlist is empty. Tap the heart on a product card to save it here.</p><a class="btn" href="index.html">Browse deals</a></div>');
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderInto("[data-header]", header());
    renderInto("[data-footer]", footer());
    var page = document.body.getAttribute("data-page");
    if (page === "home") home();
    if (page === "deals") deals();
    if (page === "departments") departments();
    if (page === "wishlist") wishlist();
    updateWishCount();

    document.addEventListener("click", function (e) {
      var w = e.target.closest("[data-wish]");
      if (w) {
        e.preventDefault();
        var added = toggleWish(Number(w.getAttribute("data-wish")));
        w.textContent = added ? "♥" : "♡";
        if (page === "wishlist") wishlist();
        return;
      }
      if (e.target.closest("[data-menu-toggle]")) {
        document.querySelector("[data-menu]").classList.toggle("open");
      }
    });
  });
})();
