/* Saaz Pulse One - mobile menu, launch countdown and demo notify forms.
   The page works without this file: the launch date is printed as plain text. */
(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  var mobileQuery = window.matchMedia("(max-width: 860px)");

  function setMenu(open, returnFocus) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (!open && returnFocus) toggle.focus();
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a") && mobileQuery.matches) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
    });
    mobileQuery.addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- Countdown ----------
     Set the launch moment with data-countdown="YYYY-MM-DDTHH:MM:SS+05:00".
     The visible digits are hidden from screen readers (they would be noise);
     a polite live region speaks only when the hour changes and at launch. */
  var countdown = document.querySelector("[data-countdown]");
  if (countdown) {
    var target = Date.parse(countdown.getAttribute("data-countdown"));
    var grid = countdown.querySelector("[data-countdown-grid]");
    var label = countdown.querySelector(".countdown-label");
    var status = countdown.querySelector("[data-countdown-status]");
    var units = {};
    countdown.querySelectorAll("[data-unit]").forEach(function (el) {
      units[el.getAttribute("data-unit")] = el;
    });
    var lastHourKey = null;
    var timer = null;

    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

    function goLive(announce) {
      if (timer) clearTimeout(timer);
      grid.hidden = true;
      countdown.classList.add("is-live");
      label.textContent = "It's live! Pulse One is available now.";
      document.querySelectorAll("[data-launch-cta]").forEach(function (button) {
        button.textContent = "Get the link";
      });
      if (announce && status) status.textContent = "Pulse One is now live.";
    }

    function tick(isFirst) {
      var diff = target - Date.now();
      if (diff <= 0) {
        goLive(!isFirst);
        return;
      }
      var total = Math.floor(diff / 1000);
      var days = Math.floor(total / 86400);
      var hours = Math.floor((total % 86400) / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var seconds = total % 60;

      units.days.textContent = pad(days);
      units.hours.textContent = pad(hours);
      units.minutes.textContent = pad(minutes);
      units.seconds.textContent = pad(seconds);

      var hourKey = days * 24 + hours;
      if (hourKey !== lastHourKey) {
        // Skip the first render: the printed date already tells people when it drops.
        if (lastHourKey !== null && status) {
          status.textContent = plural(days, "day") + " and " + plural(hours, "hour") + " until launch.";
        }
        lastHourKey = hourKey;
      }

      // Re-align to the start of the next second so the clock never drifts.
      timer = setTimeout(function () { tick(false); }, 1000 - (Date.now() % 1000) + 5);
    }

    if (!isNaN(target)) {
      grid.hidden = false;
      tick(true);
    }
  }

  /* ---------- Demo notify forms ---------- */
  document.querySelectorAll("[data-demo-form]").forEach(function (form) {
    var formStatus = form.querySelector("[data-form-status]");
    var email = form.querySelector('input[type="email"]');
    // The script shows its own messages. Without it the browser validates the form.
    form.noValidate = true;
    // Once a field is corrected, stop marking it as wrong.
    form.addEventListener("input", function (event) {
      var field = event.target;
      if (field.getAttribute("aria-invalid") !== "true" || !field.validity.valid) return;
      field.removeAttribute("aria-invalid");
      if (!form.querySelector('[aria-invalid="true"]')) {
        formStatus.classList.remove("is-error");
        formStatus.textContent = "";
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!email.checkValidity()) {
        email.setAttribute("aria-invalid", "true");
        formStatus.classList.add("is-error");
        formStatus.textContent = "Please enter a valid email address.";
        email.focus();
        return;
      }
      email.removeAttribute("aria-invalid");
      formStatus.classList.remove("is-error");
      formStatus.textContent = "You're on the list. (Demo form: connect it to your mailing list.)";
      form.reset();
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
