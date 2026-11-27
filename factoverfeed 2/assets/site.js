/* Fact Over Feed — shared header, footer and interactions.
   No cookies, no tracking, nothing is stored or sent anywhere. */
(function () {
  var page = document.body.getAttribute('data-page');

  function navLink(href, label, key, extra) {
    var current = page === key ? ' aria-current="page"' : '';
    return '<a href="' + href + '"' + current + (extra ? ' class="' + extra + '"' : '') + '>' + label + '</a>';
  }

  var header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML =
      '<div class="wrap">' +
      '<a class="logo" href="index.html">Fact<span>Over</span>Feed</a>' +
      '<nav class="nav" aria-label="Main">' +
      navLink('checklist.html', 'Checklist', 'checklist') +
      navLink('quiz.html', 'Quiz', 'quiz') +
      navLink('help.html', 'Get help', 'help', 'help') +
      '</nav></div>';
  }

  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="wrap">' +
      '<div class="disclaimer"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#F6CC45" stroke-width="2"/><path d="M10 9v5M10 6v.5" stroke="#F6CC45" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<p><strong>Not medical advice.</strong> Fact Over Feed teaches you how to evaluate health posts. For decisions about medication, talk to a pharmacist or doctor. In an emergency, call 911.</p></div>' +
      '<nav class="footer-nav" aria-label="Footer">' +
      '<a href="explainer.html">What is a GLP-1?</a><a href="how-we-check.html">How we check facts</a><a href="sources.html">Sources</a><a href="index.html">Home</a>' +
      '</nav>' +
      '<p>A student-led, non-profit campaign. We never accept funding from companies that make, sell or market GLP-1 products.</p>' +
      '</div>';
  }

  /* ---------- Checklist accordion ---------- */
  var flags = document.querySelectorAll('.flag-btn');
  if (flags.length) {
    var count = document.getElementById('open-count');
    var bar = document.getElementById('progress-bar');
    var seen = {};
    function update() {
      var n = Object.keys(seen).length;
      if (count) count.textContent = n;
      if (bar) { bar.style.width = (n / flags.length * 100) + '%'; bar.parentNode.setAttribute('aria-valuenow', n); }
    }
    flags.forEach(function (btn, i) {
      var body = document.getElementById(btn.getAttribute('aria-controls'));
      var toggle = btn.querySelector('.flag-toggle');
      function set(open) {
        btn.setAttribute('aria-expanded', open);
        body.hidden = !open;
        toggle.textContent = open ? '−' : '+';
        if (open) seen[i] = true;
        update();
      }
      btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
      set(i === 0);
    });
  }

  /* ---------- Spot the post quiz ---------- */
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var Q = [
      { handle: 'glowup.with.jen', initial: 'J', avatar: '#E3ECE4', text: 'Down two sizes in six weeks. Best decision I ever made. #ozempic #transformation', meta: '48.2K likes · 1,204 comments', answer: 'story', flag: 'One body, one result', why: 'This is a personal story. One result is shown as typical, with no mention of a prescription, side effects or medical supervision.' },
      { handle: 'shotclub.wellness', initial: 'S', avatar: '#FDF3D0', text: 'My weekly shots changed everything! Use code GLOW20 for 20% off, link in bio.', meta: 'Paid partnership · 9.1K likes', answer: 'promo', flag: 'Spot the sponsor', why: 'This is a promotion. The discount code and “link in bio” mean someone earns money if you buy.' },
      { handle: 'fastslim.shop', initial: 'F', avatar: '#FDF3D0', text: 'No prescription needed! Semaglutide shipped straight to your door in 2 days.', meta: 'Sponsored · Shop now', answer: 'promo', flag: '“No prescription needed”', why: 'This is a promotion, and a risky one. In Canada GLP-1s are prescription-only, so this seller may be selling an unauthorized product.' },
      { handle: 'campus.pharmacist', initial: 'P', avatar: '#E3ECE4', text: 'Semaglutide is approved in Canada for type 2 diabetes and obesity, by prescription. Common side effects include nausea. Source: Health Canada.', meta: '2.3K likes · cites a source', answer: 'evidence', flag: 'Look for the source', why: 'This is medical evidence. It names who the drug is for, mentions side effects, and points to an official source you can check.' }
    ];
    var LABELS = { story: 'Personal story', promo: 'Promotion', evidence: 'Medical evidence' };
    var state = { i: 0, answers: [] };
    var $ = function (id) { return document.getElementById(id); };
    var play = $('quiz-play'), done = $('quiz-done');

    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    function render() {
      if (state.i >= Q.length) return results();
      var q = Q[state.i];
      play.hidden = false; done.hidden = true;
      $('q-num').textContent = state.i + 1;
      $('q-progress').style.width = (state.i / Q.length * 100) + '%';
      $('q-avatar').textContent = q.initial; $('q-avatar').style.background = q.avatar;
      $('q-handle').textContent = q.handle; $('q-text').textContent = q.text; $('q-meta').textContent = q.meta;
      var opts = $('q-options'); opts.innerHTML = '<legend>This post is mostly a…</legend>';
      ['story', 'promo', 'evidence'].forEach(function (k) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'option'; b.dataset.k = k;
        b.innerHTML = '<span>' + LABELS[k] + '</span><span class="note"></span>';
        b.addEventListener('click', function () { pick(k); });
        opts.appendChild(b);
      });
      $('q-feedback').hidden = true; $('q-next').hidden = true;
    }

    function pick(k) {
      var q = Q[state.i], right = k === q.answer;
      state.answers.push(right);
      document.querySelectorAll('#q-options .option').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.k === q.answer) { b.classList.add('correct'); b.querySelector('.note').textContent = '✓ Correct answer'; }
        else if (b.dataset.k === k) { b.classList.add('wrong'); b.querySelector('.note').textContent = '✕ Your answer'; }
      });
      var fb = $('q-feedback');
      fb.className = 'feedback ' + (right ? 'right' : 'wrong');
      fb.innerHTML = '<strong>' + (right ? '✓ Nice catch' : '✕ Not quite') + '</strong><p>' + esc(q.why) + '</p><span class="tag">⚑ ' + esc(q.flag) + '</span>';
      fb.hidden = false;
      $('q-progress').style.width = ((state.i + 1) / Q.length * 100) + '%';
      var next = $('q-next');
      next.textContent = state.i === Q.length - 1 ? 'See my result' : 'Next post';
      next.hidden = false; next.focus();
    }

    function results() {
      play.hidden = true; done.hidden = false;
      var score = state.answers.filter(Boolean).length;
      $('r-score').textContent = score + '/' + Q.length;
      $('r-line').textContent = score === Q.length ? 'You spotted every one. Share the checklist with a friend.' : 'Every red flag you learn makes the next post easier to read.';
      $('r-review').innerHTML = Q.map(function (q, n) {
        var ok = state.answers[n];
        return '<div class="review-row"><span style="width:24px;font-weight:800;color:' + (ok ? '#1F6B3A' : '#9A3412') + '">' + (ok ? '✓' : '✕') + '</span><span>' + esc(q.flag) + '</span><span class="status">' + (ok ? 'Caught' : 'Missed') + '</span></div>';
      }).join('');
      $('r-score').focus();
    }

    $('q-next').addEventListener('click', function () { state.i++; render(); window.scrollTo(0, quiz.offsetTop - 16); });
    $('q-restart').addEventListener('click', function () { state = { i: 0, answers: [] }; render(); });
    render();
  }

  /* ---------- Workshop sign-up (demo only: nothing is sent) ---------- */
  var form = document.getElementById('signup');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.hidden = true;
      var ok = document.getElementById('signup-done');
      ok.hidden = false; ok.focus();
    });
  }
})();
