// Runs after the chapter scripts, including the controls built at startup.
// Only decorate display numbers. Leave prose, units, code and SVGs alone.
(() => {
  const available = new Set(["m01","m02","m03","m04","m05","m06","m07","m08","m1","m2","m3","m4","m5","m6","m7","m10","m24","m30","m64","m70","m90","m150","m2017","m2021","m2026","r2","r6","r7","r20","r2017","r2026","r900","r800","r700","r600","r500","r400","r300","r200","r100","r50"]);
  function apply(selector, weight) {
    document.querySelectorAll(selector).forEach(el => {
      for (const node of [...el.childNodes]) {
        if (node.nodeType !== Node.TEXT_NODE || !/\d/.test(node.data)) continue;
        const parts = node.data.split(/(\d+)/).map(value => {
          if (!available.has(weight + value)) return value;
          const run = document.createElement('bdi');
          run.dataset.yw = weight + value;
          run.textContent = value;
          return run;
        });
        node.replaceWith(...parts);
      }
    });
  }
  apply([
    '.result-metric', '.action-percent', '.guide-phase h4 > span', '.route-stop h4 > span',
    '.catalog-switch button > span', '.ar-tabs button > span', '.ar-value', '.ar-guides span',
    '.download-limit > strong', '.labs-compression strong', '.ai-node', '.ai-meter-label b'
  ].join(','), 'm');
  apply('.poster-count b, .footer-bottom p > span, .map-result span', 'r');

  // Picking another cover or theme replaces the palette's direct children.
  const palette = document.querySelector('#palette');
  if (palette) {
    const swatches = () => apply('#palette .swatch-button small', 'r');
    swatches();
    new MutationObserver(swatches).observe(palette, {childList:true});
  }
})();
