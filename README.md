# Kleinanzeigen Infinite Scroll

A Chrome extension that automatically loads more Kleinanzeigen search results
as you scroll, so you don't have to click **Nächste**.

## Install

1. Download or copy this folder to your computer.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select this folder.
5. Open or reload a search results page on
   [Kleinanzeigen](https://www.kleinanzeigen.de/).

## How to use

Scroll down the search results. The extension loads the next page when you
approach the end of the list and skips ads already loaded. A badge in the
top-right corner shows the most recently loaded page. At the end of the
results, an end-of-results message appears. If loading fails, click the error
message to retry.

The extension hides the original pagination when there is a next page and
hides empty ad slots. It does nothing on pages without the expected results
list, pagination, or a next page.

## Privacy and permissions

The extension runs on matching `https://www.kleinanzeigen.de/s-*` pages. It
fetches subsequent result pages from the site using the browser's same-origin
credentials. The extension code does not send data to a separate service or
request additional Chrome permissions.

## Troubleshooting

- Check that the extension is enabled in `chrome://extensions` and reload the
  search page after installing it.
- If loading fails, click the error message to retry.
- The extension relies on Kleinanzeigen's page structure and may stop working
  if the site changes.

## Files

- `manifest.json` registers the extension and its content script.
- `content.js` loads and appends result pages.
- `content.css` styles the loading message and page badge and hides empty ad
  slots.
