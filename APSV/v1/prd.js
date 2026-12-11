const sourceFile = '先马APSV资源工作台_交互优化PRD.md';
const button = document.getElementById('export-md');
const status = document.getElementById('export-status');
const body = document.getElementById('prd-body');

button.addEventListener('click', async () => {
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = '';
  let url;
  try {
    const response = await fetch(sourceFile);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = sourceFile;
    document.body.append(link);
    link.click();
    link.remove();
    status.textContent = 'Markdown 已下载';
  } catch {
    status.textContent = '下载失败，请稍后重试';
  } finally {
    if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    button.disabled = false;
  }
});

(async () => {
  try {
    const response = await fetch(sourceFile);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    body.innerHTML = marked.parse(await response.text());
    body.querySelector('h1')?.remove();
    body.querySelectorAll('table').forEach(table => {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      table.replaceWith(wrap);
      wrap.append(table);
    });
    body.querySelectorAll('a').forEach(link => {
      if (decodeURI(link.getAttribute('href') || '') === './先马 APSV资源工作台-交互优化.html') {
        link.href = 'index.html#prototype';
        link.target = '_top';
      }
    });
    const headings = [...body.querySelectorAll('h1,h2,h3')];
    headings.forEach((heading, index) => { heading.id = 'section-' + index; });
    for (const id of ['toc', 'mobile-toc-list']) {
      const list = document.getElementById(id);
      headings.forEach(heading => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        item.className = 'level-' + heading.tagName.slice(1);
        link.href = '#' + heading.id;
        link.textContent = heading.textContent;
        link.dataset.target = heading.id;
        item.append(link);
        list.append(item);
      });
    }
    let currentId = '';
    function updateToc() {
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 60) current = heading;
        else break;
      }
      if (!current || current.id === currentId) return;
      currentId = current.id;
      document.querySelectorAll('.toc-list a').forEach(link => {
        link.classList.toggle('active', link.dataset.target === currentId);
      });
    }
    window.addEventListener('scroll', updateToc, {passive: true});
    new ResizeObserver(updateToc).observe(body);
    updateToc();
    mermaid.initialize({startOnLoad: false, securityLevel: 'strict', theme: 'base',
      themeVariables: {primaryColor: '#FFF1F2', primaryTextColor: '#1D232B',
        primaryBorderColor: '#D9353F', lineColor: '#737D8B', fontFamily: 'Microsoft YaHei, sans-serif'},
      flowchart: {useMaxWidth: false, htmlLabels: false}});
    for (const [index, code] of [...body.querySelectorAll('code.language-mermaid')].entries()) {
      try {
        const result = await mermaid.render('apsv-flow-' + index, code.textContent);
        const panel = document.createElement('div');
        panel.className = 'flowchart-panel';
        panel.innerHTML = result.svg;
        code.parentElement.replaceWith(panel);
      } catch (error) {
        console.error('PRD diagram rendering failed:', error);
        const note = document.createElement('p');
        note.textContent = '流程图渲染失败，保留流程源码供查阅。';
        note.setAttribute('role', 'status');
        code.parentElement.before(note);
      }
    }
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch {
    body.textContent = 'PRD 加载失败，请刷新重试。';
  }
})();
