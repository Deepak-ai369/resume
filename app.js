// Merge interaction + small helpers
(function () {
  var merged = false;
  var stateEl = document.getElementById('state');
  var mergeBox = document.getElementById('mergebox');
  var mergeBtn = document.getElementById('mergebtn');
  var plainMerge = document.getElementById('plain-merge');
  var teaserMerge = document.getElementById('teaser-merge');
  var teaser = document.getElementById('teaser');
  var worklist = document.getElementById('worklist');
  var workState = document.getElementById('work-state');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function doMerge(scroll) {
    if (merged) {
      if (scroll) document.getElementById('work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    merged = true;
    var btn = mergeBtn;
    btn.disabled = true;
    btn.textContent = 'Merging\u2026';

    setTimeout(function () {
      stateEl.textContent = 'Merged';
      stateEl.className = 'badge merged';
      mergeBox.classList.add('done');
      mergeBox.querySelector('.merge-row').innerHTML =
        '<span class="ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm0 2.122a2.25 2.25 0 1 0-1.5 0v.878A2.25 2.25 0 0 0 5.75 8.5h2.5v1.128a2.251 2.251 0 1 0 1.5 0V8.5h1.25a3.733 3.733 0 0 0 2.664-1.11l.083-.083a.75.75 0 0 0-1.06-1.06l-.083.082A2.233 2.233 0 0 1 11 7H5.75a.75.75 0 0 1-.75-.75v-.878Zm7 9.378a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"/></svg></span>' +
        '<span><b>Pull request successfully merged and closed</b> <span class="sub">deepak-ai369 merged 1 commit into main</span></span>';
      var body = mergeBox.querySelector('.merge-body');
      body.innerHTML = '<p class="merge-note">Merged 11 Dec 2026. The work below is live, not a screenshot.</p>';

      if (!document.querySelector('.commit')) {
        var c = document.createElement('div');
        c.className = 'commit';
        c.innerHTML = '<span class="sha">a71f3c9</span><span><b style="color:#c9d1d9">Merge pull request #1</b> from hire-me</span><span style="margin-left:auto">11 Dec 2026</span>';
        mergeBox.appendChild(c);
      }

      teaser.hidden = true;
      worklist.hidden = false;
      workState.textContent = 'merged';

      if (scroll) {
        setTimeout(function () {
          document.getElementById('work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }, 120);
      }
    }, reduce ? 60 : 760);
  }

  if (mergeBtn) mergeBtn.addEventListener('click', function () { doMerge(true); });
  if (plainMerge) plainMerge.addEventListener('click', function () { doMerge(true); });
  if (teaserMerge) teaserMerge.addEventListener('click', function () { doMerge(false); });

  // copy buttons
  document.querySelectorAll('.copy').forEach(function (b) {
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

  // tabs: highlight the section in view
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
})();

// live GitHub section
(function () {
  var list = document.getElementById('gh-repos');
  if (!list) return;
  var countEl = document.getElementById('gh-count');
  var stampEl = document.getElementById('gh-stamp');
  var noteEl = document.getElementById('gh-note');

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

  var DESC = {
    'relay-mini-helpdesk': 'Support ticket system: JWT login, two roles, 14 REST endpoints, PostgreSQL.',
    'breathe-esg-prototype': 'ESG data ingestion and analyst review: React front end, Django REST back end.'
  };
  var LANG = { Java: '#b07219', TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c', Go: '#00ADD8', 'C#': '#178600', Shell: '#89e051' };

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

  var PINNED = ['studyflow', 'relay-mini-helpdesk', 'breathe-esg-prototype'];

  function render(all, live) {
    all.sort(function (a, b) { return (b.pushed || '').localeCompare(a.pushed || ''); });
    var total = all.length;
    var stars = all.reduce(function (n, r) { return n + (r.stars || 0); }, 0);
    var repos = all.filter(function (r) { return PINNED.indexOf(r.name) === -1; });
    list.innerHTML = repos.map(function (r) {
      var desc = r.description || DESC[r.name] || '';
      var lang = r.language || '';
      var dot = LANG[lang] || '#8b949e';
      return '<a class="repo-row" href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
        '<span class="repo-main"><span class="repo-name">' + esc(r.name) + '</span>' +
        (desc ? '<span class="repo-desc">' + esc(desc) + '</span>' : '') + '</span>' +
        '<span class="repo-meta">' +
          (lang ? '<span class="lang"><i style="background:' + dot + '"></i>' + esc(lang) + '</span>' : '') +
          '<span class="star" title="stars">&#9733; ' + (r.stars || 0) + '</span>' +
          '<span class="pushed">' + esc(ago(r.pushed)) + '</span>' +
        '</span></a>';
    }).join('');

    countEl.textContent = total + ' repositories';
    stampEl.textContent = live ? (stars ? stars + ' stars, live from GitHub' : 'live from GitHub') : 'cached copy';
    if (noteEl && !live) {
      noteEl.textContent = 'GitHub did not answer just now, so this is the list as it stood on 11 Dec 2026. The links still go to the real repositories.';
    }
  }

  function load() {
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; render(FALLBACK.slice(), false); } }, 7000);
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
        if (!repos.length) { render(FALLBACK.slice(), false); return; }
        render(repos, true);
      })
      .catch(function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        render(FALLBACK.slice(), false);
      });
  }

  load();
})();
