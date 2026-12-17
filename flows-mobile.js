// Keep the narrow layout in sync with the text and emphasis of the original diagrams.
(() => {
  const element = (type, className, content) => {
    const el = document.createElement(type);
    el.className = className;
    if (content) el.textContent = content;
    return el;
  };

  function node(title, lines, accent) {
    const item = element('div', 'nflow-node' + (accent ? ' nflow-accent' : ''));
    const copy = element('div', 'nflow-copy');
    lines.forEach(line => copy.append(element('span', '', line)));
    item.append(element('strong', '', title), copy);
    return item;
  }

  function connector(kind = 'next') {
    const path = element('div', 'nflow-path nflow-' + kind);
    path.setAttribute('aria-hidden', 'true');
    path.append(element('i', 'nflow-tip'));
    if (kind === 'split') path.append(element('i', 'nflow-tip'));
    return path;
  }

  function group(className, ...items) {
    const el = element('div', className);
    el.append(...items);
    return el;
  }

  function sequence(...items) {
    return items.flatMap((item, i) => i ? [connector(), item] : [item]);
  }

  function insert(svg, flow, target) {
    flow.setAttribute('role', 'group');
    flow.setAttribute('aria-label', svg.querySelector('title').textContent);
    target.after(flow);
    target.parentElement.classList.add('has-nflow');
  }

  function operations(svg) {
    const items = Array.from(svg.querySelectorAll('.ops-map-node'), part => {
      const [title, ...lines] = Array.from(part.querySelectorAll('text'), t => t.textContent);
      return node(title, lines, part.classList.contains('ops-map-own'));
    });
    if (items.length !== 12) return;
    const flow = group('nflow nflow-operations',
      ...sequence(...items.slice(0, 6)),
      connector('split'),
      group('nflow-pair', items[6], items[7]),
      connector('merge'),
      ...sequence(...items.slice(8))
    );
    insert(svg, flow, svg);
  }

  function init() {
    document.querySelectorAll('#operations .ops-compact:not(.has-nflow) .ops-map').forEach(operations);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
