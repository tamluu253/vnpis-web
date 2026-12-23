#!/usr/bin/env node
/**
 * Auto-Publish Scheduled SEO Blog Posts for VNPIS "Pad Printing" Top-1 Campaign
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
 *
 * Usage:
 *   node vnpis_marketing/scripts/auto_publish_pad_printing_posts.js [--dry-run] [--no-git]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DRY_RUN = process.argv.includes('--dry-run');
const NO_GIT = process.argv.includes('--no-git');
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const QUEUE_DIR = path.join(ROOT_DIR, 'vnpis_marketing', 'scheduled_blog_posts', 'pad_printing');
const SCHEDULE_PATH = path.join(QUEUE_DIR, 'schedule.json');
const ARTICLES_DIR = path.join(ROOT_DIR, 'vnpis-web', 'content', 'articles');
const ROOT_ARTICLES_DIR = path.join(ROOT_DIR, 'content', 'articles');
const VNPIS_WEB_DIR = path.join(ROOT_DIR, 'vnpis-web');

function getVietnamDateString() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

function run(cmd, cwd) {
  console.log(`[CMD] (${cwd}) ${cmd}`);
  return execSync(cmd, { cwd, stdio: 'inherit' });
}

function hasGscCredentials() {
  if (process.env.GA_CLIENT_EMAIL && process.env.GA_PRIVATE_KEY) return true;
  const envPaths = [
    path.join(VNPIS_WEB_DIR, '.env.local'),
    path.join(ROOT_DIR, 'inanvnpis-web', '.env.local'),
  ];
  return envPaths.some((p) => {
    if (!fs.existsSync(p)) return false;
    const text = fs.readFileSync(p, 'utf8');
    return text.includes('GA_CLIENT_EMAIL') && text.includes('GA_PRIVATE_KEY');
  });
}

function main() {
  if (!fs.existsSync(SCHEDULE_PATH)) {
    console.error(`[ERROR] Không tìm thấy file lịch: ${SCHEDULE_PATH}`);
    process.exit(1);
  }

  const today = getVietnamDateString();
  const schedule = JSON.parse(fs.readFileSync(SCHEDULE_PATH, 'utf8'));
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
    console.log('[DRY-RUN] Chế độ kiểm thử — không ghi file, không git push, không gọi gsc:sync.');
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

  if (hasGscCredentials()) {
    run('npm run gsc:sync', VNPIS_WEB_DIR);
    console.log(`[DONE] Đã xuất bản & đồng bộ GSC thành công cho bài Pad Printing: ${slugsList}`);
  } else {
    console.warn(
      '[WARN] Chưa cấu hình GA_CLIENT_EMAIL / GA_PRIVATE_KEY trong môi trường chạy. Bài đã xuất bản lên Vercel; hãy thêm 2 secret này vào GitHub Actions Secrets để tự động chạy gsc:sync trên cloud.'
    );
  }
}

main();
