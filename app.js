// Page behaviour: merge, project panel, hero list view, live GitHub list.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- live links and demo logins ---------------- */
  var LIVE = {
    studyflow: { live: 'https://studyflow-tutor.deepak369ai.workers.dev', label: 'Open StudyFlow' },
    'relay-mini-helpdesk': {
      live: 'https://relay-mini-helpdesk.onrender.com',
      label: 'Open the app',
      creds: [['demo login', 'priya.raman@example.com'], ['password', 'RelayDemo2026!']],
      note: 'Free hosting, so the first load after a quiet spell can take up to a minute.'
    },
    'breathe-esg-prototype': { live: 'https://breathe-esg-prototype-kappa.vercel.app', label: 'Open the app' }
  };

  var DESC = {
    'relay-mini-helpdesk': 'Support ticket system: JWT login, two roles, 14 REST endpoints, PostgreSQL.',
    'breathe-esg-prototype': 'ESG data ingestion and analyst review: React front end, Django REST back end.'
  };
  var LANG = { Java: '#b07219', TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c', Go: '#00ADD8', 'C#': '#178600', Shell: '#89e051' };
  var PINNED = ['studyflow', 'relay-mini-helpdesk', 'breathe-esg-prototype'];

  var FALLBACK = [
  {
    "name": "studyflow",
    "description": "An open-source AI tutor for classes 9-12: a short plan, then one idea at a time with diagrams, checkpoint questions and a draw-it-yourself stage.",
    "language": "TypeScript",
    "stars": 0,
    "pushed": "2026-12-10",
    "url": "https://github.com/Deepak-ai369/studyflow"
  },
  {
    "name": "coaching-site-demo",
    "description": "One-page website template for a coaching institute. Demo, not a real institute.",
    "language": "HTML",
    "stars": 0,
    "pushed": "2026-12-09",
    "url": "https://github.com/Deepak-ai369/coaching-site-demo"
  },
  {
    "name": "webhook-inspector",
    "description": "Local webhook capture and replay server. Java, no dependencies.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/webhook-inspector"
  },
  {
    "name": "openapi-breaking-diff",
    "description": "Lists breaking changes between two OpenAPI 3 specs (JSON). Java CLI, CI-friendly.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/openapi-breaking-diff"
  },
  {
    "name": "mock-api-server",
    "description": "Mock REST API from a JSON file with delay and random error injection. Java, no dependencies.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/mock-api-server"
  },
  {
    "name": "issue-triage-agent",
    "description": "Triages new GitHub issues with an LLM (or offline rules): label, summary, drafted reply for human review. Java, no dependencies.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/issue-triage-agent"
  },
  {
    "name": "flaky-test-tracker",
    "description": "Ranks flaky tests from JUnit XML reports across CI runs. Java CLI.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/flaky-test-tracker"
  },
  {
    "name": "env-drift",
    "description": "Compare .env.example with real env files: finds missing, blank and undocumented keys. Java CLI, CI-friendly.",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/env-drift"
  },
  {
    "name": "relay-mini-helpdesk",
    "description": "",
    "language": "Java",
    "stars": 0,
    "pushed": "2026-12-06",
    "url": "https://github.com/Deepak-ai369/relay-mini-helpdesk"
  },
  {
    "name": "vulnscan",
    "description": "Single-file Python scanner: hardcoded secrets, risky code patterns, vulnerable dependencies (OSV.dev), risky CI and Docker settings, ranked by severity.",
    "language": "Python",
    "stars": 0,
    "pushed": "2026-12-04",
    "url": "https://github.com/Deepak-ai369/vulnscan"
  },
  {
    "name": "ai-news-bot",
    "description": "Posts AI news from RSS feeds to a Telegram channel every 3 hours via GitHub Actions",
    "language": "Python",
    "stars": 0,
    "pushed": "2026-12-02",
    "url": "https://github.com/Deepak-ai369/ai-news-bot"
  },
  {
    "name": "breathe-esg-prototype",
    "description": "",
    "language": "Python",
    "stars": 0,
    "pushed": "2026-05-28",
    "url": "https://github.com/Deepak-ai369/breathe-esg-prototype"
  }
];

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ago(iso) {
    var then = new Date(iso + 'T00:00:00Z').getTime();
    if (isNaN(then)) return '';
    var d = Math.floor((Date.now() - then) / 86400000);
    if (d <= 0) return 'today';
    if (d === 1) return 'yesterday';
    if (d < 7) return d + ' days ago';
    if (d < 30) return Math.floor(d / 7) + (d < 14 ? ' week ago' : ' weeks ago');
    if (d < 365) return Math.floor(d / 30) + ' months ago';
    return Math.floor(d / 365) + ' years ago';
  }

  function descOf(r) { return r.description || DESC[r.name] || ''; }

  /* ---------------- repo data, shared by the list and the 3D scene ---------------- */
  var reposPromise = null;
  function loadRepos() {
    if (reposPromise) return reposPromise;
    reposPromise = new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        resolve({ repos: FALLBACK.slice(), live: false });
      }, 7000);

      if (!window.fetch) {
        clearTimeout(timer);
        done = true;
        resolve({ repos: FALLBACK.slice(), live: false });
        return;
      }

      fetch('https://api.github.com/users/Deepak-ai369/repos?per_page=100&sort=pushed', { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (data) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          var repos = (Array.isArray(data) ? data : []).filter(function (r) {
            return !r.fork && r.name !== 'resume';
          }).map(function (r) {
            return {
              name: r.name,
              description: (r.description || '').replace(/\u2019/g, "'"),
              language: r.language,
              stars: r.stargazers_count,
              pushed: (r.pushed_at || '').slice(0, 10),
              url: r.html_url
            };
          });
          if (!repos.length) { resolve({ repos: FALLBACK.slice(), live: false }); return; }
          repos.sort(function (a, b) { return (b.pushed || '').localeCompare(a.pushed || ''); });
          resolve({ repos: repos, live: true });
        })
        .catch(function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve({ repos: FALLBACK.slice(), live: false });
        });
    });
    return reposPromise;
  }

  /* ---------------- project panel ---------------- */
  var panel = document.getElementById('project-panel');

  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    panel.innerHTML = '';
    document.body.classList.remove('panel-open');
  }

  function openProject(repo) {
    if (!panel) return;
    var extra = LIVE[repo.name] || {};
    var lang = repo.language || '';
    var dot = LANG[lang] || '#8b949e';
    var html = '';
    html += '<button class="panel-close" aria-label="Close">&#215;</button>';
    html += '<p class="panel-kicker">' + (extra.live ? 'Live project' : 'Repository') + '</p>';
    html += '<h3>' + esc(repo.name) + '</h3>';
    html += '<p class="panel-desc">' + esc(descOf(repo)) + '</p>';
    html += '<p class="panel-meta">' + (lang ? '<span class="lang"><i style="background:' + dot + '"></i>' + esc(lang) + '</span>' : '') +
            '<span>&#9733; ' + (repo.stars || 0) + '</span><span>pushed ' + esc(ago(repo.pushed)) + '</span></p>';
    if (extra.creds) {
      html += '<div class="creds">' + extra.creds.map(function (c) {
        return '<div class="line"><span class="k">' + esc(c[0]) + '</span><span class="v">' + esc(c[1]) + '</span><button class="copy" data-copy="' + esc(c[1]) + '">copy</button></div>';
      }).join('') + '</div>';
    }
    html += '<div class="panel-actions">';
    if (extra.live) html += '<a class="btn btn-primary" href="' + esc(extra.live) + '" target="_blank" rel="noopener">' + esc(extra.label || 'Open it') + '</a>';
    html += '<a class="btn" href="' + esc(repo.url) + '" target="_blank" rel="noopener">Code on GitHub</a>';
    html += '</div>';
    if (extra.note) html += '<p class="panel-note">' + esc(extra.note) + '</p>';
    panel.innerHTML = html;
    panel.hidden = false;
    document.body.classList.add('panel-open');
    bindCopy(panel);
    var close = panel.querySelector('.panel-close');
    if (close) close.addEventListener('click', closePanel);
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  /* ---------------- copy buttons ---------------- */
  function bindCopy(root) {
    root.querySelectorAll('.copy').forEach(function (b) {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function () {
        var text = b.getAttribute('data-copy') || '';
        var done = function () {
          var old = b.textContent;
          b.textContent = 'copied';
          setTimeout(function () { b.textContent = old; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          var t = document.createElement('textarea');
          t.value = text;
          document.body.appendChild(t);
          t.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(t);
          done();
        }
      });
    });
  }
  bindCopy(document);

  /* ---------------- hero list view ---------------- */
  var heroList = document.getElementById('hero-list');
  var viewBtn = document.getElementById('view-toggle');
  var hint = document.getElementById('hero-hint');

  function renderHeroList(repos) {
    if (!heroList) return;
    heroList.innerHTML = repos.map(function (r) {
      var extra = LIVE[r.name] || {};
      var lang = r.language || '';
      var dot = LANG[lang] || '#8b949e';
      return '<button class="hrow" data-name="' + esc(r.name) + '">' +
        '<span class="hrow-main"><span class="hrow-name">' + esc(r.name) + '</span>' +
        '<span class="hrow-desc">' + esc(descOf(r)) + '</span></span>' +
        '<span class="hrow-meta">' + (lang ? '<span class="lang"><i style="background:' + dot + '"></i>' + esc(lang) + '</span>' : '') +
        (extra.live ? '<span class="tag">Live</span>' : '') +
        '<span class="hrow-pushed">' + esc(ago(r.pushed)) + '</span></span>' +
        '</button>';
    }).join('');

    heroList.querySelectorAll('.hrow').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-name');
        var repo = (heroList.__repos || []).filter(function (r) { return r.name === name; })[0];
        if (repo) openProject(repo);
      });
    });
  }

  function setMode(mode) {
    var on = mode === 'list';
    if (canvasEl) canvasEl.style.display = on ? 'none' : '';
    if (heroList) heroList.hidden = !on;
    if (hint) hint.hidden = on;
    if (viewBtn) {
      viewBtn.textContent = on ? 'View in 3D' : 'View as a list';
      viewBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (window.CVScene) window.CVScene.setPaused(on);
  }

  var canvasEl = document.getElementById('scene');
  if (viewBtn) {
    viewBtn.addEventListener('click', function () {
      setMode(viewBtn.getAttribute('aria-pressed') === 'true' ? '3d' : 'list');
    });
  }

  loadRepos().then(function (res) {
    if (heroList) { heroList.__repos = res.repos; renderHeroList(res.repos); }
    renderGithub(res);
  });

  /* ---------------- merge ---------------- */
  var merged = false;
  var stateEl = document.getElementById('state');
  var mergeBox = document.getElementById('mergebox');

  function doMerge(scroll) {
    if (merged) {
      if (scroll) document.getElementById('work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    merged = true;
    document.querySelectorAll('#mergebtn, #mergebtn-hero, #plain-merge, #teaser-merge').forEach(function (b) {
      b.disabled = true;
      if (b.id === 'mergebtn' || b.id === 'mergebtn-hero') b.textContent = 'Merging\u2026';
    });

    setTimeout(function () {
      if (stateEl) { stateEl.textContent = 'Merged'; stateEl.className = 'badge merged'; }
      if (mergeBox) {
        mergeBox.classList.add('done');
        var row = mergeBox.querySelector('.merge-row');
        if (row) row.innerHTML =
          '<span class="ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm0 2.122a2.25 2.25 0 1 0-1.5 0v.878A2.25 2.25 0 0 0 5.75 8.5h2.5v1.128a2.251 2.251 0 1 0 1.5 0V8.5h1.25a3.733 3.733 0 0 0 2.664-1.11l.083-.083a.75.75 0 0 0-1.06-1.06l-.083.082A2.233 2.233 0 0 1 11 7H5.75a.75.75 0 0 1-.75-.75v-.878Zm7 9.378a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"/></svg></span>' +
          '<span><b>Pull request successfully merged and closed</b> <span class="sub">deepak-ai369 merged 1 commit into main</span></span>';
        var body = mergeBox.querySelector('.merge-body');
        if (body) body.innerHTML = '<p class="merge-note">Merged 11 Dec 2026. The work below is live, not a screenshot.</p>';
        if (!mergeBox.querySelector('.commit')) {
          var c = document.createElement('div');
          c.className = 'commit';
          c.innerHTML = '<span class="sha">a71f3c9</span><span><b style="color:#c9d1d9">Merge pull request #1</b> from hire-me</span><span style="margin-left:auto">11 Dec 2026</span>';
          mergeBox.appendChild(c);
        }
      }
      var teaser = document.getElementById('teaser');
      var worklist = document.getElementById('worklist');
      var workState = document.getElementById('work-state');
      if (teaser) teaser.hidden = true;
      if (worklist) worklist.hidden = false;
      if (workState) workState.textContent = 'merged';

      document.querySelectorAll('#mergebtn-hero, #plain-merge, #teaser-merge').forEach(function (b) {
        if (b.id === 'mergebtn-hero') b.textContent = 'Merged, see the work';
        else b.textContent = 'Merged';
      });

      if (scroll) {
        setTimeout(function () {
          var target = document.getElementById('plain') || document.getElementById('work');
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }, 120);
      }
    }, reduce ? 60 : 760);
  }

  ['mergebtn', 'mergebtn-hero', 'plain-merge', 'teaser-merge'].forEach(function (id) {
    var b = document.getElementById(id);
    if (!b) return;
    b.addEventListener('click', function () {
      doMerge(id !== 'teaser-merge');
    });
  });

  /* ---------------- live GitHub list ---------------- */
  function renderGithub(res) {
    var list = document.getElementById('gh-repos');
    if (!list) return;
    var countEl = document.getElementById('gh-count');
    var stampEl = document.getElementById('gh-stamp');
    var noteEl = document.getElementById('gh-note');
    var all = res.repos.slice();
    var stars = all.reduce(function (n, r) { return n + (r.stars || 0); }, 0);
    var shown = all.filter(function (r) { return PINNED.indexOf(r.name) === -1; });

    list.innerHTML = shown.map(function (r) {
      var lang = r.language || '';
      var dot = LANG[lang] || '#8b949e';
      return '<a class="repo-row" href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
        '<span class="repo-main"><span class="repo-name">' + esc(r.name) + '</span>' +
        '<span class="repo-desc">' + esc(descOf(r)) + '</span></span>' +
        '<span class="repo-meta">' +
          (lang ? '<span class="lang"><i style="background:' + dot + '"></i>' + esc(lang) + '</span>' : '') +
          '<span class="star" title="stars">&#9733; ' + (r.stars || 0) + '</span>' +
          '<span class="pushed">' + esc(ago(r.pushed)) + '</span>' +
        '</span></a>';
    }).join('');

    if (countEl) countEl.textContent = all.length + ' repositories';
    if (stampEl) stampEl.textContent = res.live ? (stars ? stars + ' stars, live from GitHub' : 'live from GitHub') : 'cached copy';
    if (noteEl && !res.live) {
      noteEl.textContent = 'GitHub did not answer just now, so this is the list as it stood on 11 Dec 2026. The links still go to the real repositories.';
    }
  }

  /* ---------------- tabs spy ---------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.tabs a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = sections.indexOf(e.target);
        if (i < 0) return;
        links.forEach(function (l, j) { l.classList.toggle('on', i === j); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ---------------- lazy-load the 3D scene ---------------- */
  function loadScene() {
    var g = document.createElement('script');
    g.src = 'vendor/gsap.min.js?v=1';
    g.onload = function () {
      var s = document.createElement('script');
      s.type = 'module';
      s.src = 'scene.js?v=16';
      s.onerror = function () { setMode('list'); };
      document.body.appendChild(s);
    };
    g.onerror = function () {
      var s = document.createElement('script');
      s.type = 'module';
      s.src = 'scene.js?v=16';
      s.onerror = function () { setMode('list'); };
      document.body.appendChild(s);
    };
    document.body.appendChild(g);
  }
  window.addEventListener('load', function () {
    if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 1200 });
    else setTimeout(loadScene, 60);
  }, { once: true });

  /* ---------------- public API ---------------- */
  window.CV = {
    loadRepos: loadRepos,
    openProject: openProject,
    listMode: function (on) { setMode(on ? 'list' : '3d'); }
  };
})();
