/* Loads a photo for every <img data-item="id">.
   Order: saved local photo -> Wikipedia article photo -> Wikimedia Commons search -> drawn placeholder. */
(function () {
  const all = Object.values(window.MENU).flat();
  const byId = Object.fromEntries(all.map(i => [i.id, i]));
  const KEY = 'cis-photos-v1';
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} };

  const ICONS = {
    plate: '<circle cx="200" cy="120" r="70"/><circle cx="200" cy="120" r="42"/>',
    cake: '<path d="M130 160h140v-60H130zM130 125q23 22 47 0t47 0t46 0M200 100V68"/>',
    wine: '<path d="M165 55h70q8 75-35 80q-43-5-35-80zM200 135v50M170 188h60"/>',
    bottle: '<path d="M185 40h30v38q22 14 22 40v70h-74v-70q0-26 22-40z"/>',
    cup: '<path d="M145 95h95v45q0 42-47 42t-48-42zM240 105q35 0 25 28q-8 17-27 14M172 75q-10-12 0-24M205 75q-10-12 0-24"/>'
  };
  function placeholder(icon) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect width="400" height="240" fill="#f1e4f6"/>' +
      '<g fill="none" stroke="#7a1b92" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[icon] || ICONS.plate) + '</g></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  const filePage = name => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(name.replace(/ /g, '_'));

  // One request covers up to 50 Wikipedia articles
  async function fromWikipedia(list) {
    for (let n = 0; n < list.length; n += 50) {
      const group = list.slice(n, n + 50);
      try {
        const data = await getJSON('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1' +
          '&prop=pageimages&piprop=thumbnail|name&pithumbsize=500&pilimit=50&titles=' +
          encodeURIComponent(group.map(i => i.wiki).join('|')));
        const q = data.query || {};
        const step = {};
        (q.normalized || []).concat(q.redirects || []).forEach(x => step[x.from] = x.to);
        const pages = Object.values(q.pages || {});
        group.forEach(item => {
          let t = item.wiki;
          for (let k = 0; k < 4 && step[t]; k++) t = step[t];
          const p = pages.find(x => x.title === t);
          if (p && p.thumbnail) cache[item.id] = { src: p.thumbnail.source, credit: filePage(p.pageimage) };
        });
      } catch (e) { /* offline: placeholders stay */ }
    }
  }

  async function fromCommons(item) {
    try {
      const data = await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
        '&generator=search&gsrnamespace=6&gsrlimit=1&gsrsearch=' + encodeURIComponent('filetype:bitmap ' + item.search) +
        '&prop=imageinfo&iiprop=url&iiurlwidth=500');
      const p = Object.values((data.query || {}).pages || {})[0];
      if (p && p.imageinfo) cache[item.id] = { src: p.imageinfo[0].thumburl, credit: p.imageinfo[0].descriptionurl };
    } catch (e) {}
  }

  function paint(img) {
    const item = byId[img.dataset.item];
    if (!item) return;
    const local = window.LOCAL_IMAGES[item.id];
    const found = local ? { src: local, credit: (window.PHOTO_CREDITS || {})[item.id] } : cache[item.id];
    img.alt = item.name;
    img.onerror = () => { img.onerror = null; img.src = placeholder(item.icon); };
    img.src = found ? found.src : placeholder(item.icon);
    const link = img.parentElement.querySelector('.credit');
    if (link) { link.hidden = !(found && found.credit); if (found && found.credit) link.href = found.credit; }
  }

  async function load() {
    const imgs = () => [...document.querySelectorAll('img[data-item]')];
    imgs().forEach(paint);
    const wanted = [...new Set(imgs().map(i => i.dataset.item))].map(id => byId[id])
      .filter(i => i && i.wiki && !cache[i.id] && !window.LOCAL_IMAGES[i.id]);
    if (!wanted.length) return;
    await fromWikipedia(wanted);
    imgs().forEach(paint);
    for (const item of wanted.filter(i => !cache[i.id])) await fromCommons(item);
    save();
    imgs().forEach(paint);
  }

  window.Photos = { load, paint, placeholder };
})();
