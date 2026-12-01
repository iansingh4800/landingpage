// December challenge: the ONE data layer for the leaderboards and the prize ladder.
// Components (assets/challenge.js) only ever call window.ChallengeData.load().
// To move the board to an API or a Google Sheet, change SOURCE (or fetchRaw) here
// and return the same shape; nothing else on the page has to change.
(function () {
  "use strict";

  /**
   * @typedef {{ rank: number, handle: string, amount: number }} Row
   * @typedef {{ month: Row[], weeks: Object<string, Row[]> }} Board
   * @typedef {{ id: string, label: string, start: string, end: string }} Week  start/end are YYYY-MM-DD, Eastern time
   * @typedef {{ place: string, prize: string, value: string }} Prize  value starting with "TODO" renders as "To be announced"
   * @typedef {{ endsAt: string, updatedAt: (string|null), weeks: Week[], single: Board, total: Board, prizes: Prize[] }} Challenge
   */

  var SOURCE = "/data/challenge.json";

  function fetchRaw() {
    return fetch(SOURCE, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("challenge data: HTTP " + res.status);
      return res.json();
    });
  }

  /** @returns {Row[]} top 10, sorted by rank, invalid rows dropped */
  function rows(list) {
    if (!Array.isArray(list)) return [];
    return list
      .map(function (r) {
        return { rank: Number(r && r.rank), handle: String((r && r.handle) || "").trim(), amount: Number(r && r.amount) };
      })
      .filter(function (r) {
        return r.rank > 0 && r.handle && isFinite(r.amount) && r.amount > 0;
      })
      .sort(function (a, b) {
        return a.rank - b.rank;
      })
      .slice(0, 10);
  }

  /** @returns {Board} */
  function board(raw, weeks) {
    var out = { month: rows(raw && raw.month), weeks: {} };
    weeks.forEach(function (w) {
      out.weeks[w.id] = rows(raw && raw.weeks && raw.weeks[w.id]);
    });
    return out;
  }

  /** @returns {Challenge} */
  function normalize(raw) {
    var weeks = Array.isArray(raw.weeks) ? raw.weeks : [];
    return {
      endsAt: raw.endsAt || "2026-12-31T16:00:00-05:00",
      updatedAt: raw.updatedAt || null,
      weeks: weeks,
      single: board(raw.single, weeks),
      total: board(raw.total, weeks),
      prizes: Array.isArray(raw.prizes) ? raw.prizes : [],
    };
  }

  window.ChallengeData = {
    /** @returns {Promise<Challenge>} */
    load: function () {
      return fetchRaw().then(normalize);
    },
  };
})();
