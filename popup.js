document.addEventListener('DOMContentLoaded', () => {
  let activeTitle = 'Page Title';
  let activeUrl = '';
  let currentFormat = 'markdown'; // 'markdown' | 'html' | 'plain'

  // DOM Elements
  const tabTitleDisplay = document.getElementById('tab-title-display');
  const tabUrlDisplay = document.getElementById('tab-url-display');
  const previewBox = document.getElementById('preview-box');
  const copyButton = document.getElementById('copy-button');
  const buttonText = document.getElementById('button-text');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  const formatTabs = document.querySelectorAll('.tab-btn');
  
  // Info Dialog DOM Elements
  const infoBtn = document.getElementById('info-btn');
  const creditsDialog = document.getElementById('credits-dialog');
  const dialogCloseX = document.getElementById('dialog-close-x');
  const dialogCloseBtn = document.getElementById('dialog-close-btn');
  const githubLink = document.getElementById('github-link');

  // Format Helper
  function getFormattedText(title, url, format) {
    switch (format) {
      case 'html':
        return `<a href="${url}">${title}</a>`;
      case 'plain':
        return url;
      case 'markdown':
      default:
        // Escape standard bracket characters in title to prevent breaking markdown link syntax
        const sanitizedTitle = title
          .replace(/\[/g, '\\[')
          .replace(/\]/g, '\\]');
        return `[${sanitizedTitle}](${url})`;
    }
  }

  // Update UI (Just regenerate link text preview, no auto-copying)
  function updateUI() {
    const formatted = getFormattedText(activeTitle, activeUrl, currentFormat);
    
    // Update Preview Text Safely
    previewBox.textContent = formatted;
    
    // Update Label / Details
    tabTitleDisplay.textContent = activeTitle;
    tabUrlDisplay.textContent = activeUrl;
  }

  // Perform clipboard copy operation
  async function performCopy(silent = false) {
    const textToCopy = getFormattedText(activeTitle, activeUrl, currentFormat);
    if (!textToCopy) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      if (!silent) {
        triggerSuccessFeedback();
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback method for copying
      const textArea = document.createElement('textarea');
      textArea.value = textToCopy;
      textArea.style.position = 'absolute';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        if (!silent) triggerSuccessFeedback();
      } catch (e) {
        console.error('Fallback copying failed: ', e);
      }
      document.body.removeChild(textArea);
    }
  }

  // Feedback Animations
  let toastTimeout;
  let buttonTimeout;

  function triggerSuccessFeedback() {
    // 1. Toast Notification Animation
    const formatName = currentFormat === 'markdown' ? 'Markdown' 
                     : currentFormat === 'html' ? 'HTML link' 
                     : 'Plain URL';
    toastText.textContent = `${formatName} Copied!`;
    
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);

    // 2. Main Copy Button Animation
    copyButton.classList.add('success');
    buttonText.textContent = 'Copied!';
    
    // Replace SVG to a checkmark inside button (dynamic feedback)
    const originalSvg = copyButton.querySelector('svg').innerHTML;
    copyButton.querySelector('svg').innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';

    clearTimeout(buttonTimeout);
    buttonTimeout = setTimeout(() => {
      copyButton.classList.remove('success');
      buttonText.textContent = 'Copy Link';
      copyButton.querySelector('svg').innerHTML = originalSvg;
    }, 1500);
  }

  // Retrieve current active tab (Update UI only - Auto-Copy is removed)
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0]) {
        const tab = tabs[0];
        activeTitle = tab.title || 'Untitled';
        activeUrl = tab.url || '';
        
        // Handle restricted system URLs
        if (activeUrl.startsWith('chrome://') || activeUrl.startsWith('chrome-extension://')) {
          activeTitle = 'System Page (Read Only)';
        }

        updateUI();
      } else {
        tabTitleDisplay.textContent = 'No Active Tab';
        tabUrlDisplay.textContent = 'Unable to query tab information.';
        previewBox.textContent = '---';
      }
    });
  } else {
    // Development / Browser preview fallback
    activeTitle = 'Example Premium Link Copier Website';
    activeUrl = 'https://example.com/one-click-markdown-link-copier';
    updateUI();
  }

  // Setup tab choice click listeners (Just update preview, no auto-copying)
  formatTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      formatTabs.forEach(btn => btn.classList.remove('active'));
      e.target.classList.add('active');
      
      currentFormat = e.target.getAttribute('data-format');
      updateUI();
    });
  });

  // Setup manual copy button listener
  copyButton.addEventListener('click', () => {
    performCopy(false);
  });

  // --- Credits Dialog Actions ---
  
  // Show dialog
  infoBtn.addEventListener('click', () => {
    creditsDialog.classList.add('show');
  });

  // Hide dialog (Click X)
  dialogCloseX.addEventListener('click', () => {
    creditsDialog.classList.remove('show');
  });

  // Hide dialog (Click OK)
  dialogCloseBtn.addEventListener('click', () => {
    creditsDialog.classList.remove('show');
  });

  // Hide dialog (Click overlay background)
  creditsDialog.addEventListener('click', (e) => {
    if (e.target === creditsDialog) {
      creditsDialog.classList.remove('show');
    }
  });

  // Open GitHub repository securely via chrome.tabs.create if inside extension context
  githubLink.addEventListener('click', (e) => {
    e.preventDefault();
    const url = githubLink.getAttribute('href');
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: url });
    } else {
      window.open(url, '_blank');
    }
  });
});
