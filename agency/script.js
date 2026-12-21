/* Northline Studio - small progressive enhancements. The page works without this file. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  var mobileQuery = window.matchMedia("(max-width: 880px)");

  function setMenu(open, returnFocus) {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (!open && returnFocus) toggle.focus();
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link, so the target section is visible.
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a") && mobileQuery.matches) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, true);
      }
    });

    // Leaving the mobile layout resets the menu state.
    mobileQuery.addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- Theme toggle ---------- */
  var themeToggle = document.querySelector("[data-theme-toggle]");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    return root.dataset.theme || (darkQuery.matches ? "dark" : "light");
  }

  function syncThemeButton() {
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(currentTheme() === "dark"));
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("northline-theme", next); } catch (error) { /* ignore */ }
      syncThemeButton();
    });
    darkQuery.addEventListener("change", syncThemeButton);
  }

  /* ---------- Demo contact form ---------- */
  var form = document.querySelector("[data-demo-form]");
  if (form) {
    var status = form.querySelector("[data-form-status]");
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
        status.textContent = "Please fill in your name, a valid email and a few words about the project.";
        status.classList.add("is-error");
        firstInvalid.focus();
        return;
      }

      status.classList.remove("is-error");
      status.textContent = "Thanks! This demo form does not send anything yet. Connect it to your form handler.";
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
