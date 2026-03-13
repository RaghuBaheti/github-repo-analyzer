/* =============================================
   GitHub Repo Analyzer — script.js
   ============================================= */

// ─────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
}

function clearError(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = '';
  el.classList.remove('visible');
}

function showSuccess(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
}

function clearSuccess(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = '';
  el.classList.remove('visible');
}

function formatNumber(n) {
  if (n === undefined || n === null) return '–';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'k';
  return n.toLocaleString();
}

// Deterministic colour palette for language dots
const LANG_COLORS = [
  '#4f9cf9','#a78bfa','#f6c90e','#4fc17a','#f97b4f',
  '#34d399','#fb7185','#60a5fa','#fbbf24','#a3e635'
];
function langColor(name, index) {
  const map = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
    Java: '#b07219', 'C++': '#f34b7d', C: '#555555', 'C#': '#178600',
    Ruby: '#701516', Go: '#00ADD8', Rust: '#dea584', PHP: '#4F5D95',
    Swift: '#F05138', Kotlin: '#A97BFF', HTML: '#e34c26', CSS: '#563d7c',
    Shell: '#89e051', Scala: '#c22d40', Dart: '#00B4AB', Vue: '#42b883',
    R: '#198CE7',
  };
  return map[name] || LANG_COLORS[index % LANG_COLORS.length];
}

// ─────────────────────────────────────────────
// AUTH — Tab Switching
// ─────────────────────────────────────────────

/**
 * showSignin() — Activate the Sign In tab and hide Sign Up panel.
 */
function showSignin() {
  // Switch tab button states
  document.getElementById('tab-signin').classList.add('active');
  document.getElementById('tab-signin').setAttribute('aria-selected', 'true');
  document.getElementById('tab-signup').classList.remove('active');
  document.getElementById('tab-signup').setAttribute('aria-selected', 'false');

  // Switch visible panel
  document.getElementById('panel-signin').classList.add('active');
  document.getElementById('panel-signup').classList.remove('active');

  // Clear all messages on tab switch
  clearError('signin-error');
  clearSuccess('signin-success');
  clearError('signup-error');
  clearSuccess('signup-success');
}

/**
 * showSignup() — Activate the Sign Up tab and hide Sign In panel.
 */
function showSignup() {
  // Switch tab button states
  document.getElementById('tab-signup').classList.add('active');
  document.getElementById('tab-signup').setAttribute('aria-selected', 'true');
  document.getElementById('tab-signin').classList.remove('active');
  document.getElementById('tab-signin').setAttribute('aria-selected', 'false');

  // Switch visible panel
  document.getElementById('panel-signup').classList.add('active');
  document.getElementById('panel-signin').classList.remove('active');

  // Clear all messages on tab switch
  clearError('signin-error');
  clearSuccess('signin-success');
  clearError('signup-error');
  clearSuccess('signup-success');
}

// ─────────────────────────────────────────────
// AUTH — Button Loading State
// ─────────────────────────────────────────────

function setButtonLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.classList.toggle('loading', loading);
}

// ─────────────────────────────────────────────
// AUTH — Sign In
// ─────────────────────────────────────────────

/**
 * signin() — Read credentials from the Sign In form,
 * POST to Flask /login, and redirect to /dashboard on success.
 */
async function signin() {
  clearError('signin-error');
  clearSuccess('signin-success');

  const username = document.getElementById('signin-username').value.trim();
  const password = document.getElementById('signin-password').value;

  // Client-side validation
  if (!username) {
    showError('signin-error', '⚠ Please enter your username.');
    return;
  }
  if (!password) {
    showError('signin-error', '⚠ Please enter your password.');
    return;
  }

  setButtonLoading('signinBtn', true);

  try {
    const res = await fetch('/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ username, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.success) {
      // Store username for the dashboard header display
      localStorage.setItem('gh_username', username);
      window.location.href = '/dashboard';
    } else {
      showError(
        'signin-error',
        `⚠ ${data.message || data.error || 'Invalid credentials. Please try again.'}`
      );
    }
  } catch (err) {
    showError('signin-error', '⚠ Network error. Please check your connection.');
  } finally {
    setButtonLoading('signinBtn', false);
  }
}

// ─────────────────────────────────────────────
// AUTH — Sign Up
// ─────────────────────────────────────────────

/**
 * signup() — Validate sign-up fields, POST to Flask /signup,
 * show server message, then auto-switch to Sign In on success.
 */
async function signup() {
  clearError('signup-error');
  clearSuccess('signup-success');

  const username = document.getElementById('signup-username').value.trim();
  const password = document.getElementById('signup-password').value;
  const confirm  = document.getElementById('signup-confirm').value;

  // Client-side validation
  if (!username) {
    showError('signup-error', '⚠ Please enter a username.');
    return;
  }
  if (!password) {
    showError('signup-error', '⚠ Please enter a password.');
    return;
  }
  if (password.length < 6) {
    showError('signup-error', '⚠ Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showError('signup-error', '⚠ Passwords do not match.');
    return;
  }

  setButtonLoading('signupBtn', true);

  try {
    const res = await fetch('/signup', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ username, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      // Show the success message returned by the server
      showSuccess(
        'signup-success',
        `✓ ${data.message || 'Account created successfully! You can now sign in.'}`
      );

      // Clear sign-up fields
      document.getElementById('signup-username').value = '';
      document.getElementById('signup-password').value = '';
      document.getElementById('signup-confirm').value  = '';

      // Auto-switch to Sign In tab after a short delay
      setTimeout(() => showSignin(), 1800);
    } else {
      showError(
        'signup-error',
        `⚠ ${data.message || data.error || 'Registration failed. Please try again.'}`
      );
    }
  } catch (err) {
    showError('signup-error', '⚠ Network error. Please check your connection.');
  } finally {
    setButtonLoading('signupBtn', false);
  }
}

// ─────────────────────────────────────────────
// DASHBOARD — Logout
// ─────────────────────────────────────────────

function handleLogout() {
  localStorage.removeItem('gh_username');
  window.location.href = '/';
}

// ─────────────────────────────────────────────
// PAGE INIT (DOMContentLoaded)
// ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  // ── Login page: Enter-key support ─────────────
  const signinUsernameEl = document.getElementById('signin-username');
  const signinPasswordEl = document.getElementById('signin-password');
  const signupUsernameEl = document.getElementById('signup-username');
  const signupPasswordEl = document.getElementById('signup-password');
  const signupConfirmEl  = document.getElementById('signup-confirm');

  if (signinUsernameEl) {
    signinUsernameEl.addEventListener('keydown', e => { if (e.key === 'Enter') signin(); });
  }
  if (signinPasswordEl) {
    signinPasswordEl.addEventListener('keydown', e => { if (e.key === 'Enter') signin(); });
  }
  if (signupUsernameEl) {
    signupUsernameEl.addEventListener('keydown', e => { if (e.key === 'Enter') signup(); });
  }
  if (signupPasswordEl) {
    signupPasswordEl.addEventListener('keydown', e => { if (e.key === 'Enter') signup(); });
  }
  if (signupConfirmEl) {
    signupConfirmEl.addEventListener('keydown',  e => { if (e.key === 'Enter') signup(); });
  }

  // ── Dashboard page init ────────────────────────
  const headerUsernameEl = document.getElementById('headerUsername');
  if (headerUsernameEl) {
    const storedUser = localStorage.getItem('gh_username') || 'User';
    headerUsernameEl.textContent = storedUser;
  }

  // Enter key in repo URL field
  const repoUrlInput = document.getElementById('repoUrl');
  if (repoUrlInput) {
    repoUrlInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') analyzeRepo();
    });
  }
});

// ─────────────────────────────────────────────
// PARSE GITHUB URL
// ─────────────────────────────────────────────

function parseGitHubUrl(url) {
  try {
    const u = new URL(url.trim());
    if (!u.hostname.includes('github.com')) return null;
    const parts = u.pathname.replace(/^\//, '').replace(/\/$/, '').split('/');
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch {
    // Try matching plain "owner/repo"
    const match = url.trim().match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (match) return { owner: match[1], repo: match[2] };
    return null;
  }
}

// ─────────────────────────────────────────────
// ANALYZE REPO
// ─────────────────────────────────────────────

async function analyzeRepo() {
  clearError('dashboard-error');

  const repoUrlInput = document.getElementById('repoUrl');
  const url = repoUrlInput?.value.trim();

  if (!url) {
    showError('dashboard-error', '⚠ Please enter a GitHub repository URL.');
    return;
  }

  const parsed = parseGitHubUrl(url);
  if (!parsed) {
    showError('dashboard-error', '⚠ Invalid URL. Use: https://github.com/owner/repo');
    return;
  }

  const { owner, repo } = parsed;
  setLoading(true);

  try {
    const [repoData, langData, contribData] = await Promise.all([
      fetchGitHub(`https://api.github.com/repos/${owner}/${repo}`),
      fetchGitHub(`https://api.github.com/repos/${owner}/${repo}/languages`),
      fetchGitHub(`https://api.github.com/repos/${owner}/${repo}/contributors?per_page=5`),
    ]);

    renderResults(repoData, langData, contribData);
  } catch (err) {
    showError('dashboard-error', `⚠ ${err.message}`);
  } finally {
    setLoading(false);
  }
}

// ─────────────────────────────────────────────
// FETCH HELPER
// ─────────────────────────────────────────────

async function fetchGitHub(url) {
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' }
  });

  if (res.status === 404)  throw new Error('Repository not found. Check the URL and make sure it is public.');
  if (res.status === 403)  throw new Error('GitHub API rate limit exceeded. Please wait a moment and try again.');
  if (res.status === 401)  throw new Error('Unauthorized. The repository may be private.');
  if (!res.ok)             throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);

  return res.json();
}

// ─────────────────────────────────────────────
// LOADING STATE
// ─────────────────────────────────────────────

function setLoading(active) {
  const overlay = document.getElementById('loadingOverlay');
  const btn     = document.getElementById('analyzeBtn');
  if (overlay) overlay.classList.toggle('active', active);
  if (btn)     btn.disabled = active;
}

// ─────────────────────────────────────────────
// RENDER RESULTS
// ─────────────────────────────────────────────

function renderResults(repo, languages, contributors) {

  // ── Repo Header ──────────────────────────────
  const nameEl   = document.getElementById('repoName');
  const linkEl   = document.getElementById('repoLink');
  const descEl   = document.getElementById('repoDescription');
  const avatarEl = document.getElementById('repoAvatar');

  if (nameEl)  nameEl.textContent = repo.full_name || repo.name;
  if (linkEl)  { linkEl.href = repo.html_url; linkEl.textContent = 'View on GitHub ↗'; }
  if (descEl)  descEl.textContent = repo.description || 'No description provided.';
  if (avatarEl && repo.owner?.avatar_url) {
    avatarEl.innerHTML = `<img src="${repo.owner.avatar_url}" alt="${repo.owner.login}" />`;
  }

  // ── Stats ─────────────────────────────────────
  setText('starsCount',    formatNumber(repo.stargazers_count));
  setText('forksCount',    formatNumber(repo.forks_count));
  setText('issuesCount',   formatNumber(repo.open_issues_count));
  setText('watchersCount', formatNumber(repo.watchers_count));

  // ── Languages ────────────────────────────────
  const langList = document.getElementById('languagesList');
  if (langList) {
    const entries = Object.entries(languages || {});
    if (entries.length === 0) {
      langList.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem">No language data available.</p>';
    } else {
      const total = entries.reduce((sum, [, v]) => sum + v, 0);
      langList.innerHTML = entries
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, bytes], i) => {
          const pct   = ((bytes / total) * 100).toFixed(1);
          const color = langColor(name, i);
          return `
            <div class="language-item">
              <span class="lang-dot" style="background:${color}"></span>
              <span class="lang-name">${escapeHtml(name)}</span>
              <div class="lang-bar-wrap">
                <div class="lang-bar" style="width:${pct}%; background:${color}"></div>
              </div>
              <span class="lang-pct">${pct}%</span>
            </div>`;
        }).join('');
    }
  }

  // ── Contributors ──────────────────────────────
  const contribList = document.getElementById('contributorsList');
  if (contribList) {
    const list = Array.isArray(contributors) ? contributors : [];
    if (list.length === 0) {
      contribList.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem">No contributor data available.</p>';
    } else {
      contribList.innerHTML = list.slice(0, 5).map((c, i) => `
        <a class="contributor-item" href="https://github.com/${encodeURIComponent(c.login)}" target="_blank" rel="noopener">
          <div class="contributor-avatar">
            <img src="${c.avatar_url}" alt="${escapeHtml(c.login)}" loading="lazy" />
          </div>
          <div class="contributor-info">
            <div class="contributor-login">${escapeHtml(c.login)}</div>
            <div class="contributor-commits">${formatNumber(c.contributions)} contribution${c.contributions !== 1 ? 's' : ''}</div>
          </div>
          <div class="contributor-rank">#${i + 1}</div>
        </a>`
      ).join('');
    }
  }

  // Animate results section in
  const section = document.getElementById('resultsSection');
  if (section) {
    section.style.animation = 'none';
    section.offsetHeight; // force reflow
    section.style.animation = 'fadeUp 0.4s ease both';
  }
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}