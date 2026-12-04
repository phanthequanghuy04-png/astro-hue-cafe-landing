// Responsive + interaction check for the built site (run against `astro preview`).
// Usage: node scripts/check-responsive.mjs
import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:4321/astro-hue-cafe-landing';
const EXE = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const results = [];

async function checkPage(page, url, width, height, label) {
  await page.setViewportSize({ width, height });
  await page.goto(url, { waitUntil: 'networkidle' });
  const overflow = await page.evaluate(() => {
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  const ok = !overflow.overflowX;
  results.push(`${ok ? 'PASS' : 'FAIL'} ${label} ${url} — scrollWidth ${overflow.scrollWidth} vs viewport ${overflow.innerWidth}`);
  return ok;
}

const page = await browser.newPage();

// Desktop + tablet screenshots and overflow checks
for (const [w, h, label] of [[1440, 900, 'desktop'], [768, 1024, 'tablet']]) {
  await checkPage(page, `${BASE}/`, w, h, label);
  await page.screenshot({ path: `docs/screenshots/home-${label}.png` });
}
await checkPage(page, `${BASE}/menu/`, 768, 1024, 'tablet-menu');
await checkPage(page, `${BASE}/journal/`, 768, 1024, 'tablet-journal');

// Mobile: overflow on every page + working mobile menu
await checkPage(page, `${BASE}/`, 360, 800, 'mobile-home');
await page.screenshot({ path: 'docs/screenshots/home-mobile.png' });
await checkPage(page, `${BASE}/menu/`, 360, 800, 'mobile-menu');
await checkPage(page, `${BASE}/journal/`, 360, 800, 'mobile-journal');
await checkPage(page, `${BASE}/menu/salt-coffee/`, 360, 800, 'mobile-menu-item');
await checkPage(page, `${BASE}/journal/salt-coffee-story/`, 360, 800, 'mobile-post');

// Mobile menu interaction
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.setViewportSize({ width: 360, height: 800 });
const menuHiddenBefore = await page.evaluate(() => document.getElementById('mobile-menu').classList.contains('hidden'));
await page.click('#menu-button');
const menuVisible = await page.evaluate(() => {
  const m = document.getElementById('mobile-menu');
  const btn = document.getElementById('menu-button');
  return !m.classList.contains('hidden') && btn.getAttribute('aria-expanded') === 'true';
});
await page.screenshot({ path: 'docs/screenshots/home-mobile-menu-open.png' });
results.push(`${menuHiddenBefore && menuVisible ? 'PASS' : 'FAIL'} mobile menu toggles open (was hidden: ${menuHiddenBefore}, visible after click: ${menuVisible})`);
// Tap a link in the mobile menu and confirm it closes + navigates
await page.click('#mobile-menu a[href$="menu/"]');
await page.waitForTimeout(500);
const afterNav = await page.evaluate(() => ({
  url: location.href,
  menuHidden: document.getElementById('mobile-menu').classList.contains('hidden'),
}));
results.push(`${afterNav.url.includes('/menu/') && afterNav.menuHidden ? 'PASS' : 'FAIL'} mobile menu link navigates to Menu and closes (${afterNav.url}, hidden: ${afterNav.menuHidden})`);

// FAQ accordion (native <details>) opens on click
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.setViewportSize({ width: 1280, height: 900 });
await page.evaluate(() => document.querySelector('details.faq-item').scrollIntoView());
const faqClosedBefore = await page.evaluate(() => !document.querySelector('details.faq-item').open);
await page.click('details.faq-item summary');
const faqOpen = await page.evaluate(() => document.querySelector('details.faq-item').open);
results.push(`${faqClosedBefore && faqOpen ? 'PASS' : 'FAIL'} FAQ accordion opens on click`);

// Booking form validation (no backend connected in demo)
await page.evaluate(() => document.getElementById('book').scrollIntoView());
await page.click('#booking-form button[type="submit"]');
const formError = await page.evaluate(() => {
  const el = document.getElementById('form-error');
  return !el.classList.contains('hidden') && el.textContent.length > 0;
});
results.push(`${formError ? 'PASS' : 'FAIL'} booking form shows validation error on empty submit`);

await browser.close();
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL'));
console.log(failed.length === 0 ? 'ALL CHECKS PASSED' : `${failed.length} CHECK(S) FAILED`);
process.exit(failed.length === 0 ? 0 : 1);
