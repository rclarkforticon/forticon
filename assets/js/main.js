(function () {
  "use strict";

  // ------------------------------------------------------------------
  // CONFIG — fill these in once the HubSpot Form has been created.
  // See HUBSPOT_SETUP.md for exactly how to get these two values.
  // ------------------------------------------------------------------
  var HUBSPOT_PORTAL_ID = "6515005";
  var HUBSPOT_FORM_GUID = "REPLACE_WITH_YOUR_FORM_GUID";

  // DEMO_MODE: set to false once HUBSPOT_FORM_GUID above is real.
  // While true, Submit skips the HubSpot API call and just shows the
  // thank-you screen, so the flow can be demoed before setup is finished.
  var DEMO_MODE = true;

  var STEP_ORDER = ["1", "2", "3"];
  var currentStepIndex = 0;

  var form = document.getElementById("discovery-form");
  var panels = {
    intro: document.querySelector('[data-panel="intro"]'),
    1: document.querySelector('[data-panel="1"]'),
    2: document.querySelector('[data-panel="2"]'),
    3: document.querySelector('[data-panel="3"]'),
    done: document.querySelector('[data-panel="done"]'),
    error: document.querySelector('[data-panel="submit-error"]')
  };
  var progressFill = document.querySelector("[data-progress-fill]");
  var progressSteps = document.querySelectorAll("[data-progress-step]");
  var formNav = document.querySelector(".form-nav");
  var formNavError = document.querySelector("[data-form-error]");
  var progressBar = document.querySelector("[data-progress]");

  function showPanel(key) {
    Object.keys(panels).forEach(function (k) {
      if (panels[k]) panels[k].classList.remove("is-active");
    });
    if (panels[key]) panels[key].classList.add("is-active");

    var isFormStep = STEP_ORDER.indexOf(key) !== -1;
    progressBar.style.display = isFormStep ? "" : "none";
    formNav.style.display = isFormStep ? "" : "none";

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateProgress() {
    var stepNum = currentStepIndex + 1;
    var pct = (stepNum / STEP_ORDER.length) * 100;
    progressFill.style.width = pct + "%";

    progressSteps.forEach(function (li) {
      var n = li.getAttribute("data-progress-step");
      li.classList.remove("is-active", "is-complete");
      if (parseInt(n, 10) < stepNum) li.classList.add("is-complete");
      if (parseInt(n, 10) === stepNum) li.classList.add("is-active");
    });
  }

  function goToStep(index) {
    currentStepIndex = index;
    showPanel(STEP_ORDER[index]);
    updateProgress();
    formNavError.textContent = "";
  }

  document.querySelector('[data-action="start"]').addEventListener("click", function () {
    goToStep(0);
  });

  document.querySelector('[data-action="retry"]').addEventListener("click", function () {
    goToStep(STEP_ORDER.length - 1);
  });

  document.querySelector('[data-action="back"]').addEventListener("click", function () {
    if (currentStepIndex > 0) goToStep(currentStepIndex - 1);
  });

  document.querySelector('[data-action="next"]').addEventListener("click", function () {
    if (!validateStep(STEP_ORDER[currentStepIndex])) return;
    if (currentStepIndex < STEP_ORDER.length - 1) goToStep(currentStepIndex + 1);
  });

  // ------------------------------------------------------------------
  // Validation
  // ------------------------------------------------------------------

  function validateStep(stepKey) {
    var panel = panels[stepKey];
    var valid = true;
    formNavError.textContent = "";

    // Text/email/tel required inputs
    panel.querySelectorAll(".field").forEach(function (fieldEl) {
      var input = fieldEl.querySelector("input[required]");
      if (input) {
        var ok = input.checkValidity() && input.value.trim() !== "";
        toggleFieldError(fieldEl, !ok);
        if (!ok) valid = false;
      }
    });

    // Required choice groups (radio groups with at least one `required` input,
    // or checkbox groups flagged with data-required-group)
    panel.querySelectorAll("fieldset.field").forEach(function (fieldset) {
      var grid = fieldset.querySelector(".choice-grid");
      if (!grid) return;
      var isRequired = fieldset.getAttribute("data-required") === "true";
      if (!isRequired) return;

      var type = grid.getAttribute("data-type");
      var checked = grid.querySelectorAll("input:checked");
      var ok = checked.length > 0;
      toggleFieldError(fieldset, !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      formNavError.textContent = "Please fill in the required fields above before continuing.";
    }

    return valid;
  }

  function toggleFieldError(fieldEl, hasError) {
    fieldEl.classList.toggle("has-error", hasError);
  }

  // Clear error state as soon as the user fixes a field
  form.addEventListener("input", function (e) {
    var fieldEl = e.target.closest(".field");
    if (fieldEl) toggleFieldError(fieldEl, false);
  });
  form.addEventListener("change", function (e) {
    var fieldEl = e.target.closest(".field");
    if (fieldEl) toggleFieldError(fieldEl, false);
  });

  // ------------------------------------------------------------------
  // Submit
  // ------------------------------------------------------------------

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateStep(STEP_ORDER[currentStepIndex])) return;

    var submitBtn = document.querySelector('[data-action="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting…";

    submitToHubSpot()
      .then(function () {
        showPanel("done");
      })
      .catch(function (err) {
        console.error("Discovery form submission failed:", err);
        showPanel("error");
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit";
      });
  });

  function submitToHubSpot() {
    if (DEMO_MODE) {
      console.info("[DEMO_MODE] Skipping real HubSpot submission.");
      return new Promise(function (resolve) {
        setTimeout(resolve, 600);
      });
    }

    var data = new FormData(form);
    var fields = [];
    var seenMulti = {};

    // Split full name into first/last for HubSpot's standard properties
    var fullName = (data.get("full_name") || "").trim();
    var spaceIdx = fullName.indexOf(" ");
    var firstName = spaceIdx === -1 ? fullName : fullName.slice(0, spaceIdx);
    var lastName = spaceIdx === -1 ? "" : fullName.slice(spaceIdx + 1);
    fields.push({ name: "firstname", value: firstName });
    fields.push({ name: "lastname", value: lastName });

    var directMap = {
      company: "company",
      email: "email",
      phone: "phone",
      property_address: "property_address",
      contact_role: "contact_role",
      preferred_contact_method: "preferred_contact_method",
      contractor_priorities_other: "contractor_priorities_other",
      relationship_type: "relationship_type",
      decision_timeline: "decision_timeline",
      decision_makers: "decision_makers",
      decision_makers_other: "decision_makers_other",
      prior_work_history: "prior_work_history",
      prior_work_details: "prior_work_details",
      other_bids: "other_bids",
      property_occupancy: "property_occupancy",
      project_concerns_other: "project_concerns_other",
      additional_notes: "additional_notes"
    };

    var multiCheckboxFields = ["contractor_priorities", "work_type_needed", "project_concerns"];

    Object.keys(directMap).forEach(function (formName) {
      var value = data.get(formName);
      if (value !== null && value !== "") {
        fields.push({ name: directMap[formName], value: value });
      }
    });

    multiCheckboxFields.forEach(function (name) {
      if (seenMulti[name]) return;
      seenMulti[name] = true;
      var values = data.getAll(name);
      if (values.length) {
        fields.push({ name: name, value: values.join(";") });
      }
    });

    var payload = {
      fields: fields,
      context: {
        pageUri: window.location.href,
        pageName: document.title
      }
    };

    var url =
      "https://api.hsforms.com/submissions/v3/integration/submit/" +
      HUBSPOT_PORTAL_ID +
      "/" +
      HUBSPOT_FORM_GUID;

    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) {
        return res.json().then(function (body) {
          throw new Error("HubSpot submission error: " + JSON.stringify(body));
        });
      }
      return res.json();
    });
  }

  // Initial state
  showPanel("intro");
})();
