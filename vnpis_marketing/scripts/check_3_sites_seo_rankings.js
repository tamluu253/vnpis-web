#!/usr/bin/env node
/**
 * VNPIS 3-Website LIVE SEO Measurement, Rank Tracker & Weekly Email Reporter
 * Domains: vnpis.com | inanvnpis.com | cuuhodauin.com
 *
 * Pulls 100% REAL data from Google Search Console API:
 *  - 28-day & 7-day Clicks, Impressions, CTR, Average Position + Growth %
 *  - Focus keyword tracking ("pad printing", "máy in pad", "in tampon", "cứu hộ đầu in", etc.)
 *  - Week-over-Week rank delta vs previous saved snapshot
 *  - Top performing URLs & Sitemap status (errors/warnings/submitted)
 *  - Optional executive HTML email report to info@vnpis.com (--email)
 *
 * Usage:
 *   node vnpis_marketing/scripts/check_3_sites_seo_rankings.js [--email]
 */

const fs = require('fs');
const path = require('path');

const SEND_EMAIL = process.argv.includes('--email');
const ROOT = path.resolve(__dirname, '..', '..');
const VNPIS_WEB_DIR = path.join(ROOT, 'vnpis-web');
const REPORTS_DIR = path.join(ROOT, 'vnpis_marketing', 'seo_reports');
const SNAPSHOT_PATH = path.join(REPORTS_DIR, 'live_3_sites_gsc_snapshot.json');
const HISTORY_PATH = path.join(REPORTS_DIR, 'live_3_sites_gsc_history.json');
const MD_REPORT_PATH = path.join(REPORTS_DIR, 'live_weekly_seo_report.md');

const { google } = require(path.join(VNPIS_WEB_DIR, 'node_modules', 'googleapis'));

function resolveNodemailer() {
  try {
    return require('nodemailer');
  } catch {
    try {
      return require(path.join(VNPIS_WEB_DIR, 'node_modules', 'nodemailer'));
    } catch {
      return null;
    }
  }
}

function loadEnv(envPath) {
  const obj = {};
  if (!fs.existsSync(envPath)) return obj;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    obj[k] = v;
  }
  return obj;
}

const TARGET_SITES = [
  {
    name: 'vnpis.com',
    role: 'Thiết Bị, Mực & Giải Pháp B2B',
    candidates: ['https://vnpis.com/', 'sc-domain:vnpis.com', 'https://www.vnpis.com/'],
    focusRegex: /pad printing|máy in pad|may in pad|in tampon|máy in tampon|bản in tampon|in lua|muc cij|tij|cliche|silicone pad|do ga|jig/i,
    highlightFilter: 'pad',
  },
  {
    name: 'inanvnpis.com',
    role: 'Xưởng Gia Công In Ấn OEM/FDI',
    candidates: ['https://www.inanvnpis.com/', 'https://inanvnpis.com/', 'sc-domain:inanvnpis.com'],
    focusRegex: /in tampon|gia cong|gia công|in lua|in lụa|pad printing|xuong in|xưởng in|in logo|vnpis/i,
    highlightFilter: null,
  },
  {
    name: 'cuuhodauin.com',
    role: 'Phòng Lab Cứu Hộ & Phục Hồi Đầu In',
    candidates: ['https://www.cuuhodauin.com/', 'https://cuuhodauin.com/', 'sc-domain:cuuhodauin.com'],
    focusRegex: /dau in|đầu in|cuu ho|cứu hộ|ricoh|epson|brother|gtx|thong tac|phuc hoi|kyocera/i,
    highlightFilter: null,
  },
];

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

function fmtDeltaPct(cur, prev) {
  if (!prev && !cur) return '0%';
  if (!prev) return `+${cur} mới`;
  const pct = ((cur - prev) / prev) * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(0)}%`;
}

function fmtPosDelta(curPos, prevPos) {
  if (!curPos || !prevPos) return '—';
  // Lower position number = better rank
  const diff = prevPos - curPos;
  if (Math.abs(diff) < 0.1) return '0.0';
  return diff > 0 ? `▲ +${diff.toFixed(1)}` : `▼ ${diff.toFixed(1)}`;
}

async function fetchSiteData(sc, matched, target, windows) {
  const { start28, end, startPrev28, start7, startPrev7 } = windows;

  const [cur28Res, prev28Res, cur7Res, prev7Res, topQueriesRes, topPagesRes, sitemapsRes, padRes] =
    await Promise.all([
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: { startDate: fmtDate(start28), endDate: fmtDate(end) },
      }),
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: { startDate: fmtDate(startPrev28), endDate: fmtDate(start28) },
      }),
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: { startDate: fmtDate(start7), endDate: fmtDate(end) },
      }),
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: { startDate: fmtDate(startPrev7), endDate: fmtDate(start7) },
      }),
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: {
          startDate: fmtDate(start28),
          endDate: fmtDate(end),
          dimensions: ['query'],
          rowLimit: 100,
        },
      }),
      sc.searchanalytics.query({
        siteUrl: matched,
        requestBody: {
          startDate: fmtDate(start28),
          endDate: fmtDate(end),
          dimensions: ['page'],
          rowLimit: 10,
        },
      }),
      sc.sitemaps.list({ siteUrl: matched }).catch(() => ({ data: { sitemap: [] } })),
      target.highlightFilter
        ? sc.searchanalytics.query({
            siteUrl: matched,
            requestBody: {
              startDate: fmtDate(start28),
              endDate: fmtDate(end),
              dimensions: ['query', 'page'],
              dimensionFilterGroups: [
                { filters: [{ dimension: 'query', operator: 'contains', expression: target.highlightFilter }] },
              ],
              rowLimit: 25,
            },
          })
        : Promise.resolve({ data: { rows: [] } }),
    ]);

  const emptyRow = { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const cur28 = (cur28Res.data.rows && cur28Res.data.rows[0]) || emptyRow;
  const prev28 = (prev28Res.data.rows && prev28Res.data.rows[0]) || emptyRow;
  const cur7 = (cur7Res.data.rows && cur7Res.data.rows[0]) || emptyRow;
  const prev7 = (prev7Res.data.rows && prev7Res.data.rows[0]) || emptyRow;

  const queries = (topQueriesRes.data.rows || []).map((r) => ({
    query: r.keys[0],
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: r.ctr,
    position: r.position,
  }));

  // Sort focus queries by impressions desc so high-demand keywords surface first
  const focusQueries = queries
    .filter((r) => target.focusRegex.test(r.query))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 12);

  const topPages = (topPagesRes.data.rows || []).slice(0, 5).map((r) => ({
    page: r.keys[0],
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: r.ctr,
    position: r.position,
  }));

  const padKeywords = (padRes.data.rows || [])
    .map((r) => ({
      query: r.keys[0],
      page: r.keys[1],
      clicks: r.clicks,
      impressions: r.impressions,
      position: r.position,
    }))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 12);

  const sitemaps = (sitemapsRes.data.sitemap || []).map((sm) => {
    const webContent = (sm.contents || []).find((c) => c.type === 'web') || {};
    return {
      path: sm.path,
      lastSubmitted: sm.lastSubmitted,
      warnings: Number(sm.warnings || 0),
      errors: Number(sm.errors || 0),
      submittedUrls: Number(webContent.submitted || 0),
    };
  });

  return {
    name: target.name,
    role: target.role,
    connected: true,
    property: matched,
    current28d: cur28,
    previous28d: prev28,
    current7d: cur7,
    previous7d: prev7,
    sitemaps,
    focusQueries,
    topPages,
    padKeywords,
  };
}

function buildMarkdownReport(report, prevSnapshot) {
  const prevMap = new Map();
  if (prevSnapshot && Array.isArray(prevSnapshot.sites)) {
    for (const s of prevSnapshot.sites) prevMap.set(s.name, s);
  }

  const lines = [
    `# BÁO CÁO SEO THẬT (GOOGLE SEARCH CONSOLE LIVE) — 3 WEBSITE VNPIS`,
    `- **Ngày xuất báo cáo:** ${report.generatedAtVN}`,
    `- **Chu kỳ 28 ngày:** \`${report.period28d}\` (so với \`${report.periodPrev28d}\`)`,
    `- **Chu kỳ 7 ngày (tuần):** \`${report.period7d}\` (so với \`${report.periodPrev7d}\`)`,
    ``,
    `## 1. Tổng Quan 3 Website (Dữ Liệu Thật GSC API)`,
    `| Website | Clicks (28d) | Tăng trưởng | Impressions (28d) | CTR | Vị trí TB | Clicks 7 ngày | Sitemap |`,
    `| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |`,
  ];

  for (const s of report.sites) {
    if (!s.connected) {
      lines.push(`| **${s.name}** | Chưa kết nối | — | — | — | — | — | — |`);
      continue;
    }
    const sm = s.sitemaps[0];
    const smStr = sm ? `${sm.submittedUrls} URL (${sm.errors} lỗi)` : 'N/A';
    lines.push(
      `| **${s.name}** | **${s.current28d.clicks}** | ${fmtDeltaPct(s.current28d.clicks, s.previous28d.clicks)} | **${s.current28d.impressions.toLocaleString('en-US')}** | ${(s.current28d.ctr * 100).toFixed(2)}% | **${s.current28d.position ? s.current28d.position.toFixed(1) : 'N/A'}** | ${s.current7d.clicks} (${fmtDeltaPct(s.current7d.clicks, s.previous7d.clicks)}) | ${smStr} |`
    );
  }

  const vnpis = report.sites.find((s) => s.name === 'vnpis.com');
  if (vnpis && vnpis.padKeywords && vnpis.padKeywords.length > 0) {
    const prevVnpis = prevMap.get('vnpis.com');
    const prevPadMap = new Map();
    if (prevVnpis && Array.isArray(prevVnpis.padKeywords)) {
      for (const pk of prevVnpis.padKeywords) prevPadMap.set(`${pk.query}|${pk.page}`, pk.position);
    }

    lines.push(
      ``,
      `## 2. Theo Dõi Chiến Dịch Top 1 "Pad Printing" Trên vnpis.com (28 ngày)`,
      `| Từ khóa | URL đang xếp hạng | Impressions | Clicks | Vị trí | Biến động |`,
      `| :--- | :--- | :---: | :---: | :---: | :---: |`
    );
    for (const pk of vnpis.padKeywords.slice(0, 10)) {
      const prevPos = prevPadMap.get(`${pk.query}|${pk.page}`);
      const shortPage = pk.page.replace('https://vnpis.com', '') || '/';
      lines.push(
        `| **${pk.query}** | \`${shortPage}\` | ${pk.impressions} | ${pk.clicks} | **${pk.position.toFixed(1)}** | ${fmtPosDelta(pk.position, prevPos)} |`
      );
    }
  }

  lines.push(``, `## 3. Top URL Hút Traffic Nhất Từng Website`);
  for (const s of report.sites) {
    if (!s.connected) continue;
    lines.push(``, `### ${s.name} (${s.role})`);
    if (s.topPages.length === 0) {
      lines.push(`- Chưa có dữ liệu trang trong 28 ngày qua.`);
    } else {
      for (const p of s.topPages) {
        lines.push(`- \`${p.page}\` — **${p.clicks} clicks** | ${p.impressions} imp | Vị trí **${p.position.toFixed(1)}**`);
      }
    }
  }

  return lines.join('\n') + '\n';
}

function buildHtmlEmail(report, prevSnapshot) {
  const prevMap = new Map();
  if (prevSnapshot && Array.isArray(prevSnapshot.sites)) {
    for (const s of prevSnapshot.sites) prevMap.set(s.name, s);
  }

  const summaryRows = report.sites
    .map((s) => {
      if (!s.connected) {
        return `<tr><td style="padding:10px;border-bottom:1px solid #e2e8f0;font-weight:bold;">${s.name}</td><td colspan="6" style="padding:10px;border-bottom:1px solid #e2e8f0;color:#b91c1c;">Chưa kết nối GSC</td></tr>`;
      }
      const sm = s.sitemaps[0];
      const smText = sm ? `${sm.submittedUrls} URL (${sm.errors} lỗi)` : 'N/A';
      const clickGrowth = fmtDeltaPct(s.current28d.clicks, s.previous28d.clicks);
      const growthColor = s.current28d.clicks >= s.previous28d.clicks ? '#15803d' : '#b91c1c';
      return `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
          <strong style="color:#0f172a;">${s.name}</strong>
          <div style="font-size:11px;color:#64748b;">${s.role}</div>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">
          <strong style="font-size:15px;color:#0f172a;">${s.current28d.clicks}</strong>
          <div style="font-size:11px;font-weight:bold;color:${growthColor};">${clickGrowth}</div>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:bold;color:#334155;">${s.current28d.impressions.toLocaleString('en-US')}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${(s.current28d.ctr * 100).toFixed(2)}%</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:bold;color:#1d4ed8;">${s.current28d.position ? s.current28d.position.toFixed(1) : 'N/A'}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${s.current7d.clicks} <span style="font-size:11px;color:#64748b;">(${s.current7d.impressions} imp)</span></td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:12px;color:#15803d;">${smText}</td>
      </tr>`;
    })
    .join('');

  const vnpis = report.sites.find((s) => s.name === 'vnpis.com');
  const prevVnpis = prevMap.get('vnpis.com');
  const prevPadMap = new Map();
  if (prevVnpis && Array.isArray(prevVnpis.padKeywords)) {
    for (const pk of prevVnpis.padKeywords) prevPadMap.set(`${pk.query}|${pk.page}`, pk.position);
  }

  const padRows = ((vnpis && vnpis.padKeywords) || [])
    .slice(0, 10)
    .map((pk) => {
      const shortPage = pk.page.replace('https://vnpis.com', '') || '/';
      const delta = fmtPosDelta(pk.position, prevPadMap.get(`${pk.query}|${pk.page}`));
      const posBg = pk.position <= 3 ? '#dcfce7' : pk.position <= 10 ? '#dbeafe' : '#f1f5f9';
      const posColor = pk.position <= 3 ? '#166534' : pk.position <= 10 ? '#1e40af' : '#475569';
      return `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#0f172a;">${pk.query}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-size:12px;color:#2563eb;"><a href="${pk.page}" style="color:#2563eb;text-decoration:none;">${shortPage}</a></td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;text-align:center;">${pk.impressions}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;text-align:center;font-weight:bold;">${pk.clicks}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;text-align:center;"><span style="background:${posBg};color:${posColor};padding:3px 8px;border-radius:10px;font-weight:bold;font-size:12px;">Top ${pk.position.toFixed(1)}</span></td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;text-align:center;font-size:12px;color:#475569;">${delta}</td>
      </tr>`;
    })
    .join('');

  const topPagesBlocks = report.sites
    .filter((s) => s.connected)
    .map((s) => {
      const items =
        s.topPages.length > 0
          ? s.topPages
              .slice(0, 4)
              .map(
                (p) =>
                  `<li style="margin-bottom:5px;font-size:13px;color:#334155;"><a href="${p.page}" style="color:#2563eb;text-decoration:none;font-weight:bold;">${p.page}</a> — <strong>${p.clicks} clicks</strong> | ${p.impressions} imp | Top ${p.position.toFixed(1)}</li>`
              )
              .join('')
          : '<li style="font-size:13px;color:#64748b;">Chưa phát sinh lượt hiển thị mới.</li>';
      return `<div style="margin-bottom:14px;"><div style="font-weight:bold;color:#0f172a;font-size:14px;margin-bottom:6px;">🌐 ${s.name} <span style="font-weight:normal;color:#64748b;font-size:12px;">(${s.role})</span></div><ul style="margin:0;padding-left:18px;">${items}</ul></div>`;
    })
    .join('');

  return `
  <div style="font-family:Arial,sans-serif;max-width:740px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
    <div style="background:#0f172a;color:#ffffff;padding:22px 24px;">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#fb923c;font-weight:bold;">VNPIS MULTI-DOMAIN SEO TRACKER — DỮ LIỆU THẬT GOOGLE SEARCH CONSOLE</div>
      <h2 style="margin:6px 0 0 0;font-size:20px;color:#ffffff;">Báo Cáo Thứ Hạng &amp; Tăng Trưởng 3 Website VNPIS Hàng Tuần</h2>
      <p style="margin:6px 0 0 0;font-size:13px;color:#94a3b8;">Ngày gửi: ${report.generatedAtVN} | Chu kỳ đo 28 ngày: ${report.period28d}</p>
    </div>

    <div style="padding:22px 24px;">
      <h3 style="margin:0 0 10px 0;font-size:15px;color:#0f172a;">1. Hiệu Suất Tổng Quan 3 Tên Miền (28 ngày &amp; 7 ngày)</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
        <thead>
          <tr style="background:#f8fafc;color:#475569;font-size:11px;text-transform:uppercase;">
            <th style="padding:8px 10px;text-align:left;border-bottom:2px solid #e2e8f0;">Website</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">Clicks (28d)</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">Impressions</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">CTR</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">Vị trí TB</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">7 ngày qua</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #e2e8f0;">Sitemap</th>
          </tr>
        </thead>
        <tbody>${summaryRows}</tbody>
      </table>

      <h3 style="margin:0 0 10px 0;font-size:15px;color:#0f172a;">2. Theo Dõi Chiến Dịch Top 1 "Pad Printing" (vnpis.com)</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
        <thead>
          <tr style="background:#fff7ed;color:#9a3412;font-size:11px;text-transform:uppercase;">
            <th style="padding:8px 10px;text-align:left;border-bottom:2px solid #fed7aa;">Từ khóa</th>
            <th style="padding:8px 10px;text-align:left;border-bottom:2px solid #fed7aa;">URL xếp hạng</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #fed7aa;">Imp</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #fed7aa;">Clicks</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #fed7aa;">Vị trí</th>
            <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #fed7aa;">So với lần trước</th>
          </tr>
        </thead>
        <tbody>${padRows || '<tr><td colspan="6" style="padding:10px;color:#64748b;">Chưa có dữ liệu từ khóa pad.</td></tr>'}</tbody>
      </table>

      <h3 style="margin:0 0 10px 0;font-size:15px;color:#0f172a;">3. Top URL Hút Traffic Mạnh Nhất</h3>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin-bottom:18px;">
        ${topPagesBlocks}
      </div>

      <div style="background:#eff6ff;border-left:4px solid #2563eb;padding:12px 16px;border-radius:4px;font-size:13px;color:#1e3a8a;">
        <strong>Dashboard xem nhanh trực tiếp trên web:</strong>
        <a href="https://vnpis.com/dbg" style="color:#1d4ed8;font-weight:bold;">vnpis.com/dbg</a> |
        <a href="https://www.inanvnpis.com/dbg" style="color:#1d4ed8;font-weight:bold;">inanvnpis.com/dbg</a> |
        <a href="https://www.cuuhodauin.com/dbg" style="color:#1d4ed8;font-weight:bold;">cuuhodauin.com/dbg</a>
      </div>
    </div>

    <div style="background:#f8fafc;padding:14px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
      Báo cáo tự động gửi lúc 08:30 sáng Thứ 2 hàng tuần về <strong>info@vnpis.com</strong> — 100% số liệu trực tiếp từ Google Search Console API.
    </div>
  </div>`;
}

async function sendWeeklyEmail(report, prevSnapshot, env) {
  const nodemailer = resolveNodemailer();
  if (!nodemailer) {
    console.warn('[EMAIL WARN] Không tìm thấy nodemailer.');
    return false;
  }
  const smtpHost = process.env.SMTP_HOST || env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER || env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS || env.SMTP_PASS;
  const notifyEmail = process.env.NOTIFY_EMAIL || env.NOTIFY_EMAIL || 'info@vnpis.com';

  if (!smtpUser || !smtpPass) {
    console.warn('[EMAIL WARN] Thiếu SMTP_USER / SMTP_PASS — bỏ qua gửi email.');
    return false;
  }

  const vnpis = report.sites.find((s) => s.name === 'vnpis.com');
  const totalClicks = report.sites.reduce((acc, s) => acc + (s.current28d?.clicks || 0), 0);
  const subject = `[VNPIS SEO Live] Báo Cáo Tuần 3 Website (${totalClicks} Clicks/28d | vnpis Top ${vnpis?.current28d?.position ? vnpis.current28d.position.toFixed(1) : 'N/A'})`;

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  const info = await transporter.sendMail({
    from: `"VNPIS SEO Analytics" <${smtpUser}>`,
    to: notifyEmail,
    subject,
    html: buildHtmlEmail(report, prevSnapshot),
  });

  console.log(`[EMAIL OK] Đã gửi báo cáo SEO hàng tuần tới ${notifyEmail} (messageId: ${info.messageId})`);
  return true;
}

async function main() {
  const env = {
    ...loadEnv(path.join(ROOT, 'inanvnpis-web', '.env.local')),
    ...loadEnv(path.join(ROOT, 'cuuhodauin-web', '.env.local')),
    ...loadEnv(path.join(VNPIS_WEB_DIR, '.env.local')),
  };

  const clientEmail = process.env.GA_CLIENT_EMAIL || env.GA_CLIENT_EMAIL;
  const privateKey = (process.env.GA_PRIVATE_KEY || env.GA_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) {
    console.error('[ERROR] Thiếu GA_CLIENT_EMAIL hoặc GA_PRIVATE_KEY trong .env.local / Secrets');
    process.exit(1);
  }

  const auth = new google.auth.GoogleAuth({
    credentials: { client_email: clientEmail, private_key: privateKey },
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
  });

  const sc = google.searchconsole({ version: 'v1', auth });
  const listRes = await sc.sites.list();
  const availableProperties = (listRes.data.siteEntry || []).map((s) => s.siteUrl);

  const now = new Date();
  const end = new Date(now.getTime() - 2 * 86400000);
  const start28 = new Date(end.getTime() - 28 * 86400000);
  const startPrev28 = new Date(start28.getTime() - 28 * 86400000);
  const start7 = new Date(end.getTime() - 7 * 86400000);
  const startPrev7 = new Date(start7.getTime() - 7 * 86400000);

  const prevSnapshot = fs.existsSync(SNAPSHOT_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'))
    : null;

  const report = {
    generatedAt: now.toISOString(),
    generatedAtVN: now.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
    period28d: `${fmtDate(start28)} -> ${fmtDate(end)}`,
    periodPrev28d: `${fmtDate(startPrev28)} -> ${fmtDate(start28)}`,
    period7d: `${fmtDate(start7)} -> ${fmtDate(end)}`,
    periodPrev7d: `${fmtDate(startPrev7)} -> ${fmtDate(start7)}`,
    sites: [],
  };

  for (const target of TARGET_SITES) {
    const matched = target.candidates.find((c) => availableProperties.includes(c));
    if (!matched) {
      report.sites.push({ name: target.name, role: target.role, connected: false });
      continue;
    }
    const siteData = await fetchSiteData(sc, matched, target, {
      start28,
      end,
      startPrev28,
      start7,
      startPrev7,
    });
    report.sites.push(siteData);
    console.log(
      `[GSC LIVE] ${siteData.name}: 28d=${siteData.current28d.clicks} clicks (${fmtDeltaPct(siteData.current28d.clicks, siteData.previous28d.clicks)}) | ${siteData.current28d.impressions} imp | AvgPos=${siteData.current28d.position ? siteData.current28d.position.toFixed(1) : 'N/A'}`
    );
  }

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const mdText = buildMarkdownReport(report, prevSnapshot);
  fs.writeFileSync(MD_REPORT_PATH, mdText, 'utf8');
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');

  let history = [];
  if (fs.existsSync(HISTORY_PATH)) {
    try {
      history = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
    } catch {
      history = [];
    }
  }
  history.push({
    date: fmtDate(now),
    sites: report.sites.map((s) => ({
      name: s.name,
      clicks28d: s.current28d?.clicks || 0,
      impressions28d: s.current28d?.impressions || 0,
      avgPos28d: s.current28d?.position ? Number(s.current28d.position.toFixed(2)) : 0,
    })),
  });
  // Keep last 52 weekly entries
  if (history.length > 52) history = history.slice(-52);
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2) + '\n', 'utf8');

  console.log(`✅ Đã lưu báo cáo Markdown thật tại: ${MD_REPORT_PATH}`);

  if (SEND_EMAIL) {
    await sendWeeklyEmail(report, prevSnapshot, env);
  }
}

main().catch((err) => {
  console.error('[FATAL]', err.message);
  process.exit(1);
});
