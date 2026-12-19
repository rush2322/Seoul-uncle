/* Seoul Uncle — small progressive enhancements on top of a plain HTML form */

(function () {
  "use strict";

  // current year in the footer
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var form = document.getElementById("request-form");
  var serviceSelect = document.getElementById("service");
  var messageBox = document.getElementById("form-msg");
  var submitBtn = document.getElementById("submit-btn");
  var donePanel = document.getElementById("form-done");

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
      syncConsent();
    });
  });

  /* ---------- filming consent: required only for the free local guest ---------- */
  var consentField = document.getElementById("filming-consent-field");
  var consentBox = document.getElementById("filming-consent");
  var LOCAL_SERVICE = "Local experience guest";

  function syncConsent() {
    if (!serviceSelect || !consentField || !consentBox) return;
    var isLocal = serviceSelect.value === LOCAL_SERVICE;
    consentField.hidden = !isLocal;
    consentBox.disabled = !isLocal;
    consentBox.required = isLocal;
    if (!isLocal) consentBox.checked = false;
  }

  if (serviceSelect) serviceSelect.addEventListener("change", syncConsent);
  syncConsent();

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

  /* ---------- submit ----------
     With JavaScript the form is sent in the background so the visitor stays on
     the page and sees the confirmation. Without JavaScript the plain POST goes
     to the same endpoint and lands on thanks.html (_next). */
  if (!form) return;

  function setMessage(text) {
    if (messageBox) messageBox.textContent = text || "";
  }

  function setLoading(on) {
    if (!submitBtn) return;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.disabled = on;
    var label = submitBtn.querySelector(".btn-label");
    if (label) label.textContent = on ? "Sending…" : "Send request";
  }

  function showDone() {
    setLoading(false);
    if (donePanel) {
      form.hidden = true;
      donePanel.hidden = false;
      donePanel.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    if (bar) bar.style.transform = "translateY(110%)";
  }

  form.addEventListener("submit", function (event) {
    // the consent checkbox is only required for the free local guest (service change syncs it)
    if (serviceSelect && serviceSelect.value === "Local experience guest" && consentBox && !consentBox.checked) {
      event.preventDefault();
      consentBox.focus();
      return;
    }
    if (!window.fetch || !window.FormData) return; // let the browser post it natively
    event.preventDefault();
    setMessage("");

    var payload = {};
    new FormData(form).forEach(function (value, key) {
      if (key === "_honey") return;
      payload[key] = value;
    });
    // let a reply in the inbox go straight back to the sender
    if (payload.email) payload._replyto = payload.email;

    setLoading(true);

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 45000) : null;

    fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) { return response.json().catch(function () { return {}; }); })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (data && (data.success === true || data.success === "true")) {
          showDone();
        } else {
          throw new Error((data && data.message) || "not_ok");
        }
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        setLoading(false);
        setMessage("That didn't go through. Please try once more — or DM @_seoul.uncle on Instagram and I'll pick it up there.");
      });
  });
})();
