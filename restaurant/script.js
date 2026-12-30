/* Koyla Kitchen - mobile menu, menu tabs and demo booking form. The page works without this file. */
(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  var mobileQuery = window.matchMedia("(max-width: 900px)");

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

  /* ---------- Menu tabs (WAI-ARIA tabs pattern, automatic activation) ----------
     Without JavaScript the tablist stays hidden and every category is shown. */
  var tablist = document.querySelector("[data-tablist]");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function panelFor(tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    }

    function selectTab(tab, moveFocus) {
      tabs.forEach(function (other) {
        var selected = other === tab;
        other.setAttribute("aria-selected", String(selected));
        other.tabIndex = selected ? 0 : -1;
        panelFor(other).hidden = !selected;
      });
      if (moveFocus) tab.focus();
      // Keep the active tab visible when the list scrolls sideways on small screens.
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        switch (event.key) {
          case "ArrowRight": next = tabs[(index + 1) % tabs.length]; break;
          case "ArrowLeft": next = tabs[(index - 1 + tabs.length) % tabs.length]; break;
          case "Home": next = tabs[0]; break;
          case "End": next = tabs[tabs.length - 1]; break;
          default: return;
        }
        event.preventDefault();
        selectTab(next, true);
      });
    });

    tablist.hidden = false;
    var initial = tabs.filter(function (tab) { return tab.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    tabs.forEach(function (tab) { panelFor(tab).hidden = tab !== initial; });
  }

  /* ---------- Demo booking form ---------- */
  var form = document.querySelector("[data-demo-form]");
  if (form) {
    var status = form.querySelector("[data-form-status]");
    var dateInput = form.querySelector('input[type="date"]');
    if (dateInput) {
      // Bookings can't be made in the past.
      var today = new Date();
      today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      dateInput.min = today.toISOString().slice(0, 10);
    }

    // The script shows its own messages. Without it the browser validates the form.
    form.noValidate = true;
    // Once a field is corrected, stop marking it as wrong.
    form.addEventListener("input", function (event) {
      var field = event.target;
      if (field.getAttribute("aria-invalid") !== "true" || !field.validity.valid) return;
      field.removeAttribute("aria-invalid");
      if (!form.querySelector('[aria-invalid="true"]')) {
        status.classList.remove("is-error");
        status.textContent = "";
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!field.willValidate) return;
        var valid = field.checkValidity();
        field.setAttribute("aria-invalid", String(!valid));
        if (!valid && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        status.textContent = "Please add your name, a phone number we can call and a date from today onwards.";
        status.classList.add("is-error");
        firstInvalid.focus();
        return;
      }
      status.classList.remove("is-error");
      status.textContent = "Thank you! We'll call to confirm. (Demo form: connect it to your booking system.)";
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
