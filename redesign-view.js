// One static comparison, with a separate two-image preview for each page.
(() => {
  const { screens, editionPairs } = window.QIDIAN_ASSETS;
  const changes = {
    书架: ['书架与浏览记录置顶', '排序、筛选紧挨书单'],
    书详情: ['上滑时仍能看到书名', '底部突出「立即阅读」'],
    书友圈: ['打卡和搜索移到右上角', '发帖靠右，少遮挡正文'],
    评论详情: ['关注入口固定在顶部', '评论框居中，随时回复']
  };

  function phone(page, version) {
    const image = screens.find(s => s.id === page[version]);
    const [year, kind] = version === 'old' ? ['2021', '版本'] : ['2026', '方案'];
    const caption = `${page.name} · ${year} ${kind}`;
    return `<button type="button" data-image="${image.src}" data-caption="${caption}" aria-haspopup="dialog" aria-label="放大查看${caption}">
      <span>${year}<span> ${kind}</span></span>
      <img loading="lazy" decoding="async" width="${image.width}" height="${image.height}" src="${image.src}" alt="${caption}">
    </button>`;
  }

  const comparison = document.createElement('section');
  comparison.id = 'edition-compare';
  comparison.className = 'edition-compare';
  comparison.setAttribute('aria-labelledby', 'edition-compare-title');
  comparison.innerHTML = `
    <header class="edition-overview">
      <h3 id="edition-compare-title">新旧界面对比</h3>
      <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M18 3C19.6569 3 21 4.34315 21 6V18C21 19.6569 19.6569 21 18 21H6C4.34315 21 3 19.6569 3 18V6C3 4.34315 4.34315 3 6 3H18ZM6 5C5.44772 5 5 5.44772 5 6V18C5 18.5523 5.44772 19 6 19H18C18.5523 19 19 18.5523 19 18V6C19 5.44772 18.5523 5 18 5H6ZM8 11.5C8.55228 11.5 9 11.9477 9 12.5V15H11.5C12.0523 15 12.5 15.4477 12.5 16C12.5 16.5523 12.0523 17 11.5 17H9C7.89543 17 7 16.1046 7 15V12.5C7 11.9477 7.44772 11.5 8 11.5ZM15 7C16.1046 7 17 7.89543 17 9V11.5C17 12.0523 16.5523 12.5 16 12.5C15.4477 12.5 15 12.0523 15 11.5V9H12.5C11.9477 9 11.5 8.55228 11.5 8C11.5 7.44772 11.9477 7 12.5 7H15Z" fill="currentColor"/>
</svg>点击界面放大</span>
    </header>
    <div class="edition-grid">
      ${editionPairs.map(page => `<article class="edition-pair" aria-label="${page.name}新旧界面对比">
        <div class="edition-originals">${phone(page, 'old')}${phone(page, 'new')}</div>
        <h4>${page.name}</h4>
        <p>${changes[page.name].join('<br>')}</p>
      </article>`).join('')}
    </div>`;
  document.getElementById('redesign').append(comparison);
})();
