(function () {
  'use strict';

  /**
   * 漫雪AI笔记（manxueai.top）轻量分渠道归因与转化埋点脚本
   *
   * 启用方式：填入任一统计平台站点 ID 即可自动上报 PV/UV 与全部点击事件（留空时静默零请求、零报错）
   * - BAIDU_HM_ID：百度统计 hm.js? 后面的 32 位站点 ID（推荐，国内直连 100% 稳定）
   * - LA_ID / LA_CK：51.la 统计 ID 与 CK（备选）
   * - GA_ID：Google Analytics 4 衡量 ID，如 G-XXXXXXXXXX（可选，仅海外/代理访客可达）
   */
  var CONFIG = {
    BAIDU_HM_ID: '',
    LA_ID: '',
    LA_CK: '',
    GA_ID: ''
  };

  var STORAGE_KEY = 'manxue_traffic_source';

  function detectSource() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var explicit = (params.get('s') || params.get('src') || params.get('utm_source') || '').trim().toLowerCase();
      if (explicit) {
        sessionStorage.setItem(STORAGE_KEY, explicit);
        return explicit;
      }
      var saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) return saved;

      var ref = (document.referrer || '').toLowerCase();
      var inferred = 'direct';
      if (ref.indexOf('bilibili.com') !== -1 || ref.indexOf('b23.tv') !== -1) inferred = 'bili';
      else if (ref.indexOf('zhihu.com') !== -1) inferred = 'zhihu';
      else if (ref.indexOf('t.co') !== -1 || ref.indexOf('x.com') !== -1 || ref.indexOf('twitter.com') !== -1) inferred = 'x';
      else if (ref.indexOf('baidu.com') !== -1) inferred = 'baidu_seo';
      else if (ref.indexOf('google.') !== -1) inferred = 'google_seo';
      else if (ref.indexOf('bing.com') !== -1) inferred = 'bing_seo';
      else if (ref.indexOf('sogou.com') !== -1 || ref.indexOf('so.com') !== -1) inferred = 'cn_seo';
      else if (ref.indexOf('tieba.baidu.com') !== -1) inferred = 'tieba';
      else if (ref && ref.indexOf(window.location.hostname.toLowerCase()) === -1) inferred = 'referral';

      sessionStorage.setItem(STORAGE_KEY, inferred);
      return inferred;
    } catch (e) {
      return 'direct';
    }
  }

  var SOURCE = detectSource();
  var PAGE = (window.location.pathname || '/').replace(/\/index\.html$/, '/') || '/';

  // 1. 百度统计适配（国内首选）
  if (CONFIG.BAIDU_HM_ID) {
    window._hmt = window._hmt || [];
    var hm = document.createElement('script');
    hm.async = true;
    hm.src = 'https://hm.baidu.com/hm.js?' + encodeURIComponent(CONFIG.BAIDU_HM_ID);
    document.head.appendChild(hm);
  }

  // 2. 51.la 适配（备选）
  if (CONFIG.LA_ID && CONFIG.LA_CK) {
    var la = document.createElement('script');
    la.charset = 'UTF-8';
    la.id = 'LA_COLLECT';
    la.src = 'https://sdk.51.la/js-sdk-pro.min.js';
    la.onload = function () {
      if (window.LA && typeof window.LA.init === 'function') {
        window.LA.init({ id: CONFIG.LA_ID, ck: CONFIG.LA_CK, autoTrack: true });
      }
    };
    document.head.appendChild(la);
  }

  // 3. GA4 适配（可选）
  if (CONFIG.GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.GA_ID, { traffic_source: SOURCE });
    var gs = document.createElement('script');
    gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA_ID);
    document.head.appendChild(gs);
  }

  function track(category, action, label) {
    var fullLabel = 'src=' + SOURCE + '|page=' + PAGE + (label ? '|' + label : '');
    try {
      if (CONFIG.BAIDU_HM_ID && window._hmt) {
        window._hmt.push(['_trackEvent', category, action, fullLabel]);
      }
      if (CONFIG.LA_ID && window.LA && typeof window.LA.track === 'function') {
        window.LA.track(category + '_' + action, { source: SOURCE, page: PAGE, label: label || '' });
      }
      if (CONFIG.GA_ID && typeof window.gtag === 'function') {
        window.gtag('event', action, { event_category: category, event_label: fullLabel, source: SOURCE, page: PAGE });
      }
    } catch (e) {
      // 忽略统计脚本异常，绝不影响页面正常交互
    }
  }

  function detectPlacement(el) {
    if (!el || !el.closest) return 'body';
    if (el.closest('header')) return 'nav';
    if (el.closest('.intro-card')) return 'hero';
    if (el.closest('footer')) return 'footer';
    if (el.closest('.postscript')) return 'postscript';
    if (el.closest('#calculator')) return 'catalog';
    if (el.closest('#guide')) return 'guide';
    if (el.closest('#faq')) return 'faq';
    return 'article';
  }

  // 全局事件代理：自动捕获进店点击、教程点击、复制 QQ / QQ 群、工具互动
  document.addEventListener('click', function (ev) {
    var target = ev.target;
    if (!target || !target.closest) return;

    var link = target.closest('a[href]');
    if (link) {
      var href = link.getAttribute('href') || '';
      var pos = detectPlacement(link);
      if (href.indexOf('wzyp.cn/shop/manxueai') !== -1) {
        track('conversion', 'shop_click', 'pos=' + pos);
        return;
      }
      if (href.indexOf('wzyp.cn/item/b8x8s5') !== -1) {
        track('conversion', 'tutorial_click', 'pos=' + pos);
        return;
      }
      if (href.indexOf('space.bilibili.com') !== -1) {
        track('outbound', 'bilibili_click', 'pos=' + pos);
        return;
      }
      if (href.indexOf('2fa.fun') !== -1) {
        track('outbound', '2fa_tool_click', 'pos=' + pos);
        return;
      }
    }

    var copyBtn = target.closest('button.copy-inline');
    if (copyBtn) {
      var txt = (copyBtn.textContent || '').trim();
      var cpos = detectPlacement(copyBtn);
      if (txt.indexOf('528813706') !== -1) {
        track('conversion', 'copy_qq', 'pos=' + cpos);
      } else if (txt.indexOf('1131014972') !== -1) {
        track('conversion', 'copy_qq_group', 'pos=' + cpos);
      }
      return;
    }

    var chip = target.closest('#presetChips .chip');
    if (chip) {
      track('engagement', 'calc_chip', 'price=' + (chip.getAttribute('data-price') || ''));
      return;
    }

    var opt = target.closest('.opt-list .opt-btn');
    if (opt) {
      var grp = opt.closest('.opt-list');
      var q = grp ? (grp.getAttribute('data-q') || '') : '';
      track('engagement', 'selector_pick', q + '=' + (opt.getAttribute('data-val') || ''));
    }
  }, true);

  // 记录带明确来源参数的首次进站事件（便于百度统计直接看分渠道入口汇总）
  if (SOURCE !== 'direct') {
    track('acquisition', 'source_landing', 'src=' + SOURCE);
  }

  window.__manxueAnalytics = {
    source: SOURCE,
    page: PAGE,
    track: track
  };
})();
