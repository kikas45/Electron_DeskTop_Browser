const webview = document.getElementById('webview');
const hamburger = document.getElementById('hamburger');
const urlDialog = document.getElementById('urlDialog');
const urlInput = document.getElementById('urlInput');
const closeBtn = document.getElementById('closeBtn');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');
const progressBar = document.getElementById('progressBar');
const errorScreen = document.getElementById('errorScreen');
const errorBtn = document.getElementById('errorBtn');


//  to clear cache fore broswer 

const { ipcRenderer } = require('electron'); // add at the top if not already

const dialogTitle = document.querySelector('.dialogTitle');

// Add this after you define all DOM elements
dialogTitle.addEventListener('click', () => {
  const confirmed = confirm("Do you want to clear the browser cache?");
  if (confirmed) {
    // Ask main process to clear cache
    ipcRenderer.send('clear-cache');
  }
});

// Optional: show a confirmation after cache is cleared
ipcRenderer.on('cache-cleared', () => {
  alert("Browser cache has been cleared!");
});





// Startup: load last saved or Google
window.addEventListener("DOMContentLoaded", () => {
  const savedUrl = localStorage.getItem("lastUrl");
  const startUrl = savedUrl ? savedUrl : "https://www.google.com";

  webview.src = startUrl;
  urlInput.value = startUrl;
});

// Hamburger fade-in
document.addEventListener('mousemove', (e) => {
  const margin = 100;
  if (e.clientY < margin && e.clientX > window.innerWidth - margin) {
    hamburger.style.opacity = 1;
  } else {
    hamburger.style.opacity = 0.05;
  }
});

// Open dialog
hamburger.addEventListener('click', () => {
  urlDialog.showModal();
  urlInput.focus();
});

// Close (X)
closeBtn.addEventListener('click', () => urlDialog.close());

// Clear input + reset to Google

// clearBtn.addEventListener('click', () => {
//   urlInput.value = '';
//   localStorage.removeItem("lastUrl");
//   webview.src = "https://www.google.com";
//   urlInput.value = "https://www.google.com";
//   urlInput.focus();
// });


// Clear input (reset to default but don't reload)
clearBtn.addEventListener('click', () => {
  urlInput.value = "https://www.google.com";
  localStorage.removeItem("lastUrl"); // clear saved last URL
});





// Save + load URL
saveBtn.addEventListener('click', () => loadUrl(urlInput.value.trim()));

// Enter key also saves
urlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') loadUrl(urlInput.value.trim());
});

// Load URL function
function loadUrl(url) {
  if (!url) {
    urlDialog.close();
    return;
  }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  webview.loadURL(url);
  localStorage.setItem("lastUrl", url);  // persist
  urlDialog.close();
  hideError();
}

// Error handling
function showError() { errorScreen.style.display = 'flex'; }
function hideError() { errorScreen.style.display = 'none'; }

webview.addEventListener('did-fail-load', (e) => {
  if (e.errorCode !== -3) showError();
});

errorBtn.addEventListener('click', () => {
  hideError();
  const url = urlInput.value.trim();
  if (url) webview.loadURL(url);
});

// Progress bar
webview.addEventListener('did-start-loading', () => {
  progressBar.style.width = '10%';
  progressBar.style.display = 'block';
});
webview.addEventListener('did-stop-loading', () => {
  progressBar.style.width = '100%';
  setTimeout(() => {
    progressBar.style.display = 'none';
    progressBar.style.width = '0';
  }, 300);
});
webview.addEventListener('did-fail-load', () => {
  progressBar.style.display = 'none';
  progressBar.style.width = '0';
});
