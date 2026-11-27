'use strict';

(function () {
  /* Inline PoW Email Reveal */
  var btn = document.getElementById('contact-reveal');
  var statusEl = document.getElementById('pow-inline-status');
  var resultEl = document.getElementById('pow-inline-result');
  var cfg = window.PALVE_EMAIL_POW;

  if (btn && cfg && window.PalveEmailPoW) {
    var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
    var text = isEn ? {
      working: 'Running browser SHA-256 Proof-of-Work…',
      progress: function (h, ms) { return 'Solving PoW: ' + h.toLocaleString() + ' hashes (' + (ms / 1000).toFixed(1) + 's)'; },
      verified: function (n, ms) { return 'Verified in ' + (ms / 1000).toFixed(2) + 's (nonce ' + n + ').'; },
      copy: 'Copy',
      copied: 'Copied'
    } : {
      working: '正在执行浏览器 SHA-256 工作量证明…',
      progress: function (h, ms) { return '计算中：已完成 ' + h.toLocaleString() + ' 次哈希（' + (ms / 1000).toFixed(1) + 's）'; },
      verified: function (n, ms) { return '验证通过，耗时 ' + (ms / 1000).toFixed(2) + 's（nonce ' + n + '）。'; },
      copy: '复制',
      copied: '已复制'
    };

    var solvedEmail = null;

    btn.addEventListener('click', function () {
      if (solvedEmail) return;
      btn.disabled = true;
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
