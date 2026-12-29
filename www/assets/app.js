/* goftp 官网交互：全部为渐进增强，禁用 JS 页面仍可正常阅读 */
(() => {
  'use strict';

  /* 与三语静态页一致的少量运行时文案 */
  const locale = document.body?.dataset?.locale || 'zh-CN';
  const UI = {
    'zh-CN': { openNav: '打开导航菜单', closeNav: '关闭导航菜单', copy: '复制', copied: '已复制', copyFailed: '复制失败' },
    'zh-TW': { openNav: '開啟導覽選單', closeNav: '關閉導覽選單', copy: '複製', copied: '已複製', copyFailed: '複製失敗' },
    en: { openNav: 'Open navigation menu', closeNav: 'Close navigation menu', copy: 'Copy', copied: 'Copied', copyFailed: 'Copy failed' },
  }[locale] || { openNav: '打开导航菜单', closeNav: '关闭导航菜单', copy: '复制', copied: '已复制', copyFailed: '复制失败' };

  /* 顶栏滚动阴影 */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 移动端导航 */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? UI.closeNav : UI.openNav);
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  /* 滚动进入动画 */
  const reveals = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* 复制代码 */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('.copy-label');
    btn.addEventListener('click', async () => {
      const target = document.querySelector(btn.getAttribute('data-copy'));
      if (!target) return;
      const text = target.textContent || '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        /* 无安全上下文或权限被拒时回退 */
      }
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-999px';
        document.body.appendChild(ta);
        ta.select();
        try {
          ok = document.execCommand('copy');
        } catch (_) {
          ok = false;
        }
        ta.remove();
      }
      if (label) label.textContent = ok ? UI.copied : UI.copyFailed;
      btn.classList.toggle('copied', ok);
      clearTimeout(btn._timer);
      btn._timer = setTimeout(() => {
        if (label) label.textContent = UI.copy;
        btn.classList.remove('copied');
      }, 1600);
    });
  });

  /* 截图放大预览 */
  const shotBtn = document.getElementById('shot-open');
  const dialog = document.getElementById('shot-dialog');
  if (shotBtn && dialog && typeof dialog.showModal === 'function') {
    shotBtn.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  /* 年份 */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
