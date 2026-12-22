#!/usr/bin/env node
/**
 * Zero-dependency architectural SVG generator for github.com/bug-origin.
 * Calibrated to Mason UI's Honed Basalt (dark) & Warm Alabaster Porcelain (light) palette.
 *
 * Runs with Node.js 20+ built-in fetch. No npm packages required.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(__dirname);
const ASSETS_DIR = join(ROOT, 'assets');

const USERNAME = process.env.GITHUB_USERNAME || 'bug-origin';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

// ---------------------------------------------------------------------------
// 1. Calibrated Mason UI Dual-Mode Palette (Honed Basalt & Alabaster Porcelain)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    mode: 'dark',
    plateTop: '#24262c',
    plateMid: '#1a1c21',
    plateBot: '#131418',
    topGlow: 'rgba(255,255,255,0.065)',
    lip0: '#535762',
    lip1: '#31343d',
    lip2: '#1d1f25',
    lip3: '#0d0e12',
    innerEdge: 'rgba(255,255,255,0.11)',
    wellTop: '#101115',
    wellBot: '#16181d',
    wellBorderTop: 'rgba(0,0,0,0.68)',
    wellBorderBot: 'rgba(255,255,255,0.09)',
    wellStroke: 'rgba(255,255,255,0.075)',
    subTileTop: '#292b32',
    subTileBot: '#1f2127',
    subTileStroke: 'rgba(255,255,255,0.09)',
    ink: '#f3f4f6',
    body: '#c8ccd5',
    muted: '#8d929e',
    micro: '#636874',
    divider: 'rgba(255,255,255,0.085)',
    tick: 'rgba(255,255,255,0.22)',
    blueprint: 'rgba(255,255,255,0.055)',
    ctaTop: '#f5f6f8',
    ctaBot: '#dce0e6',
    ctaInk: '#141518',
    ctaStroke: 'rgba(255,255,255,0.65)',
    emerald: '#10b981',
    emeraldGlow: '#2fd099',
    // 5-level architectural stone elevation for 52-week matrix
    levels: ['#1b1e25', '#313540', '#565c6b', '#969cab', '#eef0f4'],
    levelStroke: 'rgba(255,255,255,0.065)',
    // Monochrome calibrated stone shades for language bar
    langShades: ['#f3f4f6', '#a8adb9', '#6e7380', '#484c56', '#33363f', '#24272f'],
    barSep: '#131418',
  },
  light: {
    mode: 'light',
    plateTop: '#fcfbf9',
    plateMid: '#f5f4f0',
    plateBot: '#eceae4',
    topGlow: 'rgba(255,255,255,0.92)',
    lip0: '#ffffff',
    lip1: '#e6e4dd',
    lip2: '#d5d2ca',
    lip3: '#bfbcb4',
    innerEdge: 'rgba(255,255,255,0.95)',
    wellTop: '#e7e6e1',
    wellBot: '#f0efe9',
    wellBorderTop: 'rgba(24,23,20,0.12)',
    wellBorderBot: 'rgba(255,255,255,0.92)',
    wellStroke: '#d6d4cd',
    subTileTop: '#ffffff',
    subTileBot: '#f6f5f1',
    subTileStroke: '#dddbd4',
    ink: '#141518',
    body: '#3a3d45',
    muted: '#666a73',
    micro: '#8f939d',
    divider: '#e0dfd9',
    tick: 'rgba(20,21,24,0.22)',
    blueprint: 'rgba(20,21,24,0.055)',
    ctaTop: '#32343b',
    ctaBot: '#1a1c21',
    ctaInk: '#f4f5f7',
    ctaStroke: '#141518',
    emerald: '#0a8560',
    emeraldGlow: '#10b981',
    // 5-level architectural stone elevation for 52-week matrix
    levels: ['#e5e4de', '#c4c6ca', '#8d919b', '#4d5059', '#181a1f'],
    levelStroke: 'rgba(20,21,24,0.05)',
    // Monochrome calibrated stone shades for language bar
    langShades: ['#181a1f', '#4e525c', '#7c808b', '#a8acb5', '#c8cbd2', '#dcdee3'],
    barSep: '#f5f4f0',
  },
};

const FONT_SANS =
  "ui-sans-serif, -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_MONO =
  "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

// ---------------------------------------------------------------------------
// 2. Curated Flagship Open-Source Projects (enriched with live GitHub data)
// ---------------------------------------------------------------------------
const SHOWCASE_PROJECTS = [
  {
    slug: 'holdv',
    repo: 'HoldV',
    index: '01',
    category: 'MACOS UTILITY',
    title: 'HoldV',
    line1: 'Tap ⌘V to paste, hold ⌘V for clipboard history.',
    line2: 'Notch Island, Vision OCR & cutout — 100% offline.',
    pills: ['Swift 6', '3.1 MB', '0 Deps'],
    site: 'holdv.app',
  },
  {
    slug: 'botcove',
    repo: 'botcove',
    index: '02',
    category: 'MULTI-AGENT',
    title: 'Botcove',
    line1: 'Pull local AI agents (Codex CLI, Claude Code)',
    line2: 'into one local-first desktop group chat.',
    pills: ['TypeScript', 'Tauri', 'Local-First'],
    site: '',
  },
  {
    slug: 'clearoffice',
    repo: 'clearoffice',
    index: '03',
    category: 'OFFICE SUITE',
    title: 'ClearOffice',
    line1: 'Ultra-lightweight (~5 MB) Word, Excel & Slides',
    line2: 'desktop suite with Rust OOXML & AI Copilot.',
    pills: ['Tauri 2', 'React 19', 'Rust'],
    site: '',
  },
  {
    slug: 'mason-ui',
    repo: 'mason-ui',
    index: '04',
    category: 'DESIGN SYSTEM',
    title: 'Mason UI',
    line1: 'Hand-polished black & white architectural stone',
    line2: 'design system for Web (WebGL) & Apple (Metal).',
    pills: ['React · WebGL', 'SwiftUI · Metal'],
    site: '',
  },
  {
    slug: 'snap4',
    repo: 'Snap4',
    index: '05',
    category: 'SCREEN STUDIO',
    title: 'Snap4',
    line1: '100% native Swift 6 macOS screenshot, vector',
    line2: 'annotation & GPU screen recording studio.',
    pills: ['Swift 6', '< 5 MB', '0 Deps'],
    site: '',
  },
  {
    slug: 'ios-agent-renderer',
    repo: 'iOSAgentRenderer',
    index: '06',
    category: 'APPLE AI UI',
    title: 'iOSAgentRenderer',
    line1: 'Render interactive, JSON-driven AI agent cards',
    line2: 'natively with SwiftUI on Apple platforms.',
    pills: ['Swift 6', 'SwiftUI', 'GenUI'],
    site: '',
  },
];

// ---------------------------------------------------------------------------
// 3. GitHub GraphQL Data Fetcher (Public Data Only)
// ---------------------------------------------------------------------------
const GRAPHQL_QUERY = `
query ($login: String!) {
  user(login: $login) {
    name
    login
    createdAt
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        isFork
        isArchived
        stargazerCount
        forkCount
        pushedAt
        primaryLanguage { name }
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name }
          }
        }
        releases(first: 1, orderBy: { field: CREATED_AT, direction: DESC }) {
          nodes { tagName }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalRepositoryContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
  }
}
`;

async function fetchGitHubData() {
  if (!TOKEN) {
    throw new Error('GITHUB_TOKEN or GH_TOKEN environment variable is required.');
  }

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': `${USERNAME}-profile-generator`,
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login: USERNAME },
    }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data.user;
  const allPublicRepos = user.repositories.nodes;
  const ownPublicRepos = allPublicRepos.filter(
    (r) => !r.isFork && r.name.toLowerCase() !== USERNAME.toLowerCase(),
  );

  // Map repo metadata for showcase cards
  const repoMap = new Map();
  for (const r of allPublicRepos) {
    repoMap.set(r.name, {
      stars: r.stargazerCount,
      forks: r.forkCount,
      release: r.releases?.nodes?.[0]?.tagName || '',
      pushedAt: r.pushedAt,
      primaryLanguage: r.primaryLanguage?.name || '',
    });
  }

  // Aggregate language bytes across own public repos (excluding profile repo)
  const langBytes = new Map();
  for (const r of ownPublicRepos) {
    for (const edge of r.languages?.edges || []) {
      const name = edge.node.name;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const sortedLangs = [...langBytes.entries()]
    .map(([name, size]) => ({ name, size, pct: (size / totalBytes) * 100 }))
    .sort((a, b) => b.size - a.size);

  // Keep top 5 + combine remainder into "Other" if > 0.2%
  let languages = sortedLangs.slice(0, 5);
  const remainder = sortedLangs.slice(5);
  if (remainder.length > 0) {
    const otherSize = remainder.reduce((acc, item) => acc + item.size, 0);
    const otherPct = (otherSize / totalBytes) * 100;
    if (otherPct >= 0.2) {
      const hasMetal = remainder.some((x) => x.name === 'Metal');
      languages.push({
        name: hasMetal ? 'Metal & More' : 'Other',
        size: otherSize,
        pct: otherPct,
      });
    }
  }

  const totalStars = ownPublicRepos.reduce((sum, r) => sum + r.stargazerCount, 0);
  const cc = user.contributionsCollection;
  const cal = cc.contributionCalendar;
  const weeks = (cal.weeks || []).slice(-52);

  return {
    name: user.name || 'Old Ma',
    login: user.login || USERNAME,
    sinceYear: (user.createdAt || '2017').slice(0, 4),
    publicRepoCount: user.repositories.totalCount,
    ownPublicRepoCount: ownPublicRepos.length,
    totalStars,
    totalContributions: cal.totalContributions,
    commits: cc.totalCommitContributions,
    prs: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
    languages,
    weeks,
    repoMap,
    syncedDate: new Date().toISOString().slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// 4. SVG Helpers
// ---------------------------------------------------------------------------
function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Approximate width in px for crisp monospace pill sizing */
function estimatePillWidth(label, charWidth = 6.7, padX = 18) {
  return Math.round(label.length * charWidth + padX);
}

/** Standard Mason UI chamfered stone plate defs + outer frame (with optional xOffset) */
function plateShell(t, id, w, h, rx = 16, xOffset = 0) {
  const defs = `
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.plateTop}"/>
      <stop offset="52%" stop-color="${t.plateMid}"/>
      <stop offset="100%" stop-color="${t.plateBot}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="50%" cy="0%" r="72%" fx="50%" fy="0%">
      <stop offset="0%" stop-color="${t.topGlow}"/>
      <stop offset="68%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
    <linearGradient id="${id}-lip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.lip0}"/>
      <stop offset="28%" stop-color="${t.lip1}"/>
      <stop offset="76%" stop-color="${t.lip2}"/>
      <stop offset="100%" stop-color="${t.lip3}"/>
    </linearGradient>
    <linearGradient id="${id}-well" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.wellTop}"/>
      <stop offset="100%" stop-color="${t.wellBot}"/>
    </linearGradient>
    <linearGradient id="${id}-cta" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.ctaTop}"/>
      <stop offset="100%" stop-color="${t.ctaBot}"/>
    </linearGradient>
    <linearGradient id="${id}-sub" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.subTileTop}"/>
      <stop offset="100%" stop-color="${t.subTileBot}"/>
    </linearGradient>
  `;

  const frame = `
    <rect x="${xOffset + 0.75}" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="${rx}" fill="url(#${id}-bg)" stroke="url(#${id}-lip)" stroke-width="1.5"/>
    <rect x="${xOffset + 1.5}" y="1.5" width="${w - 3}" height="${h - 3}" rx="${rx - 0.75}" fill="url(#${id}-glow)"/>
    <line x1="${xOffset + rx + 4}" y1="2.25" x2="${xOffset + w - rx - 4}" y2="2.25" stroke="${t.innerEdge}" stroke-width="1"/>
  `;

  return { defs, frame };
}

/** Crisp vector north-east arrow (avoids cross-OS monospace glyph drift) */
function arrowNE(x, y, color, size = 7, strokeWidth = 1.35) {
  return `<path d="M${x} ${y + size} L${x + size} ${y} M${x + 1.8} ${y} H${x + size} V${y + size - 1.8}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Architectural hairline registration crosshair */
function crosshair(x, y, color) {
  return `<g stroke="${color}" stroke-width="1" stroke-linecap="square">
    <line x1="${x - 4}" y1="${y}" x2="${x + 4}" y2="${y}"/>
    <line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}"/>
  </g>`;
}

// Authentic BE LESS stencil wordmark paths (from beless.ai, viewBox 0 0 1000 224)
const BELESS_PATHS = `
  <path d="M 41 30 H 112 C 145 30 166 50 166 78 C 166 82 165.5 85.5 165 89 H 144 C 144.5 85.5 145 82 145 78 C 145 61 132 51 112 51 H 41 V 30 Z"/>
  <path d="M 41 104 H 115 C 151 104 174 124 174 152 C 174 180 151 200 115 200 H 41 V 148 H 62 V 179 H 115 C 138 179 153 168 153 152 C 153 136 138 125 115 125 H 41 V 104 Z"/>
  <rect x="214" y="30" width="105" height="21"/>
  <path d="M 214 104 H 319 V 125 H 235 V 179 H 321 V 200 H 214 V 104 Z"/>
  <polygon points="431,32 452,32 452,166 431,192"/>
  <polygon points="460,179 536,179 536,200 442,200"/>
  <rect x="568" y="30" width="105" height="21"/>
  <path d="M 568 104 H 673 V 125 H 589 V 179 H 675 V 200 H 568 V 104 Z"/>
  <path d="M 808 55 L 791 70 C 781 56 768 48 752 48 C 734 48 728 60 728 73 C 728 81 730 88 734 94 L 710 92 C 708 86 707 79 707 72 C 707 45 725 27 753 27 C 777 27 796 38 808 55 Z"/>
  <path d="M 741 109 C 756 112 773 116 786 122 C 804 130 813 143 813 161 C 813 187 791 203 756 203 C 728 203 707 190 695 169 L 714 156 C 724 173 739 182 757 182 C 779 182 792 173 792 160 C 792 149 784 141 768 134 C 758 129 749 121 741 109 Z"/>
  <g transform="translate(148, 0)">
    <path d="M 808 55 L 791 70 C 781 56 768 48 752 48 C 734 48 728 60 728 73 C 728 81 730 88 734 94 L 710 92 C 708 86 707 79 707 72 C 707 45 725 27 753 27 C 777 27 796 38 808 55 Z"/>
    <path d="M 741 109 C 756 112 773 116 786 122 C 804 130 813 143 813 161 C 813 187 791 203 756 203 C 728 203 707 190 695 169 L 714 156 C 724 173 739 182 757 182 C 779 182 792 173 792 160 C 792 149 784 141 768 134 C 758 129 749 121 741 109 Z"/>
  </g>
`;

// ---------------------------------------------------------------------------
// 5. Renderers
// ---------------------------------------------------------------------------

/** A. Architectural Hero Monolith (880 x 268) */
function renderHero(t, data) {
  const W = 880;
  const H = 268;
  const id = `hero-${t.mode}`;
  const { defs, frame } = plateShell(t, id, W, H, 18);

  // Subtle architectural stone elevation blueprint lines on the right side
  const blueprint = `
    <g stroke="${t.blueprint}" stroke-width="1" fill="none">
      <rect x="676" y="76" width="166" height="114" rx="12"/>
      <rect x="690" y="90" width="138" height="86" rx="8"/>
      <rect x="704" y="104" width="110" height="58" rx="5"/>
      <line x1="658" y1="133" x2="858" y2="133"/>
      <line x1="759" y1="62" x2="759" y2="202"/>
    </g>
    <!-- Precision monochrome stone monolith emblem -->
    <g transform="translate(759, 133)">
      <polygon points="0,-28 28,-14 0,0 -28,-14" fill="${t.mode === 'dark' ? '#363943' : '#ffffff'}" stroke="${t.muted}" stroke-opacity="0.45" stroke-width="1"/>
      <polygon points="-28,-14 0,0 0,28 -28,14" fill="${t.mode === 'dark' ? '#1f2128' : '#e6e4dd'}" stroke="${t.muted}" stroke-opacity="0.35" stroke-width="1"/>
      <polygon points="28,-14 0,0 0,28 28,14" fill="${t.mode === 'dark' ? '#14161b' : '#d2d0c8'}" stroke="${t.muted}" stroke-opacity="0.35" stroke-width="1"/>
    </g>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Old Ma (@bug-origin) — Be Less, Doing more">
  <defs>
    ${defs}
    <radialGradient id="${id}-led" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.emeraldGlow}" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="${t.emerald}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    .pulse { animation: ledPulse 4.2s ease-in-out infinite; }
    @keyframes ledPulse {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.35; }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse { animation: none; opacity: 0.9; }
    }
  </style>

  ${frame}
  ${blueprint}

  <!-- Subtle architectural registration marks -->
  ${crosshair(20, 20, t.tick)}
  ${crosshair(W - 20, 20, t.tick)}
  ${crosshair(20, H - 20, t.tick)}
  ${crosshair(W - 20, H - 20, t.tick)}

  <!-- Top Hardware Telemetry Bar -->
  <circle cx="42" cy="34" r="9" fill="url(#${id}-led)" class="pulse"/>
  <circle cx="42" cy="34" r="3.4" fill="${t.emerald}"/>
  <text x="56" y="38" fill="${t.ink}" font-family="${FONT_MONO}" font-size="11" font-weight="600" letter-spacing="1.6">${esc(data.name.toUpperCase())}  /  @${esc(data.login.toUpperCase())}</text>

  <text x="${W - 38}" y="38" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="10.5" font-weight="500" letter-spacing="1.4">BIO: "LAZY PERSON"  ·  EST. ${esc(data.sinceYear)}</text>
  <line x1="38" y1="54" x2="${W - 38}" y2="54" stroke="${t.divider}" stroke-width="1"/>

  <!-- Authentic BE LESS Stencil Wordmark + Doing more. -->
  <g transform="translate(38, 78) scale(0.265) translate(-41, -27)" fill="${t.ink}">
    ${BELESS_PATHS}
  </g>
  <line x1="306" y1="81" x2="306" y2="122" stroke="${t.divider}" stroke-width="1.25"/>
  <text x="326" y="112" fill="${t.muted}" font-family="${FONT_SANS}" font-size="25" font-weight="300" letter-spacing="-0.3">Doing more.</text>

  <!-- Ironic Minimalist Manifesto -->
  <text x="38" y="156" fill="${t.body}" font-family="${FONT_SANS}" font-size="14.5" font-weight="400">Too lazy for bloated software — so I craft 3 MB native macOS tools,</text>
  <text x="38" y="178" fill="${t.body}" font-family="${FONT_SANS}" font-size="14.5" font-weight="400">monochrome stone interfaces, and let local AI agents do the rest.</text>

  <!-- Bottom Carved Hardware Channel -->
  <rect x="38" y="204" width="${W - 76}" height="38" rx="10" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="1"/>
  <line x1="48" y1="204.75" x2="${W - 48}" y2="204.75" stroke="${t.wellBorderTop}" stroke-width="1"/>
  <line x1="48" y1="241.5" x2="${W - 48}" y2="241.5" stroke="${t.wellBorderBot}" stroke-width="1"/>

  <text x="56" y="227" fill="${t.muted}" font-family="${FONT_MONO}" font-size="11" font-weight="500" letter-spacing="0.8"><tspan fill="${t.micro}">01</tspan> SWIFT 6 · MACOS</text>
  <text x="228" y="227" fill="${t.muted}" font-family="${FONT_MONO}" font-size="11" font-weight="500" letter-spacing="0.8"><tspan fill="${t.micro}">02</tspan> TAURI · RUST</text>
  <text x="382" y="227" fill="${t.muted}" font-family="${FONT_MONO}" font-size="11" font-weight="500" letter-spacing="0.8"><tspan fill="${t.micro}">03</tspan> LOCAL-FIRST AI</text>
  <text x="556" y="227" fill="${t.muted}" font-family="${FONT_MONO}" font-size="11" font-weight="500" letter-spacing="0.8"><tspan fill="${t.micro}">04</tspan> ZERO BLOAT</text>

  <!-- Signature Extruded Contrast Pill -->
  <rect x="${W - 152}" y="210" width="106" height="26" rx="7" fill="url(#${id}-cta)" stroke="${t.ctaStroke}" stroke-width="0.75"/>
  <text x="${W - 105}" y="227" text-anchor="middle" fill="${t.ctaInk}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="0.9">BELESS.AI</text>
  ${arrowNE(W - 63, 219.5, t.ctaInk, 6.5, 1.4)}
</svg>
`;
}

/** B. Individual Clickable Architectural Project Card (440 x 168 with 8px inner gutter) */
function renderProjectCard(t, project, liveMeta, side = 'left') {
  const CANVAS_W = 440;
  const W = 432;
  const H = 168;
  const xOff = side === 'right' ? 8 : 0;
  const id = `card-${project.slug}-${t.mode}`;
  const { defs, frame } = plateShell(t, id, W, H, 14, xOff);

  const release = liveMeta?.release || '';
  const stars = liveMeta?.stars || 0;

  // Build compact right-side telemetry badges (live release + stars if > 0)
  const badges = [];
  if (release) badges.push({ label: release, accent: true });
  if (stars > 0) badges.push({ label: `★ ${stars}`, accent: false });
  if (badges.length === 0) badges.push({ label: 'MIT', accent: false });

  let badgeSvg = '';
  let rightCursor = xOff + W - 20;
  for (let i = badges.length - 1; i >= 0; i--) {
    const b = badges[i];
    const bw = estimatePillWidth(b.label, 6.4, 16);
    const bx = rightCursor - bw;
    if (b.accent) {
      badgeSvg += `
        <rect x="${bx}" y="17" width="${bw}" height="21" rx="6" fill="url(#${id}-cta)" stroke="${t.ctaStroke}" stroke-width="0.6"/>
        <text x="${bx + bw / 2}" y="31" text-anchor="middle" fill="${t.ctaInk}" font-family="${FONT_MONO}" font-size="10" font-weight="600">${esc(b.label)}</text>
      `;
    } else {
      badgeSvg += `
        <rect x="${bx}" y="17" width="${bw}" height="21" rx="6" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="1"/>
        <text x="${bx + bw / 2}" y="31" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10" font-weight="500">${esc(b.label)}</text>
      `;
    }
    rightCursor = bx - 6;
  }

  // Bottom carved spec pills
  let pillSvg = '';
  let px = xOff + 22;
  for (const pill of project.pills) {
    const pw = estimatePillWidth(pill, 6.3, 18);
    pillSvg += `
      <rect x="${px}" y="126" width="${pw}" height="23" rx="6" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="1"/>
      <text x="${px + pw / 2}" y="141" text-anchor="middle" fill="${t.muted}" font-family="${FONT_MONO}" font-size="10" font-weight="500">${esc(pill)}</text>
    `;
    px += pw + 7;
  }

  const siteLabel = project.site
    ? `<text x="${xOff + W - 34}" y="141" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="10" font-weight="500">${esc(project.site)}</text>${arrowNE(xOff + W - 29, 134, t.muted, 6.5, 1.25)}`
    : arrowNE(xOff + W - 29, 134, t.micro, 7, 1.3);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${H}" width="${CANVAS_W}" height="${H}" role="img" aria-label="${esc(project.title)} — ${esc(project.line1)}">
  <defs>${defs}</defs>
  ${frame}

  <!-- Top Index & Category -->
  <text x="${xOff + 22}" y="31" fill="${t.micro}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="1.2">${esc(project.index)}  /  <tspan fill="${t.muted}">${esc(project.category)}</tspan></text>
  ${badgeSvg}

  <line x1="${xOff + 22}" y1="45" x2="${xOff + W - 22}" y2="45" stroke="${t.divider}" stroke-width="1"/>

  <!-- Project Title -->
  <text x="${xOff + 22}" y="72" fill="${t.ink}" font-family="${FONT_SANS}" font-size="19" font-weight="650" letter-spacing="-0.35">${esc(project.title)}</text>

  <!-- Concise 2-Line Description -->
  <text x="${xOff + 22}" y="94" fill="${t.body}" font-family="${FONT_SANS}" font-size="12.5" font-weight="400">${esc(project.line1)}</text>
  <text x="${xOff + 22}" y="112" fill="${t.body}" font-family="${FONT_SANS}" font-size="12.5" font-weight="400">${esc(project.line2)}</text>

  <!-- Bottom Carved Spec Pills -->
  ${pillSvg}
  ${siteLabel}
</svg>
`;
}

/** C. Craft & Focus 3-Pillar Architectural Strip (880 x 176) */
function renderStack(t) {
  const W = 880;
  const H = 176;
  const id = `stack-${t.mode}`;
  const { defs, frame } = plateShell(t, id, W, H, 16);

  const pillars = [
    {
      idx: '01',
      tag: 'APPLE NATIVE',
      title: 'Sub-5 MB Craft',
      desc1: 'Pure native macOS & iOS apps',
      desc2: 'with zero third-party bloat.',
      tech1: 'Swift 6 · SwiftUI · AppKit',
      tech2: 'Metal · Vision · ScreenCaptureKit',
    },
    {
      idx: '02',
      tag: 'LOCAL-FIRST DESKTOP',
      title: 'Fast & Offline',
      desc1: 'Lightweight desktop engines that',
      desc2: 'respect memory and privacy.',
      tech1: 'Tauri 2 · Rust · TypeScript',
      tech2: 'React 19 · SQLite · WebGL',
    },
    {
      idx: '03',
      tag: 'AI & DESIGN SYSTEMS',
      title: 'Agentic Surfaces',
      desc1: 'Multi-agent collaboration meets',
      desc2: 'tactile monochrome stone UI.',
      tech1: 'Codex CLI · Claude Code · MCP',
      tech2: 'Mason UI · GenUI · Tokens',
    },
  ];

  const colW = W / 3;
  let colsSvg = '';

  pillars.forEach((p, i) => {
    const x0 = Math.round(i * colW);
    const padX = 28;
    const x = x0 + padX;
    if (i > 0) {
      colsSvg += `<line x1="${x0}" y1="22" x2="${x0}" y2="${H - 22}" stroke="${t.divider}" stroke-width="1"/>`;
    }
    colsSvg += `
      <text x="${x}" y="35" fill="${t.micro}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="1.2">${esc(p.idx)} / <tspan fill="${t.muted}">${esc(p.tag)}</tspan></text>
      <text x="${x}" y="61" fill="${t.ink}" font-family="${FONT_SANS}" font-size="16.5" font-weight="650" letter-spacing="-0.25">${esc(p.title)}</text>
      <text x="${x}" y="83" fill="${t.body}" font-family="${FONT_SANS}" font-size="12.5">${esc(p.desc1)}</text>
      <text x="${x}" y="100" fill="${t.body}" font-family="${FONT_SANS}" font-size="12.5">${esc(p.desc2)}</text>

      <rect x="${x}" y="114" width="${Math.round(colW - padX * 2)}" height="42" rx="8" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="1"/>
      <text x="${x + 11}" y="131" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10.2" font-weight="500">${esc(p.tech1)}</text>
      <text x="${x + 11}" y="147" fill="${t.muted}" font-family="${FONT_MONO}" font-size="10" font-weight="400">${esc(p.tech2)}</text>
    `;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Engineering Focus — Apple Native, Local-First Desktop, AI and Design Systems">
  <defs>${defs}</defs>
  ${frame}
  ${colsSvg}
</svg>
`;
}

/** D. Live Telemetry & 52-Week Contribution Stone Matrix (880 x 296) */
function renderStats(t, data) {
  const W = 880;
  const H = 296;
  const id = `stats-${t.mode}`;
  const { defs, frame } = plateShell(t, id, W, H, 16);

  // 4 Carved Metric Wells (2x2 on left: x=28..426)
  const metrics = [
    {
      label: 'CONTRIBUTIONS · 1Y',
      value: data.totalContributions.toLocaleString('en-US'),
      sub: `${data.commits} commits · ${data.prs} PRs`,
    },
    {
      label: 'PUBLIC REPOS',
      value: data.publicRepoCount.toLocaleString('en-US'),
      sub: `${data.ownPublicRepoCount} original · public`,
    },
    {
      label: 'STARS EARNED',
      value: data.totalStars.toLocaleString('en-US'),
      sub: 'across original repos',
    },
    {
      label: 'BUILDING SINCE',
      value: data.sinceYear,
      sub: `${new Date().getUTCFullYear() - Number(data.sinceYear)} yrs on GitHub`,
    },
  ];

  let metricsSvg = '';
  metrics.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mx = 28 + col * 202;
    const my = 62 + row * 50;
    metricsSvg += `
      <rect x="${mx}" y="${my}" width="194" height="42" rx="8" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="1"/>
      <text x="${mx + 12}" y="${my + 16}" fill="${t.micro}" font-family="${FONT_MONO}" font-size="9" font-weight="600" letter-spacing="0.9">${esc(m.label)}</text>
      <text x="${mx + 12}" y="${my + 33}" fill="${t.muted}" font-family="${FONT_SANS}" font-size="10">${esc(m.sub)}</text>
      <text x="${mx + 182}" y="${my + 29}" text-anchor="end" fill="${t.ink}" font-family="${FONT_MONO}" font-size="17.5" font-weight="700">${esc(m.value)}</text>
    `;
  });

  // Right Panel: Language Mix Bar + 2x3 Legend (x=456..852)
  const barX = 456;
  const barY = 82;
  const barW = 396;
  const barH = 12;

  let barSegments = '';
  let segX = barX;
  const totalPct = data.languages.reduce((a, b) => a + b.pct, 0) || 100;

  data.languages.forEach((lang, idx) => {
    const isLast = idx === data.languages.length - 1;
    const segW = isLast
      ? Math.max(0, barX + barW - segX)
      : Math.max(3, Math.round((lang.pct / totalPct) * barW));
    const fill = t.langShades[idx % t.langShades.length];
    barSegments += `<rect x="${segX}" y="${barY}" width="${segW}" height="${barH}" fill="${fill}"/>`;
    if (!isLast && segW > 3) {
      barSegments += `<rect x="${segX + segW - 1.5}" y="${barY}" width="1.5" height="${barH}" fill="${t.barSep}"/>`;
    }
    segX += segW;
  });

  let legendSvg = '';
  data.languages.slice(0, 6).forEach((lang, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const lx = barX + col * 135;
    const ly = 114 + row * 30;
    const fill = t.langShades[idx % t.langShades.length];
    legendSvg += `
      <rect x="${lx}" y="${ly - 8}" width="8" height="8" rx="2" fill="${fill}" stroke="${t.levelStroke}" stroke-width="0.75"/>
      <text x="${lx + 14}" y="${ly}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="11.5" font-weight="500">${esc(lang.name)}</text>
      <text x="${lx + 14}" y="${ly + 13}" fill="${t.muted}" font-family="${FONT_MONO}" font-size="9.5">${lang.pct.toFixed(1)}%</text>
    `;
  });

  // Bottom Section: 52-Week Monochrome Architectural Stone Contribution Matrix
  // Aligned flush to exact inner rails: x=28 to x=852 (width = 824px)
  const allCounts = data.weeks
    .flatMap((w) => w.contributionDays.map((d) => d.contributionCount))
    .filter((c) => c > 0);
  const maxCount = Math.max(...allCounts, 1);

  function countToLevel(count) {
    if (count <= 0) return 0;
    const ratio = count / maxCount;
    if (ratio <= 0.18) return 1;
    if (ratio <= 0.42) return 2;
    if (ratio <= 0.72) return 3;
    return 4;
  }

  const numWeeks = data.weeks.length || 52;
  const targetGridW = 824;
  const gapX = 3.6;
  const cellW = (targetGridW - (numWeeks - 1) * gapX) / numWeeks;
  const cellH = 8.0;
  const gapY = 2.6;
  const startX = 28;
  const startY = 202;

  let matrixSvg = '';
  data.weeks.forEach((week, wi) => {
    const cx = (startX + wi * (cellW + gapX)).toFixed(2);
    week.contributionDays.forEach((day, di) => {
      const cy = (startY + di * (cellH + gapY)).toFixed(2);
      const lvl = countToLevel(day.contributionCount);
      matrixSvg += `<rect x="${cx}" y="${cy}" width="${cellW.toFixed(2)}" height="${cellH}" rx="2" fill="${t.levels[lvl]}" stroke="${t.levelStroke}" stroke-width="0.6"/>`;
    });
  });

  // Mini 5-step stone legend flush right with x=852
  let scaleLegend = `<text x="${W - 134}" y="191" text-anchor="end" fill="${t.micro}" font-family="${FONT_MONO}" font-size="9.5" letter-spacing="0.8">LESS</text>`;
  for (let i = 0; i < 5; i++) {
    scaleLegend += `<rect x="${W - 126 + i * 13}" y="183" width="9.5" height="9.5" rx="2" fill="${t.levels[i]}" stroke="${t.levelStroke}" stroke-width="0.6"/>`;
  }
  scaleLegend += `<text x="${W - 28}" y="191" text-anchor="end" fill="${t.micro}" font-family="${FONT_MONO}" font-size="9.5" letter-spacing="0.8">MORE</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Live GitHub Telemetry for @${esc(data.login)}">
  <defs>
    ${defs}
    <clipPath id="${id}-bar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="6"/>
    </clipPath>
  </defs>

  ${frame}

  <!-- Header -->
  <circle cx="34" cy="29" r="3" fill="${t.emerald}"/>
  <text x="45" y="33" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.4">LIVE TELEMETRY  ·  PUBLIC ACTIVITY</text>
  <text x="${W - 28}" y="33" text-anchor="end" fill="${t.micro}" font-family="${FONT_MONO}" font-size="10" letter-spacing="1">AUTO-SYNCED ${esc(data.syncedDate)} UTC</text>
  <line x1="28" y1="47" x2="${W - 28}" y2="47" stroke="${t.divider}" stroke-width="1"/>

  <!-- Left 2x2 Metric Wells -->
  ${metricsSvg}

  <!-- Vertical Split -->
  <line x1="440" y1="62" x2="440" y2="154" stroke="${t.divider}" stroke-width="1"/>

  <!-- Right Language Mix -->
  <text x="${barX}" y="72" fill="${t.micro}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="1.2">LANGUAGE MIX  ·  ORIGINAL PUBLIC REPOS</text>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="6" fill="url(#${id}-well)" stroke="${t.wellStroke}" stroke-width="0.75"/>
  <g clip-path="url(#${id}-bar-clip)">
    ${barSegments}
  </g>
  ${legendSvg}

  <!-- Divider before 52-Week Matrix -->
  <line x1="28" y1="170" x2="${W - 28}" y2="170" stroke="${t.divider}" stroke-width="1"/>

  <!-- 52-Week Contribution Stone Matrix -->
  <text x="28" y="191" fill="${t.micro}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="1.2">CONTRIBUTION CADENCE  ·  LAST ${numWeeks} WEEKS</text>
  ${scaleLegend}
  ${matrixSvg}
</svg>
`;
}

// ---------------------------------------------------------------------------
// 6. Main Entrypoint
// ---------------------------------------------------------------------------
async function main() {
  mkdirSync(ASSETS_DIR, { recursive: true });
  const data = await fetchGitHubData();

  for (const mode of ['dark', 'light']) {
    const t = THEMES[mode];
    writeFileSync(join(ASSETS_DIR, `hero-${mode}.svg`), renderHero(t, data), 'utf8');
    writeFileSync(join(ASSETS_DIR, `stack-${mode}.svg`), renderStack(t), 'utf8');
    writeFileSync(join(ASSETS_DIR, `stats-${mode}.svg`), renderStats(t, data), 'utf8');

    SHOWCASE_PROJECTS.forEach((project, idx) => {
      const liveMeta = data.repoMap.get(project.repo);
      const side = idx % 2 === 0 ? 'left' : 'right';
      writeFileSync(
        join(ASSETS_DIR, `card-${project.slug}-${mode}.svg`),
        renderProjectCard(t, project, liveMeta, side),
        'utf8',
      );
    });
  }

  console.log(
    `Generated 18 dual-theme architectural SVGs for @${data.login} ` +
      `(${data.totalContributions} contribs, ${data.publicRepoCount} public repos, ${data.totalStars} stars).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
