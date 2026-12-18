// Device preference shared by the title screen and every campaign slot.
(() => {
  'use strict';
  const storageKey = 'cindars-hope.language';
  let language = 'pt-BR';
  try { if (globalThis.localStorage?.getItem(storageKey) === 'en') language = 'en'; } catch {}
  const en = globalThis.VaalaraLocales?.en || {};
  const pt = globalThis.VaalaraLocales?.pt || {};
  const byFirst = new Map();
  const words = /[\p{L}\p{N}_]+/gu;
  for (const source of Object.keys(en)) {
    const first = source.match(/^[\p{L}\p{N}_]+/u)?.[0];
    if (!first) continue;
    if (!byFirst.has(first)) byFirst.set(first, []);
    byFirst.get(first).push(source);
  }
  for (const list of byFirst.values()) list.sort((a,b) => b.length - a.length);
  function texto(source) {
    if (!source) return source;
    const key = source.trim();
    if (language !== 'en') {
      if (Object.hasOwn(pt,key)) return source.replace(key, () => pt[key]);
      if (!source.includes(' · ')) return source;
      return source.split(' · ').map(part => {
        const name = part.trim().replace(/ (derrotado|cedeu\.)$/, '');
        return Object.hasOwn(pt,name) ? part.replace(name, () => pt[name]) : part;
      }).join(' · ');
    }
    if (Object.hasOwn(en,key)) return source.replace(key, () => en[key]);
    let result = '', end = 0, match;
    words.lastIndex = 0;
    while ((match = words.exec(source))) {
      const candidates = byFirst.get(match[0]);
      if (!candidates) continue;
      const hit = candidates.find(k => source.startsWith(k,match.index) && !/[\p{L}\p{N}_]/u.test(source.charAt(match.index+k.length)));
      if (!hit) continue;
      result += source.slice(end,match.index) + en[hit];
      end = words.lastIndex = match.index + hit.length;
    }
    return end ? result + source.slice(end) : source;
  }
  const original = new WeakMap();
  const attributes = ['aria-label','title','alt','placeholder','label'];
  const preserve = 'script,style,noscript,[translate="no"],.note > span';
  function bind(node, attribute) {
    let record = original.get(node);
    if (!record) { record = new Map(); original.set(node, record); }
    const current = attribute ? node.getAttribute(attribute) : node.data;
    if (!current?.trim()) return;
    const previous = record.get(attribute);
    const source = previous?.shown === current ? previous.source : current;
    const shown = texto(source);
    record.set(attribute,{source,shown});
    if (current === shown) return;
    if (attribute) node.setAttribute(attribute,shown);
    else {
      if (node.parentElement?.tagName === 'OPTION' && !node.parentElement.hasAttribute('value'))
        node.parentElement.value = source;
      node.data = shown;
    }
  }
  function apply(node) {
    if (node.nodeType === 3) {
      if (!node.parentElement?.closest(preserve)) bind(node,'');
      return;
    }
    if (node.nodeType !== 1 || node.closest(preserve)) return;
    for (const key of attributes) if (node.hasAttribute(key)) bind(node,key);
    for (const child of node.childNodes) apply(child);
  }
  function syncControls() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-language-choice]').forEach(el => { el.value = language; });
    // O botão de idioma alterna a cada clique. O nome aparece sempre na própria língua.
    const name = language === 'en' ? 'English' : 'Português';
    document.querySelectorAll('[data-language-cycle]').forEach(el => {
      el.value = language;
      const label = el.querySelector('span'), current = el.querySelector('strong');
      if (label) label.textContent = language === 'en' ? 'Language' : 'Idioma';
      if (current) current.textContent = name;
      el.setAttribute('aria-label', language === 'en' ? 'Language: English. Click to switch to Portuguese.' : 'Idioma: Português. Clique para trocar para inglês.');
    });
  }
  function selecionar(next) {
    if (!['pt-BR','en'].includes(next)) return;
    language = next;
    try { globalThis.localStorage?.setItem(storageKey,next); } catch {}
    if (typeof document === 'undefined') return;
    syncControls();
    window.dispatchEvent(new CustomEvent('vaalara:idioma'));
    syncControls();
    apply(document.body);
  }
  globalThis.Idioma = {atual: () => language, escolher: (pt,en) => language === 'en' ? en : pt, selecionar, texto, sincronizar: () => syncControls()};
  if (typeof document === 'undefined') return;
  document.addEventListener('change', event => {
    if (event.target.matches('[data-language-choice]')) selecionar(event.target.value);
  });
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-language-cycle]')) selecionar(language === 'en' ? 'pt-BR' : 'en');
  });
  syncControls(); apply(document.body);
  new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'attributes') {
        if (!r.target.closest(preserve)) bind(r.target,r.attributeName);
      } else if (r.type === 'characterData') apply(r.target);
      else for (const child of r.addedNodes) apply(child);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
})();
