// Register context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-markdown-link-ctx",
    title: "Copy Page Link as Markdown",
    contexts: ["page", "link"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "copy-markdown-link-ctx" && tab) {
    let title = tab.title || "Untitled Page";
    let url = tab.url || "";

    // If the user right-clicked a link instead of the blank page, we can copy that specific link
    if (info.linkUrl) {
      url = info.linkUrl;
      // We don't have the link title directly, so we fallback to URL or select text if available,
      // otherwise we use a generic label or query the DOM. Let's use selectionText or fallback.
      title = info.selectionText || "Link";
    }

    const sanitizedTitle = title
      .replace(/\[/g, '\\[')
      .replace(/\]/g, '\\]');
    const markdown = `[${sanitizedTitle}](${url})`;

    // Inject scripting to write to the active tab's clipboard
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (textToCopy) => {
        try {
          // Standard modern approach
          navigator.clipboard.writeText(textToCopy)
            .then(() => {
              console.log("Copied to clipboard via context menu!");
            })
            .catch(err => {
              fallbackCopy(textToCopy);
            });
        } catch (e) {
          fallbackCopy(textToCopy);
        }

        function fallbackCopy(text) {
          const textArea = document.createElement("textarea");
          textArea.value = text;
          textArea.style.position = "fixed";
          textArea.style.opacity = "0";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
        }
      },
      args: [markdown]
    });
  }
});
