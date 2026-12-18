/* Seoul Uncle — small progressive enhancements on top of a plain HTML form */

(function () {
  "use strict";

  // current year in the footer
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var form = document.getElementById("request-form");
  var serviceSelect = document.getElementById("service");
  var submitBtn = document.getElementById("submit-btn");

  /* ---------- "Request a booking" / "Apply as a guest" preselect the type ---------- */
  var SERVICE_MAP = {
    booking: "Booking — restaurant, cafe or venue",
    local: "Local experience guest"
  };

  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      var wanted = SERVICE_MAP[link.getAttribute("data-service")];
      if (!wanted || !serviceSelect) return;
      for (var i = 0; i < serviceSelect.options.length; i++) {
        if (serviceSelect.options[i].value === wanted) {
          serviceSelect.selectedIndex = i;
          break;
        }
      }
    });
  });

  /* ---------- keep the mobile bar out of the way once the form is on screen ---------- */
  var bar = document.querySelector(".mobile-bar");
  var requestSection = document.getElementById("request");
  if (bar && requestSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        bar.style.transform = entry.isIntersecting ? "translateY(110%)" : "translateY(0)";
      });
    }, { threshold: 0.18 }).observe(requestSection);
  }

  /* ---------- sending state ----------
     The form is a plain POST to the form endpoint, so it works even without
     JavaScript and inside in-app browsers. This only shows that it is sending
     while the browser navigates away to the thank-you page. */
  if (!form) return;

  form.addEventListener("submit", function () {
    // let a reply in the inbox go straight back to the sender
    var emailField = document.getElementById("email");
    var replyTo = document.getElementById("replyto");
    if (emailField && replyTo) replyTo.value = emailField.value;

    if (!submitBtn) return;
    var label = submitBtn.querySelector(".btn-label");
    if (label) label.textContent = "Sending…";
    submitBtn.classList.add("is-loading");
    submitBtn.disabled = true;
    setTimeout(function () {
      // if the browser blocks the navigation, give the button back
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      if (label) label.textContent = "Send request";
    }, 15000);
  });
})();
