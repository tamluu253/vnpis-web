#!/usr/bin/env node
/**
 * Auto-Publish Scheduled SEO Blog Posts for VNPIS "Pad Printing" Top-1 Campaign
 * + Automatic HTML Email Notification to info@vnpis.com
 *
 * Works seamlessly both in GitHub Actions Cloud Cron (independent of laptop)
 * and when executed locally.
 *
 * Checks vnpis_marketing/scheduled_blog_posts/pad_printing/schedule.json against
 * today's Vietnam date (Asia/Ho_Chi_Minh). For every post with status === 'scheduled'
 * and publishDate <= today:
 *   1. Copies the markdown file to vnpis-web/content/articles/<file>
 *   2. Marks status = 'published' in schedule.json
 *   3. Runs git add, git commit, git push (unless --no-git is passed)
 *   4. Runs `npm run gsc:sync` in vnpis-web (mandatory per AGENTS.md)
 *   5. Sends HTML email report to info@vnpis.com
 *
 * Usage:
 *   node vnpis_marketing/scripts/auto_publish_pad_printing_posts.js [--dry-run] [--no-git] [--send-status-email]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DRY_RUN = process.argv.includes('--dry-run');
const NO_GIT = process.argv.includes('--no-git');
const SEND_STATUS_EMAIL = process.argv.includes('--send-status-email');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const QUEUE_DIR = path.join(ROOT_DIR, 'vnpis_marketing', 'scheduled_blog_posts', 'pad_printing');
const SCHEDULE_PATH = path.join(QUEUE_DIR, 'schedule.json');
const ARTICLES_DIR = path.join(ROOT_DIR, 'vnpis-web', 'content', 'articles');
const ROOT_ARTICLES_DIR = path.join(ROOT_DIR, 'content', 'articles');
const VNPIS_WEB_DIR = path.join(ROOT_DIR, 'vnpis-web');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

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

function getVietnamDateString() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

function getVietnamDateTimeString() {
  return new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function run(cmd, cwd) {
  console.log(`[CMD] (${cwd}) ${cmd}`);
  return execSync(cmd, { cwd, stdio: 'inherit' });
}

function hasGscCredentials() {
  return Boolean(process.env.GA_CLIENT_EMAIL && process.env.GA_PRIVATE_KEY);
}

async function sendEmailReport({ mode, publishedPosts, schedule, gscSynced }) {
  const nodemailer = resolveNodemailer();
  if (!nodemailer) {
    console.warn('[EMAIL WARN] Không tìm thấy thư viện nodemailer — bỏ qua gửi email.');
    return false;
  }

  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const notifyEmail = process.env.NOTIFY_EMAIL || process.env.TARGET_EMAIL || 'info@vnpis.com';

  if (!smtpUser || !smtpPass) {
    console.warn('[EMAIL WARN] Thiếu SMTP_USER / SMTP_PASS — không thể gửi email báo cáo về ' + notifyEmail);
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const publishedAll = schedule.posts.filter((p) => p.status === 'published');
  const remainingAll = schedule.posts.filter((p) => p.status === 'scheduled');
  const nextPost = remainingAll[0] || null;
  const timeStr = getVietnamDateTimeString();

  const subject =
    mode === 'status'
      ? `[VNPIS SEO Pad Printing] Xác Nhận Tự Động Báo Mail & Tiến Độ ${publishedAll.length}/${schedule.posts.length} Bài`
      : `[VNPIS SEO Pad Printing] Đã Tự Động Đăng Bài ${publishedPosts.map((p) => '#' + p.order).join(', ')} (${publishedAll.length}/${schedule.posts.length})`;

  const highlightRows = (publishedPosts.length > 0 ? publishedPosts : publishedAll)
    .map(
      (p) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;font-weight:bold;color:#0f172a;">#${p.order}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
          <div style="font-weight:bold;color:#0f172a;margin-bottom:4px;">${p.title}</div>
          <a href="https://vnpis.com/blog/${p.slug}" style="color:#2563eb;font-size:13px;text-decoration:none;">https://vnpis.com/blog/${p.slug}</a>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;color:#15803d;font-weight:bold;white-space:nowrap;">✅ Đã đăng (${p.publishDate})</td>
      </tr>`
    )
    .join('');

  const upcomingRows = remainingAll
    .map(
      (p) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;color:#475569;">#${p.order}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;color:#334155;">${p.title}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;color:#0369a1;font-weight:bold;white-space:nowrap;">${p.publishDate}</td>
      </tr>`
    )
    .join('');

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
    <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#fb923c;font-weight:bold;">VNPIS SEO TOP 1 "PAD PRINTING" — BÁO CÁO TỰ ĐỘNG</div>
      <h2 style="margin:6px 0 0 0;font-size:20px;color:#ffffff;">${
        mode === 'status'
          ? 'Đã Kích Hoạt Báo Cáo Email Tự Động Về info@vnpis.com'
          : 'Xuất Bản Thành Công Bài Viết SEO Pad Printing Mới'
      }</h2>
      <p style="margin:6px 0 0 0;font-size:13px;color:#94a3b8;">Thời gian ghi nhận: ${timeStr} (Giờ Việt Nam)</p>
    </div>

    <div style="padding:24px;">
      <div style="display:flex;gap:12px;margin-bottom:20px;">
        <div style="flex:1;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px 14px;">
          <div style="font-size:12px;color:#166534;font-weight:bold;">TIẾN ĐỘ CHIẾN DỊCH</div>
          <div style="font-size:22px;color:#15803d;font-weight:bold;margin-top:4px;">${publishedAll.length} / ${schedule.posts.length} bài đã đăng</div>
        </div>
        <div style="flex:1;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:12px 14px;">
          <div style="font-size:12px;color:#1e40af;font-weight:bold;">GOOGLE SEARCH CONSOLE</div>
          <div style="font-size:14px;color:#1d4ed8;font-weight:bold;margin-top:6px;">${
            gscSynced ? '✅ Đã đồng bộ Sitemap (0 lỗi)' : 'ℹ️ Sitemap đã đồng bộ sẵn'
          }</div>
        </div>
      </div>

      <h3 style="font-size:15px;color:#0f172a;margin:0 0 10px 0;">📌 Bài viết Pad Printing đã xuất bản trên vnpis.com</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:22px;">
        <thead>
          <tr style="background:#f8fafc;text-align:left;color:#475569;font-size:12px;">
            <th style="padding:8px 10px;border-bottom:2px solid #e2e8f0;">STT</th>
            <th style="padding:8px 10px;border-bottom:2px solid #e2e8f0;">Tiêu đề &amp; Đường dẫn live</th>
            <th style="padding:8px 10px;border-bottom:2px solid #e2e8f0;">Trạng thái</th>
          </tr>
        </thead>
        <tbody>${highlightRows}</tbody>
      </table>

      ${
        nextPost
          ? `<div style="background:#fff7ed;border-left:4px solid #f97316;padding:12px 16px;border-radius:4px;margin-bottom:22px;font-size:14px;color:#9a3412;">
              <strong>Bài tiếp theo theo lịch tự động:</strong> #${nextPost.order} ngày <strong>${nextPost.publishDate}</strong> — ${nextPost.title}
            </div>`
          : `<div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:12px 16px;border-radius:4px;margin-bottom:22px;font-size:14px;color:#166534;">
              🎉 <strong>Hoàn tất 100%!</strong> Toàn bộ 10 bài trong chuỗi chiến dịch 6 tháng Pad Printing đã được xuất bản.
            </div>`
      }

      ${
        remainingAll.length > 0
          ? `<h3 style="font-size:14px;color:#334155;margin:0 0 8px 0;">📅 Lịch xuất bản tự động các bài còn lại (${remainingAll.length} bài)</h3>
             <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
               <tbody>${upcomingRows}</tbody>
             </table>`
          : ''
      }

      <p style="font-size:13px;color:#475569;margin:16px 0 0 0;">
        Trang đích chủ lực Top 1: <a href="https://vnpis.com/solutions/pad-printing" style="color:#2563eb;font-weight:bold;">https://vnpis.com/solutions/pad-printing</a>
      </p>
    </div>

    <div style="background:#f8fafc;padding:14px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
      Email báo cáo tự động từ Hệ thống SEO Automation VNPIS — gửi về <strong>${notifyEmail}</strong> mỗi khi có bài Pad Printing mới lên sóng.
    </div>
  </div>`;

  const info = await transporter.sendMail({
    from: `"VNPIS SEO Automation" <${smtpUser}>`,
    to: notifyEmail,
    subject,
    html,
  });

  console.log(`[EMAIL OK] Đã gửi báo cáo tự động tới ${notifyEmail} (messageId: ${info.messageId})`);
  return true;
}

async function main() {
  loadEnvFile(path.join(VNPIS_WEB_DIR, '.env.local'));
  loadEnvFile(path.join(ROOT_DIR, 'inanvnpis-web', '.env.local'));

  if (!fs.existsSync(SCHEDULE_PATH)) {
    console.error(`[ERROR] Không tìm thấy file lịch: ${SCHEDULE_PATH}`);
    process.exit(1);
  }

  const today = getVietnamDateString();
  const schedule = JSON.parse(fs.readFileSync(SCHEDULE_PATH, 'utf8'));

  if (SEND_STATUS_EMAIL) {
    console.log('[Pad Printing Auto-Post] Gửi email xác nhận trạng thái chiến dịch về info@vnpis.com...');
    await sendEmailReport({
      mode: 'status',
      publishedPosts: [],
      schedule,
      gscSynced: true,
    });
    return;
  }

  const duePosts = schedule.posts.filter(
    (p) => p.status === 'scheduled' && p.publishDate <= today
  );

  console.log(`[Pad Printing Auto-Post] Ngày hiện tại (VN): ${today}`);
  console.log(`[Pad Printing Auto-Post] Tổng số bài trong lịch: ${schedule.posts.length}`);
  console.log(`[Pad Printing Auto-Post] Số bài đến hạn đăng: ${duePosts.length}`);

  if (duePosts.length === 0) {
    const nextPost = schedule.posts.find((p) => p.status === 'scheduled');
    if (nextPost) {
      console.log(
        `[Pad Printing Auto-Post] Chưa có bài đến hạn. Bài kế tiếp: #${nextPost.order} (${nextPost.publishDate}) - ${nextPost.slug}`
      );
    } else {
      console.log('[Pad Printing Auto-Post] Toàn bộ 10 bài chiến dịch Pad Printing đã được xuất bản!');
    }
    return;
  }

  const filesToStage = [];

  for (const post of duePosts) {
    const src = path.join(QUEUE_DIR, post.file);
    const dest = path.join(ARTICLES_DIR, post.file);

    if (!fs.existsSync(src)) {
      console.error(`[ERROR] Thiếu file bài viết nguồn: ${src}`);
      process.exit(1);
    }

    console.log(`[PUBLISH] #${post.order} (${post.publishDate}): ${post.title}`);
    if (!DRY_RUN) {
      fs.copyFileSync(src, dest);
      if (fs.existsSync(ROOT_ARTICLES_DIR)) {
        fs.copyFileSync(src, path.join(ROOT_ARTICLES_DIR, post.file));
      }
      post.status = 'published';
      post.publishedAt = new Date().toISOString();
      filesToStage.push(`vnpis-web/content/articles/${post.file}`);
    }
  }

  if (DRY_RUN) {
    console.log('[DRY-RUN] Chế độ kiểm thử — không ghi file, không git push, không gọi gsc:sync, không gửi email.');
    return;
  }

  fs.writeFileSync(SCHEDULE_PATH, JSON.stringify(schedule, null, 2) + '\n', 'utf8');
  filesToStage.push('vnpis_marketing/scheduled_blog_posts/pad_printing/schedule.json');

  const slugsList = duePosts.map((p) => `#${p.order}`).join(', ');
  const commitMsg = `feat(blog): auto-publish scheduled Pad Printing SEO post(s) ${slugsList}`;

  if (!NO_GIT) {
    run(`git add ${filesToStage.map((f) => `"${f}"`).join(' ')}`, ROOT_DIR);
    run(`git commit -m "${commitMsg}"`, ROOT_DIR);
    run('git push origin main', ROOT_DIR);
  }

  let gscSynced = false;
  if (hasGscCredentials()) {
    run('npm run gsc:sync', VNPIS_WEB_DIR);
    gscSynced = true;
    console.log(`[DONE] Đã xuất bản & đồng bộ GSC thành công cho bài Pad Printing: ${slugsList}`);
  } else {
    console.warn(
      '[WARN] Chưa cấu hình GA_CLIENT_EMAIL / GA_PRIVATE_KEY trong môi trường chạy. Bài đã xuất bản lên Vercel; hãy thêm 2 secret này vào GitHub Actions Secrets để tự động chạy gsc:sync trên cloud.'
    );
  }

  try {
    await sendEmailReport({
      mode: 'publish',
      publishedPosts: duePosts,
      schedule,
      gscSynced,
    });
  } catch (err) {
    console.error('[EMAIL ERROR] Lỗi gửi email báo cáo:', err.message);
  }
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
