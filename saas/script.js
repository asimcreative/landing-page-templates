/* Ledgerly - mobile menu, pricing toggle and demo sign-up form. The page works without this file. */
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
    // Close when a click lands outside the open panel.
    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") === "true" && !menu.contains(event.target) && !toggle.contains(event.target)) {
        setMenu(false);
      }
    });
    mobileQuery.addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- Pricing: monthly / yearly ----------
     Prices live in data-monthly / data-yearly attributes, so editing the HTML is all
     it takes to change them. The radio buttons are native, so keyboard and screen
     reader support come for free; a polite live region announces the change. */
  var pricing = document.querySelector("[data-pricing]");
  if (pricing) {
    var status = pricing.querySelector("[data-billing-status]");
    var radios = pricing.querySelectorAll('input[name="billing"]');

    function applyBilling(period) {
      pricing.dataset.billing = period;
      pricing.querySelectorAll("[data-monthly][data-yearly]").forEach(function (el) {
        el.textContent = el.getAttribute("data-" + period);
      });
      if (status) {
        status.textContent = period === "yearly"
          ? "Showing yearly prices, billed once a year with 20% off."
          : "Showing monthly prices.";
      }
    }

    radios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (radio.checked) applyBilling(radio.value);
      });
    });

    // Respect a pre-selected radio (for example after the browser restores form state).
    var checked = pricing.querySelector('input[name="billing"]:checked');
    if (checked && checked.value !== "monthly") applyBilling(checked.value);
  }

  /* ---------- Demo sign-up form ---------- */
  var form = document.querySelector("[data-demo-form]");
  if (form) {
    var formStatus = document.querySelector("[data-form-status]");
    var email = form.querySelector('input[type="email"]');
    // The script shows its own messages. Without it the browser validates the form.
    form.noValidate = true;
    // Once a field is corrected, stop marking it as wrong.
    form.addEventListener("input", function (event) {
      var field = event.target;
      if (field.getAttribute("aria-invalid") !== "true" || !field.validity.valid) return;
      field.removeAttribute("aria-invalid");
      if (!form.querySelector('[aria-invalid="true"]')) {
        formStatus.textContent = "";
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!email.checkValidity()) {
        email.setAttribute("aria-invalid", "true");
        formStatus.textContent = "Please enter a valid email address.";
        email.focus();
        return;
      }
      email.removeAttribute("aria-invalid");
      formStatus.textContent = "You're on the list! (Demo form: connect it to your sign-up endpoint.)";
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
