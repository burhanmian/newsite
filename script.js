const history = [];

function formatTime(ms) {
  if (ms < 1000) return ms + ' ms';
  return (ms / 1000).toFixed(2) + ' s';
}

function normalizeUrl(raw) {
  raw = raw.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) {
    raw = 'https://' + raw;
  }
  try {
    return new URL(raw).href;
  } catch {
    return null;
  }
}

function showResult(status, message) {
  const el = document.getElementById('result');
  el.className = 'result ' + status;
  el.innerHTML = `<span class="spinner" style="${status === 'checking' ? '' : 'display:none'}"></span>${message}`;
  el.classList.remove('hidden');
}

function showDetails(url, statusText, responseTime) {
  document.getElementById('detailStatus').textContent = statusText;
  document.getElementById('detailTime').textContent = formatTime(responseTime);
  document.getElementById('detailTime2').textContent = new Date().toLocaleTimeString();
  document.getElementById('detailUrl').textContent = url;
  document.getElementById('details').classList.remove('hidden');
}

function addHistory(url, online, responseTime) {
  history.unshift({ url, online, responseTime, time: new Date().toLocaleTimeString() });

  const listEl = document.getElementById('historyList');
  listEl.innerHTML = '';

  history.slice(0, 15).forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <span class="h-url">${escapeHtml(item.url)}</span>
      <span class="h-badge ${item.online ? 'online' : 'offline'}">${item.online ? 'Online' : 'Offline'}</span>
      <span class="h-time">${item.time} &middot; ${formatTime(item.responseTime)}</span>
    `;
    listEl.appendChild(div);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function checkSite() {
  const input = document.getElementById('urlInput');
  const btn = document.getElementById('checkBtn');
  const raw = input.value;

  const url = normalizeUrl(raw);
  if (!url) {
    showResult('offline', '&#10060; Please enter a valid URL.');
    document.getElementById('details').classList.add('hidden');
    return;
  }

  // Update input with normalized URL
  input.value = url;

  btn.disabled = true;
  document.getElementById('details').classList.add('hidden');
  showResult('checking', '<span class="spinner"></span>&nbsp; Checking ' + escapeHtml(url) + '...');

  const start = performance.now();

  try {
    // Use allorigins.win as a CORS proxy to check the site
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}&timestamp=${Date.now()}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(12000) });
    const elapsed = Math.round(performance.now() - start);

    if (res.ok) {
      const data = await res.json();
      // allorigins returns status in the response
      const siteStatus = data.status && data.status.http_code;

      if (siteStatus && siteStatus >= 200 && siteStatus < 400) {
        showResult('online', `&#9989; ${escapeHtml(url)} is <strong>Online</strong>`);
        showDetails(url, `HTTP ${siteStatus} OK`, elapsed);
        addHistory(url, true, elapsed);
      } else if (siteStatus) {
        showResult('offline', `&#9888;&#65039; ${escapeHtml(url)} returned HTTP ${siteStatus}`);
        showDetails(url, `HTTP ${siteStatus}`, elapsed);
        addHistory(url, false, elapsed);
      } else {
        // Fallback: if we got a response from the proxy, assume online
        showResult('online', `&#9989; ${escapeHtml(url)} is <strong>Online</strong>`);
        showDetails(url, 'Reachable', elapsed);
        addHistory(url, true, elapsed);
      }
    } else {
      const elapsed2 = Math.round(performance.now() - start);
      showResult('offline', `&#10060; ${escapeHtml(url)} appears to be <strong>Offline</strong>`);
      showDetails(url, 'Unreachable', elapsed2);
      addHistory(url, false, elapsed2);
    }
  } catch (err) {
    const elapsed = Math.round(performance.now() - start);

    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      showResult('offline', `&#10060; Request timed out — ${escapeHtml(url)} may be <strong>Offline</strong>`);
      showDetails(url, 'Timeout', elapsed);
    } else {
      showResult('offline', `&#10060; Could not reach ${escapeHtml(url)} — it may be <strong>Offline</strong>`);
      showDetails(url, 'Unreachable', elapsed);
    }
    addHistory(url, false, elapsed);
  } finally {
    btn.disabled = false;
  }
}

// Allow Enter key to trigger check
document.getElementById('urlInput').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') checkSite();
});
