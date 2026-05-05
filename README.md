# MockFill Extension

MockFill is a browser extension that fills form fields with realistic mock data for testing.

## Files You Need

Keep these files together in one folder when loading the extension:

- `manifest.json`
- `content.js`
- `mockdata.js`
- `content.css`
- `popup.html`
- `popup.js`
- `icons/` folder

## Install in Chrome (Unpacked)

1. Open Chrome and go to `chrome://extensions/`
2. Turn on **Developer mode** (top-right)
3. Click **Load unpacked**
4. Select this project folder (the folder containing `manifest.json`)
5. The extension should appear as **MockFill**

## Install in Brave

1. Open Brave and go to `brave://extensions/`
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select this project folder

## Install in Microsoft Edge

1. Open Edge and go to `edge://extensions/`
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select this project folder

## How to Use

### Option 1: Inline badge on forms

1. Open any website with a form (`http` or `https`)
2. Hover over an input field
3. Click the MockFill badge that appears
4. Review fields and click **Fill Selected**

### Option 2: Popup action

1. Click the MockFill extension icon in the toolbar
2. Click **Fill Current Page**

## Update After Code Changes

When you change files:

1. Go back to your browser extensions page
2. Click the **Reload** button on MockFill
3. Refresh the target web page

## Troubleshooting

- **Extension not visible:** Confirm you selected the folder with `manifest.json`
- **Nothing happens on page:** Use an `http`/`https` page (not `chrome://` or extension pages)
- **Popup says unsupported page:** Open a regular website tab and try again
- **Changes not reflected:** Reload extension and refresh tab

## Privacy

MockFill generates local mock values in your browser and does not send form data to external servers.
