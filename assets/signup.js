// /challenge email capture ("Get leaderboard updates").
// The form stays hidden until data-endpoint on [data-signup] is set to the URL
// the PROP email capture already posts to (an ESP form or webhook URL). On submit
// it POSTs JSON { email, tag, source } and shows a short confirmation. The tag
// comes from data-tag (challenge_prospect).
(function () {
  "use strict";

  var form = document.querySelector("[data-signup]");
  if (!form) return;
  var endpoint = (form.getAttribute("data-endpoint") || "").trim();
  if (!endpoint || !window.fetch) return; // not wired up yet: keep it hidden
  form.hidden = false;

  var input = form.querySelector('input[type="email"]');
  var button = form.querySelector('button[type="submit"]');
  var msg = form.querySelector("[data-signup-msg]");
  var tag = form.getAttribute("data-tag") || "challenge_prospect";

  function say(text, ok) {
    msg.textContent = text;
    msg.classList.toggle("is-ok", !!ok);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = (input.value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say("That email doesn't look right. Try again?", false);
      input.focus();
      return;
    }
    button.disabled = true;
    say("Sending…", false);
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, tag: tag, tags: [tag], source: "nourtrades.com/challenge" }),
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        say("You're on the list. I'll send the board when someone takes the lead.", true);
        input.value = "";
        if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: tag });
        if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { item_id: tag });
      })
      .catch(function () {
        say("Couldn't save that just now. Please try again in a minute.", false);
      })
      .then(function () {
        button.disabled = false;
      });
  });
})();
