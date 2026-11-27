'use strict';

(function () {
  var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  /* Auto-fetch recent writings from blog.palve.moe/posts.json */
  var listEl = document.getElementById('posts-list');
  if (listEl) {
    var feedUrl = listEl.getAttribute('data-feed-url');
    var blogUrl = listEl.getAttribute('data-blog-url') || 'https://blog.palve.moe/';

    function renderPosts(posts) {
      listEl.innerHTML = '';
      listEl.setAttribute('aria-busy', 'false');
      if (!Array.isArray(posts) || !posts.length) {
        renderFallback();
        return;
      }
      posts.slice(0, 5).forEach(function (item, idx) {
        var li = document.createElement('li');
        li.className = 'post-entry-fade';
        li.style.animationDelay = (idx * 55) + 'ms';

        var a = document.createElement('a');
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        var dateSpan = document.createElement('span');
        dateSpan.className = 'post-date';
        dateSpan.textContent = item.date || '';

        var infoSpan = document.createElement('span');
        infoSpan.className = 'post-info';

        var titleSpan = document.createElement('span');
        titleSpan.className = 'post-title';
        titleSpan.textContent = item.title || '';

        var descSpan = document.createElement('span');
        descSpan.className = 'post-desc';
        descSpan.textContent = item.excerpt || '';

        infoSpan.appendChild(titleSpan);
        if (item.excerpt) infoSpan.appendChild(descSpan);
        a.appendChild(dateSpan);
        a.appendChild(infoSpan);
        li.appendChild(a);
        listEl.appendChild(li);
      });
    }

    function renderFallback() {
      listEl.innerHTML = '';
      listEl.setAttribute('aria-busy', 'false');
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = blogUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = isEn ? 'Visit blog.palve.moe to view recent posts →' : '前往 blog.palve.moe 查看全部文章 →';
      li.appendChild(a);
      listEl.appendChild(li);
    }

    if (feedUrl && window.fetch) {
      fetch(feedUrl, { mode: 'cors', credentials: 'omit' })
        .then(function (resp) {
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          return resp.json();
        })
        .then(renderPosts)
        .catch(renderFallback);
    } else {
      renderFallback();
    }
  }

  /* Inline PoW Email Reveal */
  var btn = document.getElementById('contact-reveal');
  var statusEl = document.getElementById('pow-inline-status');
  var resultEl = document.getElementById('pow-inline-result');
  var cfg = window.PALVE_EMAIL_POW;

  if (btn && cfg && window.PalveEmailPoW) {
    var text = isEn ? {
      working: 'Verifying…',
      progress: function (h, ms) { return 'Verifying… ' + h.toLocaleString() + ' (' + (ms / 1000).toFixed(1) + 's)'; },
      verified: function (n, ms) { return 'Verified (' + (ms / 1000).toFixed(2) + 's)'; },
      copy: 'Copy',
      copied: 'Copied'
    } : {
      working: '验证中…',
      progress: function (h, ms) { return '验证中… ' + h.toLocaleString() + '（' + (ms / 1000).toFixed(1) + 's）'; },
      verified: function (n, ms) { return '验证通过（' + (ms / 1000).toFixed(2) + 's）'; },
      copy: '复制',
      copied: '已复制'
    };

    var solvedEmail = null;

    btn.addEventListener('click', function () {
      if (solvedEmail) return;
      btn.disabled = true;
      btn.classList.add('is-busy');
      statusEl.textContent = text.working;

      window.PalveEmailPoW.solve(
        cfg,
        function (p) { statusEl.textContent = text.progress(p.hashes, p.ms); },
        function (res) {
          solvedEmail = res.email;
          btn.hidden = true;
          statusEl.textContent = text.verified(res.nonce, res.ms);

          resultEl.innerHTML = '';
          var link = document.createElement('a');
          link.href = 'mailto:' + res.email;
          link.textContent = res.email;

          var copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'pow-copy-btn';
          copyBtn.textContent = text.copy;
          copyBtn.addEventListener('click', function () {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(res.email).then(function () {
                copyBtn.textContent = text.copied;
              });
            }
          });

          resultEl.appendChild(link);
          resultEl.appendChild(copyBtn);
          resultEl.hidden = false;
        }
      );
    });
  }

  /* Back-to-top circular progress */
  var topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    var circle = topBtn.querySelector('circle');
    var circumference = 2 * Math.PI * 19;

    function updateProgress() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollTop > 180) {
        topBtn.classList.add('is-visible');
      } else {
        topBtn.classList.remove('is-visible');
      }
      if (circle && docHeight > 0) {
        var progress = Math.min(1, Math.max(0, scrollTop / docHeight));
        circle.style.strokeDashoffset = String(circumference * (1 - progress));
      }
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    topBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
