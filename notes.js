(() => {
  'use strict';
  const field = document.querySelector('#find-note');
  const count = document.querySelector('#note-count');
  const reset = document.querySelector('#reset-notes');
  const standard = str => str.normalize('NFKC').toLowerCase().replace(/[，。、？?]/g, '').trim();
  const entries = Array.from(document.querySelectorAll('.note-card'), node => ({
    node,
    text: standard(node.textContent + ' ' + node.dataset.find).replace(/\s/g, '')
  }));
  // 常见的整句提问也能找到短标题，搜索内容只在浏览器内处理。
  function queryWords(value) {
    const clean = standard(value);
    return clean
      .replace(/没收到/g, '收不到').replace(/转圈圈/g, '转圈')
      .replace(/重设/g, '重置').replace(/登不上/g, '登录不上')
      .replace(/怎么解决|怎么办|怎么查|多少时间|什么时间|多久|如何|怎么|什么|还是|仍然|在哪[里儿]?|以及|和|的|吗|了|后/g, ' ')
      .replace(/(用完|重置|额度|共享|查询|扣款|登录|验证码|验证|收不到|手机号|手机|免费版|区别|升到|升级|失败|不跳转|恢复)/g, ' $1 ')
      .replace(/([a-z0-9]+)/g, ' $1 ')
      .split(/\s+/).filter(Boolean);
  }
  function update() {
    const words = queryWords(field.value);
    let visible = 0;
    for (const entry of entries) {
      entry.node.hidden = !words.every(w => entry.text.includes(w));
      if (!entry.node.hidden) visible++;
    }
    document.querySelectorAll('.topic').forEach(group => {
      group.hidden = !group.querySelector('.note-card:not([hidden])');
    });
    reset.hidden = !words.length;
    count.textContent = words.length ? '找到 ' + visible + ' 篇' : '共 ' + entries.length + ' 篇';
    document.querySelector('.empty-results').hidden = visible > 0;
  }
  field.closest('label').hidden = false;
  field.addEventListener('input', update);
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      const matches = document.querySelectorAll('.note-card:not([hidden])');
      if (matches.length === 1) matches[0].click();
      else document.querySelector('#articles').scrollIntoView();
    }
  });
  reset.addEventListener('click', () => {
    field.value = '';
    update();
    field.focus();
  });
  window.addEventListener('pageshow', update);
  update();
})();
