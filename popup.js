const DEBUG_LOGS_ENABLED = false;

function debugLog(...args) {
  if (!DEBUG_LOGS_ENABLED) return;
  console.debug("[MockFill Popup]", ...args);
}

const fillButton = document.getElementById("fill-page-btn");
const defaultButtonContent = fillButton?.innerHTML || "";

if (fillButton) {
  fillButton.addEventListener("click", handleFillPage);
}

async function handleFillPage() {
  if (!fillButton) return;

  setButtonState("working");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setButtonState("error");
      return;
    }

    const tabUrl = tab.url || "";
    if (!/^https?:\/\//i.test(tabUrl)) {
      setButtonState("unsupported");
      return;
    }

    const response = await sendMessageToTab(tab.id, { type: "MOCKFILL_FILL_PAGE" });
    debugLog("Fill response:", response);
    setButtonState((response?.filled || 0) > 0 ? "done" : "none");
  } catch (error) {
    debugLog("Fill failed", error);
    setButtonState("error");
  }
}

function sendMessageToTab(tabId, message) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

function setButtonState(state) {
  if (!fillButton) return;

  fillButton.disabled = state === "working";
  switch (state) {
    case "working":
      fillButton.textContent = "Filling...";
      break;
    case "done":
      fillButton.textContent = "Done!";
      break;
    case "none":
      fillButton.textContent = "No matching fields";
      break;
    case "unsupported":
      fillButton.textContent = "Unsupported page";
      break;
    case "error":
      fillButton.textContent = "Could not fill page";
      break;
    default:
      fillButton.innerHTML = defaultButtonContent;
      return;
  }

  setTimeout(() => {
    fillButton.innerHTML = defaultButtonContent;
    fillButton.disabled = false;
  }, 1500);
}
