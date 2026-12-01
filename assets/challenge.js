// December challenge: countdown, /challenge path, leaderboards (tabs on phones,
// month / week toggle) and the prize ladder. Reads data only through
// window.ChallengeData (assets/challenge-data.js). Without JS the section still
// shows the headline, CTAs, end date, empty boards, disclaimer and rules.
(function () {
  "use strict";

  var root = document.getElementById("challenge");
  if (!root) return;

  // nourtrades.com/challenge is rewritten to the home page (vercel.json).
  // Show the canonical URL with the anchor, keep any UTM query string and
  // scroll down to the section.
  if (/^\/challenge\/?$/.test(location.pathname)) {
    if (history.replaceState) history.replaceState(null, "", "/" + location.search + "#challenge");
    var jump = function () {
      root.scrollIntoView({ behavior: "auto", block: "start" });
    };
    jump();
    window.addEventListener("load", jump);
  }

  var TZ = "America/New_York";
  var usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, minimumFractionDigits: 0 });
  var etStamp = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  var etDay = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  var EMPTY = "First payouts land soon. Check back after the close.";

  /* ---------- countdown to the real end ---------- */
  var clock = root.querySelector("[data-ch-clock]");
  var endsAt = Date.parse((clock && clock.getAttribute("data-ends")) || "2026-12-31T16:00:00-05:00");
  var timer = null;
  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }
  function tick() {
    if (!clock) return;
    var left = endsAt - Date.now();
    if (left <= 0) {
      clock.querySelector("[data-ch-live]").hidden = true;
      clock.querySelector("[data-ch-closed]").hidden = false;
      if (timer) clearInterval(timer);
      timer = null;
      return;
    }
    var s = Math.floor(left / 1000);
    var parts = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (var k in parts) {
      var node = clock.querySelector('[data-u="' + k + '"]');
      if (node) node.textContent = k === "d" ? String(parts[k]) : pad(parts[k]);
    }
    clock.querySelector("[data-ch-live]").hidden = false;
    clock.querySelector("[data-ch-closed]").hidden = true;
    var units = clock.querySelector("[data-ch-units]");
    if (units) units.hidden = false;
  }
  function startClock() {
    tick();
    if (!timer && endsAt > Date.now()) timer = setInterval(tick, 1000);
  }
  startClock();

  /* ---------- leaderboards ---------- */
  var state = { period: "month", week: null, tab: "single" };
  var data = null;

  var boardsEl = root.querySelector("[data-ch-boards]");
  var weekGroup = root.querySelector("[data-ch-weeks]");
  var updatedEl = root.querySelector("[data-ch-updated]");

  function currentWeek(weeks) {
    if (!weeks.length) return null;
    var today = etDay.format(new Date()); // YYYY-MM-DD in Eastern time
    var pick = weeks[0];
    weeks.forEach(function (w) {
      if (w.start <= today) pick = w;
    });
    return pick.id;
  }

  function weekById(id) {
    for (var i = 0; i < data.weeks.length; i++) if (data.weeks[i].id === id) return data.weeks[i];
    return null;
  }

  function fillBoard(key) {
    var panel = root.querySelector('[data-board="' + key + '"]');
    if (!panel) return;
    var list = state.period === "week" ? data[key].weeks[state.week] || [] : data[key].month;
    var tbody = panel.querySelector("tbody");
    var table = panel.querySelector("table");
    var empty = panel.querySelector(".board__empty");
    var period = panel.querySelector("[data-board-period]");
    var w = weekById(state.week);
    if (period) period.textContent = state.period === "week" && w ? "Week of " + w.label : "All of December";

    tbody.textContent = "";
    list.forEach(function (r) {
      var tr = document.createElement("tr");
      if (r.rank === 1) tr.className = "is-first";
      var rank = document.createElement("td");
      rank.className = "board__rank";
      rank.textContent = String(r.rank);
      var handle = document.createElement("td");
      handle.className = "board__handle";
      handle.textContent = r.handle;
      var amt = document.createElement("td");
      amt.className = "board__amt";
      amt.textContent = usd.format(Math.round(r.amount));
      tr.appendChild(rank);
      tr.appendChild(handle);
      tr.appendChild(amt);
      tbody.appendChild(tr);
    });
    table.hidden = list.length === 0;
    empty.hidden = list.length !== 0;
    empty.textContent = EMPTY;
  }

  function render() {
    fillBoard("single");
    fillBoard("total");
    var periodBtns = root.querySelectorAll("[data-period]");
    for (var i = 0; i < periodBtns.length; i++) {
      periodBtns[i].setAttribute("aria-pressed", periodBtns[i].getAttribute("data-period") === state.period ? "true" : "false");
    }
    if (weekGroup) {
      weekGroup.hidden = state.period !== "week";
      var weekBtns = weekGroup.querySelectorAll("[data-week]");
      for (var j = 0; j < weekBtns.length; j++) {
        weekBtns[j].setAttribute("aria-pressed", weekBtns[j].getAttribute("data-week") === state.week ? "true" : "false");
      }
    }
  }

  function buildWeeks() {
    if (!weekGroup) return;
    weekGroup.textContent = "";
    data.weeks.forEach(function (w) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "seg__btn";
      b.setAttribute("data-week", w.id);
      b.textContent = w.label;
      weekGroup.appendChild(b);
    });
  }

  function buildPrizes() {
    var tbody = root.querySelector("[data-ch-prizes]");
    if (!tbody || !data.prizes.length) return;
    tbody.textContent = "";
    data.prizes.forEach(function (p) {
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.scope = "row";
      th.textContent = p.place;
      var prize = document.createElement("td");
      prize.textContent = p.prize;
      var value = document.createElement("td");
      value.className = "ladder__value";
      var v = String(p.value || "");
      if (!v || /^TODO/i.test(v)) {
        value.textContent = "To be announced";
        value.classList.add("is-tba");
      } else {
        value.textContent = v;
      }
      tr.appendChild(th);
      tr.appendChild(prize);
      tr.appendChild(value);
      tbody.appendChild(tr);
    });
  }

  function setUpdated() {
    if (!updatedEl) return;
    var t = data.updatedAt ? Date.parse(data.updatedAt) : NaN;
    updatedEl.textContent = isNaN(t) ? "Last updated: no approved payouts posted yet" : "Last updated " + etStamp.format(new Date(t)) + " ET";
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-period], [data-week]");
    if (!t || !data) return;
    if (t.hasAttribute("data-period")) state.period = t.getAttribute("data-period");
    if (t.hasAttribute("data-week")) state.week = t.getAttribute("data-week");
    render();
  });

  /* ---------- tabs (phones): Biggest Single Payout / Total Payouts ---------- */
  var tablist = root.querySelector("[role=tablist]");
  if (tablist && boardsEl) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll("[role=tab]"));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      state.tab = tab.getAttribute("data-tab");
      boardsEl.setAttribute("data-active", state.tab);
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
    tablist.hidden = false;
    select(tabs[0], false);
  }

  if (!window.ChallengeData) return;
  window.ChallengeData.load().then(
    function (d) {
      data = d;
      var e = Date.parse(d.endsAt);
      if (!isNaN(e) && e !== endsAt) {
        endsAt = e;
        startClock();
      }
      state.week = currentWeek(d.weeks);
      buildWeeks();
      buildPrizes();
      setUpdated();
      var toggle = root.querySelector("[data-ch-period]");
      if (toggle) toggle.hidden = false;
      render();
    },
    function () {
      // Keep the static empty boards; the section still reads correctly.
    }
  );
})();
