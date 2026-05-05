(() => {
  const DEBUG_LOGS_ENABLED = false;

  let currentProfile = null;
  let currentMappings = [];
  let badge = null;
  let modal = null;
  let hideTimeout = null;
  let messageListenerAttached = false;

  function debugLog(...args) {
    if (!DEBUG_LOGS_ENABLED) return;
    console.debug("[MockFill]", ...args);
  }

  function init() {
    if (document.getElementById("mockfill-badge")) return;
    createBadge();
    createModal();
    attachListeners();
    setupRuntimeMessaging();
    debugLog("Content script initialized");
  }

  function setupRuntimeMessaging() {
    if (messageListenerAttached) return;
    if (!chrome?.runtime?.onMessage) return;

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type !== "MOCKFILL_FILL_PAGE") return;
      const filled = fillAllVisibleInputs();
      sendResponse({ filled });
    });

    messageListenerAttached = true;
  }

  function createBadge() {
    badge = document.createElement("div");
    badge.id = "mockfill-badge";
    badge.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    `;
    document.body.appendChild(badge);

    badge.addEventListener("mouseenter", () => {
      clearTimeout(hideTimeout);
    });
    badge.addEventListener("mouseleave", () => {
      scheduleBadgeHide();
    });
    badge.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      showModal();
    });
  }

  function createModal() {
    modal = document.createElement("div");
    modal.id = "mockfill-modal-overlay";
    modal.innerHTML = `
      <div class="mockfill-modal">
        <div class="mockfill-modal-header">
          <div class="mockfill-modal-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
            </svg>
            MockFill
          </div>
          <button class="mockfill-close-btn" id="mockfill-close">&times;</button>
        </div>
        <div class="mockfill-select-bar" id="mockfill-select-bar">
          <label class="mockfill-select-all-label">
            <input type="checkbox" id="mockfill-select-all" checked>
            <span>Select All</span>
          </label>
          <span class="mockfill-selected-count" id="mockfill-count"></span>
        </div>
        <div class="mockfill-modal-body" id="mockfill-preview"></div>
        <div class="mockfill-modal-footer">
          <button class="mockfill-btn mockfill-btn-secondary" id="mockfill-regenerate">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
            </svg>
            Regenerate
          </button>
          <button class="mockfill-btn mockfill-btn-primary" id="mockfill-fill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Fill Selected
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#mockfill-close").addEventListener("click", hideModal);
    modal.querySelector("#mockfill-regenerate").addEventListener("click", regenerate);
    modal.querySelector("#mockfill-fill").addEventListener("click", fillForm);
    modal.querySelector("#mockfill-select-all").addEventListener("change", onSelectAllToggle);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) hideModal();
    });

  }

  function attachListeners() {
    document.addEventListener("mouseover", (e) => {
      const input = e.target.closest("input, textarea, select");
      if (!input) return;
      if (input.closest("#mockfill-modal-overlay")) return;

      const tag = input.tagName.toLowerCase();
      const type = (input.type || "").toLowerCase();
      const skipTypes = ["hidden", "submit", "button", "reset", "image", "file", "checkbox", "radio"];
      if (tag === "input" && skipTypes.includes(type)) return;

      positionBadge(input);
    });

    document.addEventListener("mouseout", (e) => {
      const related = e.relatedTarget;
      if (related && (related === badge || badge.contains(related))) return;

      const input = e.target.closest("input, textarea, select");
      if (!input) return;
      scheduleBadgeHide();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("mockfill-overlay-visible")) {
        hideModal();
      }
    });
  }

  function positionBadge(input) {
    clearTimeout(hideTimeout);
    const rect = input.getBoundingClientRect();
    badge.classList.add("mockfill-badge-visible");

    requestAnimationFrame(() => {
      const badgeSize = 24;
      badge.style.top = `${rect.top + (rect.height - badgeSize) / 2}px`;
      badge.style.left = `${rect.right - badgeSize - 6}px`;
    });
  }

  function scheduleBadgeHide() {
    hideTimeout = setTimeout(() => {
      badge.classList.remove("mockfill-badge-visible");
    }, 500);
  }

  function showModal() {
    badge.classList.remove("mockfill-badge-visible");
    currentProfile = MockData.generateProfile();
    renderPreview();
    modal.classList.add("mockfill-overlay-visible");
    requestAnimationFrame(() => {
      modal.querySelector(".mockfill-modal").classList.add("mockfill-modal-visible");
    });
  }

  function hideModal() {
    const m = modal.querySelector(".mockfill-modal");
    m.classList.remove("mockfill-modal-visible");
    setTimeout(() => {
      modal.classList.remove("mockfill-overlay-visible");
    }, 200);
  }

  function regenerate() {
    currentProfile = MockData.generateProfile();
    const body = modal.querySelector("#mockfill-preview");
    body.style.opacity = "0";
    setTimeout(() => {
      renderPreview();
      body.style.opacity = "1";
    }, 150);
  }

  function renderPreview() {
    const inputs = getAllFormInputs();
    currentMappings = [];

    for (const input of inputs) {
      const fieldType = MockData.detectFieldType(input);
      if (fieldType && currentProfile[fieldType] !== undefined) {
        currentMappings.push({
          label: getInputLabel(input) || fieldType,
          fieldType,
          value: currentProfile[fieldType],
          input,
        });
      }
    }

    const preview = modal.querySelector("#mockfill-preview");
    const selectBar = modal.querySelector("#mockfill-select-bar");
    const selectAll = modal.querySelector("#mockfill-select-all");

    if (currentMappings.length === 0) {
      selectBar.style.display = "none";
      preview.innerHTML = `
        <div class="mockfill-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <p>No recognizable form fields found on this page.</p>
        </div>
      `;
      return;
    }

    selectBar.style.display = "flex";
    selectAll.checked = true;

    preview.innerHTML = currentMappings.map((m, i) => `
      <label class="mockfill-field-row" data-idx="${i}">
        <input type="checkbox" class="mockfill-row-cb" data-idx="${i}" checked>
        <span class="mockfill-field-label">${escapeHtml(m.label)}</span>
        <span class="mockfill-field-value">${escapeHtml(String(m.value))}</span>
      </label>
    `).join("");

    preview.querySelectorAll(".mockfill-row-cb").forEach((cb) => {
      cb.addEventListener("change", () => updateSelectionCount());
    });

    updateSelectionCount();
  }

  function onSelectAllToggle() {
    const checked = modal.querySelector("#mockfill-select-all").checked;
    modal.querySelectorAll(".mockfill-row-cb").forEach((cb) => {
      cb.checked = checked;
    });
    updateSelectionCount();
  }

  function updateSelectionCount() {
    const total = modal.querySelectorAll(".mockfill-row-cb").length;
    const selected = modal.querySelectorAll(".mockfill-row-cb:checked").length;
    const countEl = modal.querySelector("#mockfill-count");
    countEl.textContent = `${selected} of ${total} selected`;

    const selectAll = modal.querySelector("#mockfill-select-all");
    selectAll.checked = selected === total;
    selectAll.indeterminate = selected > 0 && selected < total;

    const fillBtn = modal.querySelector("#mockfill-fill");
    if (selected === 0) {
      fillBtn.classList.add("mockfill-btn-disabled");
    } else {
      fillBtn.classList.remove("mockfill-btn-disabled");
    }
  }

  function fillSingleInput(input, value) {
    const proto = input.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;

    if (nativeSetter) {
      nativeSetter.call(input, value);
    } else {
      input.value = value;
    }

    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  function fillForm() {
    if (!currentProfile || currentMappings.length === 0) return;

    const checkedBoxes = modal.querySelectorAll(".mockfill-row-cb:checked");
    if (checkedBoxes.length === 0) return;

    let filled = 0;
    checkedBoxes.forEach((cb) => {
      const idx = parseInt(cb.dataset.idx, 10);
      const mapping = currentMappings[idx];
      if (!mapping) return;
      fillSingleInput(mapping.input, String(mapping.value));
      filled++;
    });

    hideModal();
    showToast(filled);
  }

  function fillAllVisibleInputs() {
    if (typeof MockData === "undefined") return 0;

    const profile = MockData.generateProfile();
    const inputs = getAllFormInputs();
    let filled = 0;

    for (const input of inputs) {
      const fieldType = MockData.detectFieldType(input);
      if (!fieldType || profile[fieldType] === undefined) continue;
      fillSingleInput(input, String(profile[fieldType]));
      filled++;
    }

    if (filled > 0) showToast(filled);
    return filled;
  }

  function showToast(count) {
    const toast = document.createElement("div");
    toast.className = "mockfill-toast";
    toast.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Filled ${count} field${count !== 1 ? "s" : ""} with mock data
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("mockfill-toast-visible"));
    setTimeout(() => {
      toast.classList.remove("mockfill-toast-visible");
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  function getAllFormInputs() {
    return [...document.querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea, select'
    )].filter((el) => {
      return el.offsetParent !== null && !el.disabled && !el.readOnly;
    });
  }

  function getInputLabel(input) {
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) return label.textContent.trim();
    }
    const parent = input.closest("label");
    if (parent) return parent.textContent.trim();
    return input.placeholder || input.name || input.id || "";
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
