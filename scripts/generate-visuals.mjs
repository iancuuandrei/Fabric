#!/usr/bin/env node
/**
 * Generates publication-grade 2x Retina dark & light PNG visuals and brand SVG marks
 * for Fabric in docs/assets/ using headless Chrome, real Geist/Hanken Grotesk/Geist Mono
 * webfonts, and official full-color technology SVG logos.
 *
 * Usage:
 *   node scripts/generate-visuals.mjs
 *
 * Optional environment overrides:
 *   CHROME_BIN      Path to Chrome/Chromium/Edge binary
 *   FONTS_CSS_PATH  Path to a local fonts.css bundle (Geist, Geist Mono, Hanken Grotesk)
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, 'docs', 'assets');
const CACHE_DIR = path.join(os.tmpdir(), 'fabric-visual-icons-cache');
const TMP_HTML = path.join(os.tmpdir(), `fabric-visual-render-${process.pid}.html`);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(CACHE_DIR, { recursive: true });

function findBrowser() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
      ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome/Chromium/Edge binary. Set CHROME_BIN.');
}

function loadFontsCss() {
  const customPath = process.env.FONTS_CSS_PATH;
  if (customPath && fs.existsSync(customPath)) {
    return fs.readFileSync(customPath, 'utf8').replace(/url\(([^)]+)\)/g, (_m, rel) => {
      const clean = rel.replace(/^['"]|['"]$/g, '');
      const abs = path.resolve(path.dirname(customPath), clean);
      if (!fs.existsSync(abs)) return _m;
      return `url(data:font/woff2;base64,${fs.readFileSync(abs).toString('base64')})`;
    });
  }
  return `@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Hanken+Grotesk:wght@500;600;700;800&display=swap');`;
}

const CHROME = findBrowser();
const FONTS_CSS = loadFontsCss();

// =========================================================================
// Calm Swiss-Editorial Matte Palette (matching Shear's flagship visual bar)
// One primary brand accent (Copper-Orange) spent strictly on emphasis & proof
// =========================================================================
const PALETTES = {
  light: {
    paper: '#F8F8F6',
    sheet: '#FFFFFF',
    subtle: '#F1F0EC',
    ink: '#111110',
    ink2: '#464540',
    muted: '#73726B',
    rule: '#E4E3DD',
    ruleStrong: '#CECDC6',
    accent: '#EA580C',
    accentSoft: '#FFF3E8',
    accentBorder: '#FDBA74',
    teal: '#0D9488',
    tealSoft: '#EEFBF8',
    tealBorder: '#99F6E4',
  },
  dark: {
    paper: '#111214',
    sheet: '#17191D',
    subtle: '#1D2026',
    ink: '#F4F4F0',
    ink2: '#B5B8C1',
    muted: '#828692',
    rule: '#262930',
    ruleStrong: '#383D47',
    accent: '#F97316',
    accentSoft: '#25170E',
    accentBorder: '#6B3410',
    teal: '#2DD4BF',
    tealSoft: '#0E2422',
    tealBorder: '#1D544E',
  },
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =========================================================================
// Official Full-Color Technology Brand Icons (Devicon, Simple Icons, MCP)
// =========================================================================
const BRAND_ICON_URLS = {
  go: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original-wordmark.svg'],
  rust: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg'],
  git: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg'],
  github: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg'],
  gitlab: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/gitlab/gitlab-original.svg'],
  jira: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jira/jira-original.svg'],
  docker: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg'],
  slack: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/slack/slack-original.svg'],
  typescript: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg'],
  python: ['https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg'],
  claude: ['https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/claude.svg', 'https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/anthropic.svg'],
  openai: ['https://raw.githubusercontent.com/gilbarbara/logos/main/logos/openai-icon.svg'],
  linear: ['https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/linear.svg'],
  mcp: ['https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/favicon.svg'],
};

const BRAND_SVG_RAW = {};

async function ensureBrandIcons() {
  for (const [key, urls] of Object.entries(BRAND_ICON_URLS)) {
    const fp = path.join(CACHE_DIR, `${key}.svg`);
    if (!fs.existsSync(fp)) {
      for (const u of urls) {
        try {
          const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
          if (!r.ok) continue;
          const txt = await r.text();
          if (txt.includes('<svg')) {
            fs.writeFileSync(fp, txt, 'utf8');
            break;
          }
        } catch {
          // try fallback
        }
      }
    }
    if (fs.existsSync(fp)) {
      BRAND_SVG_RAW[key] = fs.readFileSync(fp, 'utf8');
    }
  }
}

function adaptSvg(key, svg, theme) {
  const dark = theme === 'dark';
  if (key === 'github') {
    return dark ? svg.replace(/#181616/gi, '#FFFFFF') : svg;
  }
  if (key === 'rust') {
    // Devicon rust-original is black; invert cleanly on dark
    return dark
      ? svg.replace(/<svg\b/, '<svg fill="#F4F4F0"').replace(/#000000|#000\b/gi, '#F4F4F0')
      : svg;
  }
  if (key === 'claude') {
    return svg.replace(/<path\b/g, '<path fill="#D97757"');
  }
  if (key === 'openai') {
    const fill = dark ? '#FFFFFF' : '#111110';
    return svg.replace(/fill="[^"]*"/gi, `fill="${fill}"`).replace(/<path(?![^>]*fill=)/g, `<path fill="${fill}"`);
  }
  if (key === 'linear') {
    return svg.replace(/<path\b/g, `<path fill="${dark ? '#818CF8' : '#5E6AD2'}"`);
  }
  return svg;
}

// Fabric's 2x2 Woven Diamond Knot emblem (pure vector, zero masks)
function fabricWeaveSvg(theme = 'light', size = 120) {
  const dark = theme === 'dark';
  const ink = dark ? '#F4F4F0' : '#111214';
  const ink2 = dark ? '#B4B8C2' : '#32363F';
  const orange = dark ? '#F97316' : '#EA580C';
  const teal = dark ? '#2DD4BF' : '#0D9488';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" style="display:inline-block;vertical-align:middle;flex-shrink:0;" role="img" aria-label="Fabric">
  <g transform="rotate(-45 60 60)">
    <rect x="35" y="15" width="16" height="15" rx="4.5" fill="${ink}"/>
    <rect x="35" y="56" width="16" height="49" rx="4.5" fill="${ink}"/>
    <rect x="69" y="15" width="16" height="49" rx="4.5" fill="${ink2}"/>
    <rect x="69" y="90" width="16" height="15" rx="4.5" fill="${ink2}"/>
    <rect x="15" y="35" width="49" height="16" rx="4.5" fill="${orange}"/>
    <rect x="90" y="35" width="15" height="16" rx="4.5" fill="${orange}"/>
    <rect x="15" y="69" width="15" height="16" rx="4.5" fill="${teal}"/>
    <rect x="56" y="69" width="49" height="16" rx="4.5" fill="${teal}"/>
  </g>
</svg>`;
}

function fabricHeaderLockupSvg(theme = 'light') {
  const dark = theme === 'dark';
  const ink = dark ? '#F4F4F0' : '#111214';
  const ink2 = dark ? '#B4B8C2' : '#32363F';
  const orange = dark ? '#F97316' : '#EA580C';
  const teal = dark ? '#2DD4BF' : '#0D9488';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="108" viewBox="0 0 440 108" fill="none" role="img" aria-labelledby="fabric-wordmark-${theme}">
  <title id="fabric-wordmark-${theme}">Fabric</title>
  <g transform="translate(88, 12) scale(0.7)">
    <g transform="rotate(-45 60 60)">
      <rect x="35" y="15" width="16" height="15" rx="4.5" fill="${ink}"/>
      <rect x="35" y="56" width="16" height="49" rx="4.5" fill="${ink}"/>
      <rect x="69" y="15" width="16" height="49" rx="4.5" fill="${ink2}"/>
      <rect x="69" y="90" width="16" height="15" rx="4.5" fill="${ink2}"/>
      <rect x="15" y="35" width="49" height="16" rx="4.5" fill="${orange}"/>
      <rect x="90" y="35" width="15" height="16" rx="4.5" fill="${orange}"/>
      <rect x="15" y="69" width="15" height="16" rx="4.5" fill="${teal}"/>
      <rect x="56" y="69" width="49" height="16" rx="4.5" fill="${teal}"/>
    </g>
  </g>
  <text x="194" y="72" fill="${ink}" font-family="'Hanken Grotesk', 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="56" font-weight="800" letter-spacing="-2.2">Fabric</text>
</svg>
`;
}

function brandLogo(name, theme, size = 34) {
  if (name === 'fabric') return fabricWeaveSvg(theme, size);
  const raw = BRAND_SVG_RAW[name];
  if (!raw) return '';
  const themed = adaptSvg(name, raw, theme);
  const dataUri = `data:image/svg+xml;base64,${Buffer.from(themed, 'utf8').toString('base64')}`;
  return `<img src="${dataUri}" width="${size}" height="${size}" style="display:inline-block;vertical-align:middle;object-fit:contain;flex-shrink:0;" alt="" />`;
}

function pageShell(theme, width, height, bodyHtml) {
  const c = PALETTES[theme];
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
${FONTS_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${width}px;
  height: ${height}px;
  overflow: hidden;
  background: transparent;
  font-family: 'Geist', 'Hanken Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
  color: ${c.ink};
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
.canvas {
  width: ${width}px;
  height: ${height}px;
  background: ${c.paper};
  border: 1px solid ${c.rule};
  border-radius: 16px;
  padding: 38px 42px 34px;
  display: flex;
  flex-direction: column;
}
.h1 {
  font-family: 'Hanken Grotesk', 'Geist', sans-serif;
  font-size: 29px;
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.15;
  color: ${c.ink};
}
.sub {
  margin-top: 8px;
  font-size: 13.5px;
  font-weight: 400;
  color: ${c.muted};
  line-height: 1.4;
}
.rule {
  height: 1px;
  background: ${c.rule};
  width: 100%;
}
.mono {
  font-family: 'Geist Mono', monospace;
  font-variant-numeric: tabular-nums;
}
.num {
  font-family: 'Hanken Grotesk', 'Geist', sans-serif;
  font-variant-numeric: tabular-nums;
}
.accent { color: ${c.accent}; }
.teal { color: ${c.teal}; }
</style>
</head>
<body><div class="canvas">${bodyHtml}</div></body>
</html>`;
}

function renderPng(html, outFile, width, height) {
  fs.writeFileSync(TMP_HTML, html, 'utf8');
  const url = 'file:///' + TMP_HTML.replace(/\\/g, '/');
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=2',
    `--window-size=${width},${height}`,
    `--screenshot=${outFile}`,
    url,
  ], { stdio: 'pipe' });
}

// =========================================================================
// 1. FLAGSHIP GITHUB README HERO BANNER (1200x716 @2x — Shear Standard)
// =========================================================================
function buildHeroBanner(theme) {
  const c = PALETTES[theme];

  const logoTile = (iconKey, name, role, highlight = false) => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px 13px;border-radius:11px;background:${highlight ? c.accentSoft : c.sheet};border:1px solid ${highlight ? c.accentBorder : c.ruleStrong};min-width:0;">
      ${brandLogo(iconKey, theme, 36)}
      <div style="min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:${highlight ? c.accent : c.ink};line-height:1.15;white-space:nowrap;">${esc(name)}</div>
        <div style="font-size:10.5px;color:${c.muted};margin-top:3px;white-space:nowrap;">${esc(role)}</div>
      </div>
    </div>`;

  const kpi = (big, title, sub) => `
    <div style="background:${c.sheet};border:1px solid ${c.ruleStrong};border-radius:12px;padding:16px 17px;min-width:0;">
      <div class="num" style="font-size:30px;font-weight:700;letter-spacing:-0.04em;color:${c.accent};line-height:1.05;white-space:nowrap;">${esc(big)}</div>
      <div style="font-size:13px;font-weight:700;color:${c.ink};margin-top:8px;white-space:nowrap;">${esc(title)}</div>
      <div class="mono" style="font-size:10.3px;color:${c.muted};margin-top:4px;white-space:nowrap;">${esc(sub)}</div>
    </div>`;

  const body = `
  <div style="display:flex;flex-direction:column;justify-content:space-between;flex:1;">
    <!-- Top Brand Lockup -->
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:14px;">
        ${brandLogo('fabric', theme, 54)}
        <span style="font-family:'Hanken Grotesk','Geist',sans-serif;font-size:40px;font-weight:700;letter-spacing:-0.045em;color:${c.ink};line-height:1;">Fabric</span>
        <span class="mono" style="font-size:12.5px;font-weight:600;color:${c.accent};background:${c.accentSoft};border:1px solid ${c.accentBorder};border-radius:6px;padding:4px 9px;margin-left:2px;">v2.0.1</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;font-size:13px;color:${c.muted};">
        <span style="display:inline-flex;align-items:center;gap:7px;color:${c.ink2};font-weight:600;">${brandLogo('go', theme, 24)}Go 1.27+ &amp; Rust RI</span>
        <span>&middot;</span>
        <span>Zero embeddings</span>
        <span>&middot;</span>
        <span>Local-first</span>
        <span>&middot;</span>
        <span>Apache 2.0</span>
      </div>
    </div>

    <!-- BIG Headline + Crisp 2-Line Plain-English Subtext -->
    <div style="margin-top:24px;">
      <div style="font-family:'Hanken Grotesk','Geist',sans-serif;font-size:56px;font-weight:700;letter-spacing:-0.045em;line-height:1.05;color:${c.ink};">
        Wrap any coding model in isolated worktrees.<br/>Ship verified diffs &mdash; with <span class="accent">zero guesswork</span>.
      </div>
      <div style="margin-top:14px;font-size:17.5px;color:${c.ink2};line-height:1.45;max-width:1090px;">
        Unconstrained chat loops burn tokens on irrelevant files, drift outside scope, and leave unexplained diffs. Fabric compiles deterministic repo context, runs every edit inside an isolated Git worktree, and verifies every patch before anything touches your branch.
      </div>
    </div>

    <!-- Official Full-Color Stack Logo Tiles -->
    <div style="margin-top:24px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:${c.muted};margin-bottom:11px;">WORKS WITH YOUR ENTIRE ENGINEERING STACK &middot; MODELS, LANGUAGES, TRACKERS &amp; SANDBOXES</div>
      <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:11px;">
        ${logoTile('go', 'Go 1.27+', 'Control Plane')}
        ${logoTile('rust', 'Rust', 'fabric-ri Indexer')}
        ${logoTile('git', 'Git Worktrees', 'Isolated & Rewind')}
        ${logoTile('claude', 'Claude', 'CLI & API')}
        ${logoTile('openai', 'OpenAI', 'Codex, GPT & ACP')}
        ${logoTile('docker', 'Docker', 'Sandboxed Runs')}
        ${logoTile('github', 'GitHub', 'Issues & PRs')}
        ${logoTile('gitlab', 'GitLab', 'Webhooks & MRs')}
        ${logoTile('jira', 'Jira', 'Cloud & DC Tickets')}
        ${logoTile('linear', 'Linear', 'Issue Triggers')}
        ${logoTile('slack', 'Slack', 'Run Alerts')}
        ${logoTile('mcp', 'MCP Server', '18 Tools · Stdio', true)}
      </div>
    </div>

    <!-- 4-Column Proof Strip -->
    <div style="margin-top:22px;padding-top:20px;border-top:1px solid ${c.rule};display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;">
      ${kpi('0 embeddings', 'Deterministic Context Pack', '4-signal RRF · SHA-256 cached')}
      ${kpi('32 skills', 'Stage-aware SWE workflow', 'discover → implement → review')}
      ${kpi('18 tools', 'Native MCP & Mission Control', 'Web Kanban · SSE · OpenAPI 3.1')}
      ${kpi('100% isolated', 'Dedicated Git worktrees', 'CapScope · rewind refs · USD cap')}
    </div>
  </div>`;

  return pageShell(theme, 1200, 716, body);
}

// =========================================================================
// 2. SYSTEM ARCHITECTURE (1200x600 @2x — Exact Shear Proportions & Calm Finish)
// =========================================================================
function buildArchitecture(theme) {
  const c = PALETTES[theme];

  const card = (title, l1, l2, highlight = false, icons = []) => `
    <div style="background:${highlight ? c.accentSoft : c.sheet};border:${highlight ? `1.5px solid ${c.accent}` : `1px solid ${c.ruleStrong}`};border-radius:10px;padding:11px 14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <div style="font-size:12.5px;font-weight:700;color:${highlight ? c.accent : c.ink};">${esc(title)}</div>
        ${icons.length ? `<div style="display:flex;align-items:center;gap:6px;">${icons.map((ic) => brandLogo(ic, theme, 18)).join('')}</div>` : ''}
      </div>
      <div style="font-size:11px;color:${c.ink2};margin-top:3px;">${esc(l1)}</div>
      <div style="font-size:10.5px;color:${c.muted};margin-top:2px;">${esc(l2)}</div>
    </div>`;

  const body = `
  <div class="h1">One deterministic runtime. Any coding model.</div>
  <div class="sub">Zero-embedding Context Compiler, isolated Git worktree execution, native test &amp; mutation gates, and evidence-bound Review Packets</div>
  <div class="rule" style="margin:18px 0 18px;"></div>

  <div style="display:grid;grid-template-columns:270px 34px 1fr 34px 276px;align-items:center;flex:1;">
    <!-- Column 1: Inputs & Context -->
    <div style="display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;color:${c.muted};margin-bottom:2px;">INPUTS &amp; CONTEXT COMPILER</div>
      ${card('Task & Ticket Sources', 'CLI, Jira, Linear, GitLab & GitHub', 'HMAC webhooks · lessons.jsonl', false, ['github', 'gitlab', 'jira', 'linear'])}
      ${card('Code & Spec Knowledge Graph', 'Go AST + TS, Python, Rust, Java, C#', 'Javadoc specs · @effects · CALLS', false, ['go', 'typescript', 'python', 'rust'])}
      ${card('Multi-Resolution Packer', '4-signal RRF (BM25 + PPR + hops)', 'L3_BODY → L2_SPEC → L0_POINTER', false, ['git'])}
      ${card('Any Coding Model', 'Claude, GPT/Codex, OpenCode, Ollama', 'Direct API or any ACP stdio agent', false, ['claude', 'openai'])}
    </div>

    <!-- Left Connectors -->
    <svg width="34" height="290" viewBox="0 0 34 290">
      <line x1="2" y1="38" x2="27" y2="116" stroke="${c.ink2}" stroke-width="1.4"/>
      <line x1="2" y1="110" x2="27" y2="136" stroke="${c.ink2}" stroke-width="1.4"/>
      <line x1="2" y1="182" x2="27" y2="156" stroke="${c.ink2}" stroke-width="1.4"/>
      <line x1="2" y1="254" x2="27" y2="176" stroke="${c.ink2}" stroke-width="1.4"/>
      <polygon points="24,141 32,145 24,149" fill="${c.ink2}"/>
    </svg>

    <!-- Column 2: Isolated Runtime Core Glass Box -->
    <div style="display:flex;flex-direction:column;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;color:${c.accent};margin-bottom:8px;">ISOLATED RUNTIME &middot; GO CONTROL PLANE + RUST RI</div>
      <div style="background:${c.sheet};border:1.6px solid ${c.accent};border-radius:12px;padding:16px 18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="display:flex;align-items:center;gap:9px;">
            ${brandLogo('fabric', theme, 24)}
            <span style="font-family:'Hanken Grotesk','Geist',sans-serif;font-size:15.5px;font-weight:700;color:${c.ink};">Isolated Worktree Agent Loop</span>
          </div>
          <div style="display:flex;align-items:center;gap:7px;">
            ${brandLogo('go', theme, 24)}
            ${brandLogo('rust', theme, 19)}
          </div>
        </div>
        <div style="font-size:11px;color:${c.muted};margin-top:3px;">Failed gates route back into the isolated worktree &mdash; never touching your main branch</div>

        <div class="rule" style="margin:12px 0;"></div>

        <div style="display:flex;flex-direction:column;gap:11px;">
          <div>
            <div style="font-size:12px;font-weight:700;color:${c.accent};"><span class="mono" style="margin-right:8px;">01</span>Git Worktree, CapScope &amp; Rewind Refs</div>
            <div style="font-size:10.8px;color:${c.muted};margin-top:2px;padding-left:24px;">Write ownership enforced outside LLM context · automatic pre-edit Git snapshots</div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:${c.accent};"><span class="mono" style="margin-right:8px;">02</span>32 Embedded Stage-Aware SWE Skills</div>
            <div style="font-size:10.8px;color:${c.muted};margin-top:2px;padding-left:24px;">Activates discover, TDD, systematic debugging, security &amp; review automatically</div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:${c.accent};"><span class="mono" style="margin-right:8px;">03</span>Deterministic Verification &amp; Mutation Gates</div>
            <div style="font-size:10.8px;color:${c.muted};margin-top:2px;padding-left:24px;">Inline AST / go vet after every edit · secret-scrubbed tests · diff-scoped mutations</div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:${c.accent};"><span class="mono" style="margin-right:8px;">04</span>Hard Cost Caps &amp; Precision Review</div>
            <div style="font-size:10.8px;color:${c.muted};margin-top:2px;padding-left:24px;">Strict max_usd &amp; turn circuit breakers · diff hygiene + multi-lens fresh review</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Connectors -->
    <svg width="34" height="290" viewBox="0 0 34 290">
      <line x1="2" y1="120" x2="27" y2="56" stroke="${c.accent}" stroke-width="1.5"/>
      <line x1="2" y1="145" x2="27" y2="145" stroke="${c.accent}" stroke-width="1.5"/>
      <line x1="2" y1="170" x2="27" y2="234" stroke="${c.accent}" stroke-width="1.5"/>
      <polygon points="24,141 32,145 24,149" fill="${c.accent}"/>
    </svg>

    <!-- Column 3: Human-Ready Outputs -->
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;color:${c.muted};margin-bottom:2px;">HUMAN-READY OUTPUTS</div>
      ${card('Structured Review Packet', 'Blast radius · test & mutation proof', 'Skills used · exact USD & token spend', false, ['git'])}
      ${card('Safe Branch Apply & PRs', 'fabric apply --dry-run / --branch', 'Pareto tournaments · Slack & Discord', false, ['github', 'slack'])}
      ${card('Mission Control, API & MCP', 'Strict-CSP Web Kanban + HTTP/SSE', '18-tool stdio MCP · pkg/fabric SDK', true, ['fabric', 'mcp'])}
    </div>
  </div>`;

  return pageShell(theme, 1200, 600, body);
}

// =========================================================================
// 3. ZERO-EMBEDDING CONTEXT COMPILER (1200x540 @2x — Calm Matte Style)
// =========================================================================
function buildContextCompiler(theme) {
  const c = PALETTES[theme];

  const sig = (num, title, desc, highlight = false) => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 14px;border-radius:10px;background:${highlight ? c.accentSoft : c.sheet};border:1px solid ${highlight ? c.accentBorder : c.ruleStrong};">
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="mono" style="font-size:11.5px;font-weight:700;color:${highlight ? c.accent : c.muted};">${num}</span>
        <span style="font-size:13px;font-weight:700;color:${c.ink};">${esc(title)}</span>
      </div>
      <span style="font-size:11.2px;color:${c.ink2};">${esc(desc)}</span>
    </div>`;

  const tier = (code, title, desc, pct, highlight = false, isTeal = false) => `
    <div style="width:${pct}%;padding:12px 15px;border-radius:10px;background:${highlight ? c.accentSoft : isTeal ? c.tealSoft : c.sheet};border:1px solid ${highlight ? c.accent : isTeal ? c.tealBorder : c.ruleStrong};display:flex;align-items:center;justify-content:space-between;gap:14px;">
      <div style="display:flex;align-items:center;gap:10px;white-space:nowrap;">
        <span class="mono" style="font-size:11.5px;font-weight:700;color:${highlight ? c.accent : isTeal ? c.teal : c.muted};">${code}</span>
        <span style="font-size:13px;font-weight:700;color:${c.ink};">${esc(title)}</span>
      </div>
      <span style="font-size:11.2px;color:${c.ink2};white-space:nowrap;">${esc(desc)}</span>
    </div>`;

  const body = `
  <div class="h1">Deterministic repo context. Zero vector databases.</div>
  <div class="sub">Fuses five structural signals via Reciprocal Rank Fusion and packs symbols from full bodies down to compact pointers under a strict token budget</div>
  <div class="rule" style="margin:18px 0 18px;"></div>

  <div style="display:grid;grid-template-columns:450px 54px 1fr;align-items:center;flex:1;">
    <div style="display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;color:${c.muted};margin-bottom:2px;">FIVE DETERMINISTIC RETRIEVAL SIGNALS</div>
      ${sig('01', 'Explicit Seeds', 'Files & exact backtick symbols', true)}
      ${sig('02', 'Identifier BM25', 'CamelCase / snake_case + spec tags')}
      ${sig('03', 'Personalized PageRank', '20-iter damped structural centrality')}
      ${sig('04', 'Typed Graph Hops', 'CALLS · USES_TYPE · TESTS · DOCS')}
      ${sig('05', 'Git Co-Change', 'Bounded 40-commit coupling history')}
    </div>

    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <svg width="54" height="220" viewBox="0 0 54 220">
        <line x1="2" y1="24" x2="42" y2="110" stroke="${c.ink2}" stroke-width="1.3"/>
        <line x1="2" y1="67" x2="42" y2="110" stroke="${c.ink2}" stroke-width="1.3"/>
        <line x1="2" y1="110" x2="42" y2="110" stroke="${c.accent}" stroke-width="2"/>
        <line x1="2" y1="153" x2="42" y2="110" stroke="${c.ink2}" stroke-width="1.3"/>
        <line x1="2" y1="196" x2="42" y2="110" stroke="${c.ink2}" stroke-width="1.3"/>
        <polygon points="39,105 49,110 39,115" fill="${c.accent}"/>
      </svg>
      <span class="mono" style="font-size:11px;font-weight:700;color:${c.accent};margin-top:-12px;">RRF</span>
    </div>

    <div style="display:flex;flex-direction:column;gap:9px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
        <span style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;color:${c.muted};">MULTI-RESOLUTION TOKEN BUDGET PACKER</span>
        <span class="mono" style="font-size:11px;font-weight:600;color:${c.teal};">Byte-identical KV-cache prefix</span>
      </div>
      ${tier('L3_BODY', 'Focal source bodies', 'Top symbols · <= 85 lines · 35% cap', 100, true)}
      ${tier('L2_SPEC', 'Javadoc & spec cards', '@param · @throws · @effects · callers', 93, false, true)}
      ${tier('L1_OUTLINE', '1-line signatures', 'Symbol signature + summary line', 84)}
      ${tier('L0_POINTER', 'Compact pointers', 'path:line + symbol name only', 74)}
      <div style="margin-top:4px;padding:11px 14px;border-radius:10px;background:${c.subtle};border:1px solid ${c.rule};font-size:11.5px;color:${c.ink2};">
        <strong style="color:${c.ink};">Also bundled:</strong> CallGraph summary · UntestedSymbols · Nested <span class="mono">AGENTS.md</span> · Stage skills · Past lessons
      </div>
    </div>
  </div>

  <div class="rule" style="margin:16px 0 12px;"></div>
  <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:${c.muted};">
    <span>Pure local Go (&lt; 2 s cold build) &middot; zero external embedding API or vector store</span>
    <span class="mono" style="color:${c.teal};font-weight:600;">SHA-256 content-addressed cache (.harness/cache/context/graph-v1.json)</span>
  </div>`;

  return pageShell(theme, 1200, 540, body);
}

// =========================================================================
// 4. GUARDED EPISODE LIFECYCLE & TRUST BOUNDARY (1200x470 @2x)
// =========================================================================
function buildRuntimeLoop(theme) {
  const c = PALETTES[theme];

  const step = (num, title, l1, l2, l3, style = 'base') => {
    const bg = style === 'accent' ? c.sheet : style === 'ready' ? c.tealSoft : c.sheet;
    const border = style === 'accent' ? `1.5px solid ${c.accentBorder}` : style === 'ready' ? `1.5px solid ${c.teal}` : `1px solid ${c.ruleStrong}`;
    const numColor = style === 'accent' ? c.accent : style === 'ready' ? c.teal : c.muted;
    return `
    <div style="flex:1;background:${bg};border:${border};border-radius:11px;padding:15px 15px 16px;display:flex;flex-direction:column;justify-content:space-between;min-height:172px;">
      <div>
        <div class="mono" style="font-size:11px;font-weight:700;color:${numColor};margin-bottom:7px;">${num}</div>
        <div style="font-size:14px;font-weight:700;color:${c.ink};letter-spacing:-0.015em;line-height:1.25;margin-bottom:10px;">${esc(title)}</div>
        <div style="font-size:11.5px;color:${c.ink2};line-height:1.52;">${esc(l1)}<br/>${esc(l2)}<br/><span style="color:${c.muted};">${esc(l3)}</span></div>
      </div>
    </div>`;
  };

  const arrow = (color) => `
    <div style="display:flex;align-items:center;justify-content:center;width:24px;flex-shrink:0;">
      <svg width="24" height="14" viewBox="0 0 24 14">
        <line x1="2" y1="7" x2="17" y2="7" stroke="${color}" stroke-width="1.8"/>
        <polygon points="15,3 23,7 15,11" fill="${color}"/>
      </svg>
    </div>`;

  const body = `
  <div class="h1">Isolated edits. Verified proof before branch apply.</div>
  <div class="sub">Every coding episode runs inside a dedicated Git worktree with CapScope boundaries, pre-edit snapshots, native tests, and precision review</div>
  <div class="rule" style="margin:18px 0 18px;"></div>

  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
    <div style="display:flex;justify-content:center;margin-bottom:10px;">
      <span class="mono" style="font-size:11px;font-weight:600;color:${c.accent};background:${c.accentSoft};border:1px solid ${c.accentBorder};border-radius:6px;padding:4px 12px;">
        TRUST BOUNDARY &middot; ISOLATED GIT WORKTREE + CAPSCOPE + SECRET-SCRUBBED SANDBOX (STEPS 02&ndash;04)
      </span>
    </div>

    <div style="display:flex;align-items:stretch;">
      ${step('01', 'Compile Context', 'Turn-1 Spec Pack', 'Stage discovery skills', 'Lessons & AGENTS.md', 'base')}
      ${arrow(c.ink2)}
      ${step('02', 'Edit & Snapshot', 'Anchored file edits', 'Instant AST / go vet', 'Pre-edit Git rewind ref', 'accent')}
      ${arrow(c.accent)}
      ${step('03', 'Test & Mutate', 'Native test suite', 'Diff-scoped mutations', 'Hard USD & turn caps', 'accent')}
      ${arrow(c.accent)}
      ${step('04', 'Hygiene & Review', 'Diff hygiene audit', 'Multi-lens fresh review', 'Verdict bound to SHA', 'accent')}
      ${arrow(c.teal)}
      ${step('05', 'READY Packet', 'Diff & blast radius', 'Receipts & exact spend', 'fabric apply --branch', 'ready')}
    </div>
  </div>

  <div class="rule" style="margin:18px 0 12px;"></div>
  <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
    <span style="color:${c.ink2};"><strong style="color:${c.ink};">Self-healing repair loop:</strong> Failed tests or review activate stage-matched <span class="mono" style="color:${c.accent};">repair</span> / <span class="mono" style="color:${c.accent};">systematic-debugging</span> skills back into Step 02</span>
    <span class="mono" style="color:${c.teal};font-weight:600;">fabric rewind --to &lt;step&gt;</span>
  </div>`;

  return pageShell(theme, 1200, 470, body);
}

// =========================================================================
// Main
// =========================================================================
await ensureBrandIcons();

for (const theme of ['dark', 'light']) {
  fs.writeFileSync(path.join(OUT_DIR, `fabric-mark-${theme}.svg`), fabricWeaveSvg(theme, 120) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, `readme-header-${theme}.svg`), fabricHeaderLockupSvg(theme), 'utf8');
  renderPng(buildHeroBanner(theme), path.join(OUT_DIR, `hero-banner-${theme}.png`), 1200, 716);
  renderPng(buildArchitecture(theme), path.join(OUT_DIR, `architecture-${theme}.png`), 1200, 600);
  renderPng(buildContextCompiler(theme), path.join(OUT_DIR, `context-compiler-${theme}.png`), 1200, 540);
  renderPng(buildRuntimeLoop(theme), path.join(OUT_DIR, `runtime-loop-${theme}.png`), 1200, 470);
  console.log(`Generated Shear-grade ${theme} visuals for Fabric`);
}

if (fs.existsSync(TMP_HTML)) fs.unlinkSync(TMP_HTML);
console.log('ALL FABRIC VISUALS COMPLETE');
