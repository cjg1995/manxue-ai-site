'use strict';
// 双击本地文件预览时也能返回目录。正式站始终使用根网址。
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href="./"],a[href^="./#"]').forEach(link => {
    link.setAttribute('href', link.getAttribute('href').replace('./', './index.html'));
  });
}
let toastTimer;
window.copyText = async function (text, message) {
  const toast = document.querySelector('#toast');
  try {
    await navigator.clipboard.writeText(text);
    toast.textContent = message;
  } catch {
    toast.textContent = '请手动复制 ' + text;
  }
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
};
const hours = document.querySelector('#hours');
if (hours) {
  const calculate = () => {
    const cost = hours.elements.extra.valueAsNumber;
    const rate = hours.elements.rate.valueAsNumber;
    const result = hours.querySelector('output');
    if (!Number.isFinite(cost) || !Number.isFinite(rate) || cost < 0 || rate <= 0) {
      result.textContent = '请填写月差价和大于零的小时价值';
      return;
    }
    const value = Math.ceil((cost / rate) * 100 - 1e-9) / 100;
    result.textContent = cost === 0 ? '没有增加月费' : '每月至少省 ' + value + ' 小时';
  };
  hours.addEventListener('submit', event => event.preventDefault());
  hours.addEventListener('input', calculate);
  calculate();
}
