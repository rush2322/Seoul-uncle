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

  /* ---------- submit ---------- */
  if (!form) return;

  function setMessage(text) {
    if (messageBox) messageBox.textContent = text || "";
  }

  function setLoading(on) {
    if (!submitBtn) return;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.disabled = on;
  }

  function firstInvalid() {
    var fields = form.querySelectorAll("input[required], select[required], textarea[required]");
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].checkValidity()) return fields[i];
    }
    return null;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    setMessage("");

    // honeypot: a bot filled the hidden field — show success, send nothing
    var honey = form.querySelector('input[name="_honey"]');
    if (honey && honey.value) {
      showDone();
      return;
    }

    var invalid = firstInvalid();
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return;
    }

    var payload = {};
    new FormData(form).forEach(function (value, key) {
      if (key === "_honey") return;
      payload[key] = value;
    });
    // let a reply in the inbox go straight back to the sender
    if (payload.email) payload._replyto = payload.email;

    setLoading(true);

    fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; });
      })
      .then(function (data) {
        var ok = data && (data.success === true || data.success === "true");
        if (ok) {
          showDone();
        } else {
          throw new Error((data && data.message) || "not_ok");
        }
      })
      .catch(function () {
        setLoading(false);
        setMessage(
          "That didn't go through. Please try once more — or DM me on Instagram @_seoul.uncle and I'll pick it up there."
        );
      });
  });

  function showDone() {
    setLoading(false);
    if (form && donePanel) {
      form.hidden = true;
      donePanel.hidden = false;
      donePanel.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    if (bar) bar.style.transform = "translateY(110%)";
  }
})();
