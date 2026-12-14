'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const langBtn = $('#language');
  const filterBox = $('.filters');
  const buttons = $$('[data-filter]');
  const papers = $$('.paper');
  const pieces = $$('[data-zh]').map(el => [el, el.textContent]);
  const dialog = $('#citation');
  const figureButtons = $$('.paper .teaser');
  let chinese = false;
  const lang = (en, zh) => chinese ? zh : en;

  const themeButton = $('#theme-toggle button');
  const qs = new URLSearchParams(location.search);
  let dark = false;
  function setTheme(value) {
    dark = value;
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    themeButton.setAttribute('aria-label',dark?lang('Light mode','浅色模式'):lang('Dark mode','深色模式'));
    themeButton.title = themeButton.getAttribute('aria-label');
    if (location.protocol !== 'file:') return;
    for (const link of $$('[data-page]')) {
      const url = new URL(link.href);
      url.searchParams.set('lang',chinese ? 'zh' : 'en');
      url.searchParams.set('theme',dark ? 'dark' : 'light');
      link.href = url.href;
    }
  }
  themeButton.onclick=() => {
    setTheme(!dark);
    try { localStorage.setItem('lq-academic-theme',root.dataset.theme); } catch {}
  };
  buttons.forEach(b => b.dataset.count = String(papers.filter(el=>b.dataset.filter==='all'||b.dataset.filter===el.dataset.type).length));
  function update(filter) {
    let count = 0;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
    for (const el of papers) {
      el.hidden = !(filter === 'all' || filter === el.dataset.type);
      if (!el.hidden) count++;
    }
    if ($('#results')) $('#results').textContent = lang(count+' publications shown','显示 '+count+' 篇论文');
  }
  buttons.forEach(b => b.addEventListener('click', () => update(b.dataset.filter)));
  function translate(zh) {
    chinese = zh;
    root.lang = lang('en', 'zh-Hans');
    
    pieces.forEach(([el, en]) => el.textContent = lang(en, el.dataset.zh));
    langBtn.textContent = lang('中文','English');
    langBtn.lang = lang('zh-Hans','en');
    dialog?.querySelector('.close').setAttribute('aria-label', lang('Close','关闭'));
    figureButtons.forEach(button => {
      const description=lang(button.dataset.en,button.dataset.zhAlt);
      button.querySelector('img').alt=description;
      const label=lang('Enlarge figure — ','放大图片 · ')+description;
      button.setAttribute('aria-label',label);
      button.title=label;
      const panel=document.getElementById(button.getAttribute('aria-controls'));
      panel.querySelector('[data-image]').alt=description;
      panel.querySelector('.figure-close').setAttribute('aria-label',lang('Close figure','关闭图片'));
    });
    $('#site-nav').setAttribute('aria-label',lang('Main navigation','主导航'));
    $('.social-icons').setAttribute('aria-label',lang('Contact and profiles','联系方式与学术主页'));
    filterBox?.setAttribute('aria-label', lang('Filter publications','筛选论文'));
    if (dialog) $('#download-bib').textContent = lang('Download .bib','下载 .bib');
    setTheme(dark);
    if(buttons.length) update($('[data-filter][aria-pressed="true"]').dataset.filter);
  }
  langBtn.addEventListener('click', () => {
    translate(!chinese);
    try { localStorage.setItem('lq-academic-language', root.lang); } catch {}
  });
  figureButtons.forEach(button => {
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click',()=>{
      panel.querySelector('[data-image]').src=button.querySelector('img').src;
      panel.showModal();
      panel.scrollTop=0;
    });
    panel.querySelector('.figure-close').addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{
      if(e.target!==panel)return;
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)panel.close();
    });
  });
  if (dialog) {
    const data = dialog.querySelector('pre');
    const notice = $('#notice');
    $$('.cite').forEach(button => button.addEventListener('click', () => {
      const bib = button.closest('.paper').querySelector('template').content.textContent;
      data.textContent = bib;
      notice.textContent = '';
      $('#download-bib').href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(bib);
      $('#download-bib').download = button.dataset.key+'.bib';
      dialog.showModal();
    }));
    $('.close').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',e => {
      const box = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)) dialog.close();
    });
    $('#copy-cite').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(data.textContent);
        notice.textContent = lang('Copied','已复制');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(data);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notice.textContent = lang('Ready to copy','已选中，请手动复制');
      }
    });
  }
  let zh = false;
  try { zh = localStorage.getItem('lq-academic-language') === 'zh-Hans'; } catch {}
  try { dark = localStorage.getItem('lq-academic-theme')==='dark'; } catch {}
  if(qs.has('lang')) zh=qs.get('lang')==='zh';
  if(qs.has('theme')) dark=qs.get('theme')==='dark';
  translate(zh);
  root.classList.remove('no-js');
  root.classList.add('ready');
})();
