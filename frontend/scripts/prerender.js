/**
 * Post-build static prerendering for detail pages.
 *
 * This is a CSR SPA: Render serves the same build/index.html for every path,
 * so link-preview bots (KakaoTalk, Facebook — they don't run JS) and most
 * crawlers see the homepage's title/description/OG tags on every portfolio,
 * blog and reference detail page. routeMeta.js only fixes this at runtime
 * (after React mounts), which doesn't help bots that never execute the JS.
 *
 * Fix: after `react-scripts build`, write a real build/<path>/index.html for
 * every known detail slug, cloned from the built template with just the
 * <title>/meta/canonical swapped for that item. Render's static site serves
 * an exact file match before falling back to the SPA rewrite rule, so a bot
 * hitting /portfolio/<id> gets correct tags, while a real visitor still gets
 * the identical JS bundle and hydrates into the normal SPA — no behavior
 * change for in-app navigation, which never re-requests the server.
 *
 * Data sources (no network calls, so this can't fail if the API is down
 * during the frontend's build):
 *   - Blog + references: src/data/*.js (committed, same source the app uses)
 *   - Portfolio: backend/data/seed-portfolios.json — portfolios are file-
 *     based and re-seeded from this exact file on every backend deploy (see
 *     backend/server.js ensureSeed()), so it's already the source of truth
 *     for "what's live after this deploy". An item added only through the
 *     admin UI without also being added here won't get a prerendered page
 *     and may not survive the backend's next redeploy either — add it to
 *     seed-portfolios.json to make it permanent and prerendered.
 */
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const ROOT = path.join(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'build');
const TEMPLATE_PATH = path.join(BUILD_DIR, 'index.html');

const SITE_ORIGIN = 'https://홈페이지공방.kr';
const IMAGE_ORIGIN = 'https://xn--ob0b910a0pihjc79s61d.kr';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Mirrors frontend/src/api/index.js FRONTEND_STATIC_FOLDERS — keep in sync
// if that list changes.
const FRONTEND_STATIC_FOLDERS = [
  '/portfolio-images/', '/autowant/', '/velcrocat/', '/carplayauto/',
  '/sonara/', '/qr-order/', '/bom-friends/', '/gage-note/',
];

function resolveImageUrl(thumbnail) {
  if (!thumbnail) return null;
  if (thumbnail.startsWith('http')) return thumbnail;
  if (FRONTEND_STATIC_FOLDERS.some((p) => thumbnail.startsWith(p))) return IMAGE_ORIGIN + thumbnail;
  return API_URL + thumbnail;
}

// Loads a plain-data ES module (no JSX) without needing "type": "module" —
// transpile just that file to CommonJS and run it in a throwaway module scope.
function loadDataModule(relSrcPath) {
  const absPath = path.join(ROOT, 'src', relSrcPath);
  const { code } = babel.transformFileSync(absPath, {
    presets: [['@babel/preset-env', { targets: { node: 'current' } }]],
    babelrc: false,
    configFile: false,
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', code)(mod, mod.exports, require);
  return mod.exports;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripMarkdown(md) {
  return String(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>`|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(str, max) {
  return str.length <= max ? str : `${str.slice(0, max - 1).trimEnd()}…`;
}

function replaceAttr(html, matchPrefix, value) {
  const idx = html.indexOf(matchPrefix);
  if (idx === -1) return html;
  const start = idx + matchPrefix.length;
  const end = html.indexOf('"', start);
  return html.slice(0, start) + escapeHtml(value) + html.slice(end);
}

function buildPage(template, { urlPath, title, description, image }) {
  // Render only serves this file (build/<urlPath>/index.html) for a request
  // that already ends in "/" (render.yaml redirects the bare React Router
  // URL there first) — so the self-referencing canonical/og:url must be the
  // trailing-slash form, the one actually reachable without a redirect hop.
  const canonicalPath = urlPath.endsWith('/') ? urlPath : `${urlPath}/`;
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = replaceAttr(html, '<meta name="title" content="', title);
  html = replaceAttr(html, '<meta name="description" content="', description);
  html = replaceAttr(html, '<meta property="og:url" content="', SITE_ORIGIN + canonicalPath);
  html = replaceAttr(html, '<meta property="og:title" content="', title);
  html = replaceAttr(html, '<meta property="og:description" content="', description);
  html = replaceAttr(html, '<meta name="twitter:title" content="', title);
  html = replaceAttr(html, '<meta name="twitter:description" content="', description);
  if (image) {
    html = replaceAttr(html, '<meta property="og:image" content="', image);
    html = replaceAttr(html, '<meta property="og:image:secure_url" content="', image);
    html = replaceAttr(html, '<meta name="twitter:image" content="', image);
  }
  // Unlike the SPA root (one index.html for every path, so a static
  // canonical would mark every page a duplicate of "/"), each generated
  // file really does live at one fixed URL — a real canonical is correct.
  // CRA minifies index.html (no space before "/>"), so anchor on the
  // attribute text and find the tag's actual closing ">" rather than
  // assuming exact whitespace.
  const robotsMarker = '<meta name="robots" content="index, follow"';
  const robotsIdx = html.indexOf(robotsMarker);
  if (robotsIdx !== -1) {
    const closeIdx = html.indexOf('>', robotsIdx) + 1;
    const canonicalTag = `<link rel="canonical" href="${escapeHtml(SITE_ORIGIN + canonicalPath)}" />`;
    html = html.slice(0, closeIdx) + canonicalTag + html.slice(closeIdx);
  } else {
    console.warn(`[prerender] WARNING: robots marker not found, no canonical written for ${urlPath} — index.html template may have changed`);
  }
  // Self-check: if the title swap silently no-op'd (template structure
  // drifted from what replaceAttr/the regex above expect), this page would
  // ship with the homepage's title instead of its own — loud enough to
  // notice in build logs rather than a silent SEO regression.
  if (!html.includes(`<title>${escapeHtml(title)}</title>`)) {
    console.warn(`[prerender] WARNING: title replacement failed for ${urlPath}`);
  }
  return html;
}

function writePage(urlPath, html) {
  const outDir = path.join(BUILD_DIR, urlPath);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.warn('[prerender] build/index.html not found — skipping (run after `npm run build`)');
    return;
  }
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  let count = 0;

  const { POSTS } = loadDataModule('data/posts.js');
  POSTS.forEach((post) => {
    const urlPath = `/blog/${post.slug}`;
    writePage(urlPath, buildPage(template, {
      urlPath,
      title: `${post.title.ko} | 홈페이지공방`,
      description: truncate(stripMarkdown(post.summary.ko), 155),
      image: resolveImageUrl(post.cover),
    }));
    count += 1;
  });

  const { REFERENCES } = loadDataModule('data/references.js');
  REFERENCES.forEach((ref) => {
    const urlPath = `/references/${ref.slug}`;
    writePage(urlPath, buildPage(template, {
      urlPath,
      title: `${ref.titleKo} | 홈페이지공방`,
      description: truncate(stripMarkdown(ref.descKo || ref.subKo || ''), 155),
      image: resolveImageUrl(ref.img),
    }));
    count += 1;
  });

  const seedPath = path.join(ROOT, '..', 'backend', 'data', 'seed-portfolios.json');
  if (fs.existsSync(seedPath)) {
    const portfolios = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));
    portfolios.forEach((item) => {
      const urlPath = `/portfolio/${item.id}`;
      writePage(urlPath, buildPage(template, {
        urlPath,
        title: `${item.title} | 홈페이지공방`,
        description: truncate(stripMarkdown(item.description || ''), 155),
        image: resolveImageUrl(item.thumbnail),
      }));
      count += 1;
    });
  } else {
    console.warn('[prerender] backend/data/seed-portfolios.json not found — skipping portfolio detail pages');
  }

  console.log(`[prerender] wrote ${count} static detail page(s)`);
}

main();
