// 入り口とカテゴリーのページ共通。news.json を読んで表示する。
const CATS = { it: 'ITとAI', general: '一般ニュース', sns: 'SNSで話題', a11y: '視覚障害とアクセシビリティ' };
const cat = document.body.dataset.cat;
const main = document.querySelector('main');
let shown = '';

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

function renderTop(d) {
  const out = [el('h1', { textContent: `ニュース、${d.updated}更新` })];
  for (const [key, name] of Object.entries(CATS)) {
    const items = d.items.filter(i => i.cat === key);
    const fresh = items.filter(i => i.isNew).length;
    out.push(el('p', {}, el('a', { href: `${key}.html`, textContent: `${name}、${items.length}本${fresh ? `、新着${fresh}本` : ''}` })));
  }
  main.replaceChildren(...out);
}

function renderCat(d) {
  const reader = document.getElementById('reader');
  let timer;
  reader.textContent = '';
  const items = d.items.filter(i => i.cat === cat);
  const out = [
    el('h1', { textContent: `${CATS[cat]}、${d.updated}更新` }),
    el('p', {}, el('a', { href: './', textContent: '入り口に戻る' })),
  ];
  if (!items.length) out.push(el('p', { textContent: '今日の記事はありません。' }));
  for (const i of items) {
    const label = `${i.isNew ? '新着、' : ''}${i.title}。${i.source}${i.date ? `、${i.date}` : ''}`;
    const read = el('button', { type: 'button', className: 'read', textContent: label });
    const toggle = el('button', { type: 'button', className: 'toggle', textContent: '本文' });
    toggle.setAttribute('aria-expanded', 'false');
    const body = el('div', { className: 'body', hidden: true }, ...i.body.map(t => el('p', { textContent: t })));
    // 見出しを押すと、ページ最後の読み上げ欄に全文を入れ、VoiceOver自身の声で読ませる。カーソルは動かさない。
    read.addEventListener('click', () => {
      clearTimeout(timer);
      reader.textContent = '';
      timer = setTimeout(() => { reader.textContent = i.body.join(' '); }, 700);
    });
    toggle.addEventListener('click', () => {
      body.hidden = !body.hidden;
      toggle.setAttribute('aria-expanded', String(!body.hidden));
    });
    out.push(el('article', {}, el('h2', {}, read), toggle, body));
  }
  main.replaceChildren(...out);
}

async function load() {
  try {
    const r = await fetch('news.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    if (d.updated === shown) return; // 同じ内容なら触らず、VoiceOverの位置を保つ
    shown = d.updated;
    cat ? renderCat(d) : renderTop(d);
  } catch (e) {
    if (!shown) main.replaceChildren(el('h1', { textContent: 'ニュース' }), el('p', { textContent: 'ニュースを読み込めませんでした。通信を確かめて、開き直してください。' }));
  }
}

load();
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
