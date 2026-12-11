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

  // section reveal
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  document.querySelectorAll('section.block, .contact').forEach(function (el) {
    if (reduce || !io) { el.classList.add('in'); return; }
    el.classList.add('reveal');
    io.observe(el);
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
