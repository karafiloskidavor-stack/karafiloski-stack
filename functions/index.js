// Cloudflare Pages Function: GET / (homepage only)
//
// Keeps the homepage "From the blog" cards in sync with /blog automatically.
// Source of truth is blog.html: every <article class="post-row"> listed there is a candidate.
//
// The rule:
//   1. Posts marked with data-pin on their <article> in blog.html come first (in blog.html order).
//   2. The remaining slots go to the newest posts, by the <time datetime="YYYY-MM-DD"> on each row.
//   3. The number of cards is set on the homepage grid: <div data-latest-posts="2">.
//
// So publishing a post only needs the usual row added to blog.html. To pin one, add data-pin:
//   <article class="post-row" data-pin ...>
//
// If anything goes wrong (blog.html missing, no posts found), the static homepage is served untouched.

const esc = (s) => String(s || '').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

async function readBlogPosts(context) {
  const res = await context.env.ASSETS.fetch(new URL('/blog', context.request.url));
  if (!res.ok) return [];

  const posts = [];
  let cur = null;

  await new HTMLRewriter()
    .on('article.post-row', {
      element(el) {
        cur = { pin: el.hasAttribute('data-pin'), order: posts.length, href: '', title: '', date: '', cat: '', meta: '', excerpt: '', img: '', imgPos: '' };
        posts.push(cur);
      },
    })
    .on('article.post-row h2 a', {
      element(el) { if (cur) cur.href = el.getAttribute('href') || ''; },
      text(t) { if (cur) cur.title += t.text; },
    })
    .on('article.post-row time', {
      element(el) { if (cur) cur.date = el.getAttribute('datetime') || ''; },
    })
    .on('article.post-row > div > span > span', {
      text(t) { if (cur) cur.cat += t.text; },
    })
    .on('article.post-row > div > span', {
      text(t) { if (cur) cur.meta += t.text; },
    })
    .on('article.post-row > div > p', {
      text(t) { if (cur) cur.excerpt += t.text; },
    })
    .on('article.post-row img', {
      element(el) {
        if (!cur || cur.img) return;
        cur.img = el.getAttribute('src') || '';
        const m = /object-position:\s*([^;]+)/.exec(el.getAttribute('style') || '');
        cur.imgPos = m ? m[1].trim() : '';
      },
    })
    .transform(res)
    .arrayBuffer();

  return posts
    .filter((p) => p.href && clean(p.title))
    .map((p) => {
      const parts = p.meta.split(/·|&middot;/).map(clean).filter(Boolean);
      return { ...p, title: clean(p.title), cat: clean(p.cat), excerpt: clean(p.excerpt), read: parts.length > 1 ? parts[parts.length - 1] : '' };
    });
}

function pick(posts, count) {
  const pinned = posts.filter((p) => p.pin).sort((a, b) => a.order - b.order);
  const rest = posts.filter((p) => !p.pin).sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.order - b.order);
  return [...pinned, ...rest].slice(0, count);
}

function card(p) {
  const label = [p.cat, p.read].filter(Boolean).join(' · ');
  const pos = p.imgPos ? `;object-position:${esc(p.imgPos)}` : '';
  const img = p.img
    ? `<span style="display:block;overflow:hidden;border-radius:18px"><img src="${esc(p.img)}" alt="" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block${pos}"></span>`
    : '';
  return `<a class="post" href="${esc(p.href)}" style="display:block">${img}<span style="display:block;font-size:13px;font-weight:700;color:#64748b;margin:16px 0 6px">${label}</span><span class="rl-t" style="display:block;font-size:19px;font-weight:700;line-height:1.3;letter-spacing:-.01em;transition:color .2s ease">${p.title}</span><span style="display:block;font-size:14.5px;line-height:1.6;color:#55627a;margin-top:8px">${p.excerpt}</span></a>`;
}

export async function onRequestGet(context) {
  const page = await context.next();
  const type = page.headers.get('content-type') || '';
  if (!page.ok || !type.includes('text/html')) return page;

  let posts = [];
  try { posts = await readBlogPosts(context); } catch (e) { return page; }
  if (!posts.length) return page;

  return new HTMLRewriter()
    .on('[data-latest-posts]', {
      element(el) {
        const count = parseInt(el.getAttribute('data-latest-posts'), 10) || 2;
        el.setInnerContent(pick(posts, count).map(card).join(''), { html: true });
      },
    })
    .transform(page);
}
