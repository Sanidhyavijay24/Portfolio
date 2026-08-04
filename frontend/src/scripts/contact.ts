/**
 * @file contact.ts
 * @description Section 06 // CONTACT (Quiet closing contact section & integrated site footer)
 * @module frontend/scripts/contact
 */

export function initContactSection(): void {
  const section = document.getElementById('contact-section');
  if (!section) return;

  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'contact-container';

  container.innerHTML = `
    <!-- Section Header (06 // CONTACT) -->
    <div class="section-header-row contact-anim-header">
      <span class="section-header-tag">[ 06 // CONTACT ]</span>
      <div class="section-header-line"></div>
    </div>

    <!-- Quiet Contact Core Block -->
    <div class="contact-block">
      <!-- Prompt Eyebrow -->
      <div class="contact-prompt contact-anim-prompt">
        <span class="prompt-symbol">&gt;</span> reach me at
      </div>

      <!-- Dominant Email Link & Inline Copy Confirmation -->
      <div class="contact-email-wrapper contact-anim-email">
        <a href="mailto:sanidhyavijay2004@gmail.com" class="contact-email-link" id="contact-email-btn" title="Click to send email or copy address">
          sanidhyavijay2004@gmail.com
        </a>
        <span class="contact-copied-inline" id="contact-copied-badge" aria-live="polite">[ copied ]</span>
      </div>

      <!-- Secondary Meta Line: Phone & Location -->
      <div class="contact-meta-row contact-anim-meta">
        <a href="tel:+917014911610" class="contact-phone-link" title="Call Sanidhya Vijay">+91 7014911610</a>
        <span class="meta-sep">&bull;</span>
        <span class="contact-location">India &middot; UTC+5:30</span>
      </div>

      <!-- Social / Profiles Row -->
      <div class="contact-social-row contact-anim-social">
        <a class="contact-social-btn" href="https://github.com/Sanidhyavijay24" target="_blank" rel="noopener noreferrer" title="Sanidhya Vijay GitHub Profile">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          github &rarr;
        </a>
        <a class="contact-social-btn" href="https://www.linkedin.com/in/sanidhya-vijay-603a0035b/" target="_blank" rel="noopener noreferrer" title="Sanidhya Vijay LinkedIn Profile">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
          linkedin &rarr;
        </a>
        <a class="contact-social-btn" href="https://www.kaggle.com/sanidhyavijay24" target="_blank" rel="noopener noreferrer" title="Sanidhya Vijay Kaggle Profile">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.825 23.859h-3.225l-6.875-10.745-3.075 2.766v7.979h-3.325v-23.718h3.325v12.281l9.5-12.281h3.95l-7.9 9.875 7.625 11.144z"/></svg>
          kaggle &rarr;
        </a>
      </div>
    </div>

    <!-- Integrated Site Footer -->
    <footer class="contact-site-footer">
      <div class="footer-copy">
        &copy; 2026 Sanidhya Vijay. All rights reserved.
      </div>
      <div class="footer-credit">
        Designed &amp; built with Bun, TypeScript, and Hono.
      </div>
    </footer>
  `;

  section.appendChild(container);

  // Email Clipboard Copy Handler
  const emailBtn = document.getElementById('contact-email-btn');
  const copiedBadge = document.getElementById('contact-copied-badge');
  let copyTimeoutId: number | null = null;

  if (emailBtn && copiedBadge) {
    emailBtn.addEventListener('click', () => {
      // Also copy email address to clipboard
      navigator.clipboard.writeText('sanidhyavijay2004@gmail.com').catch(() => {});

      // Show brief inline confirmation ("copied" text fading in/out ~1.5s)
      copiedBadge.classList.add('is-visible');
      if (copyTimeoutId) clearTimeout(copyTimeoutId);
      copyTimeoutId = window.setTimeout(() => {
        copiedBadge.classList.remove('is-visible');
      }, 1500);
    });
  }

  // One-time Entrance Animation via IntersectionObserver (~0.25 threshold, unobserve after firing)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animElements = container.querySelectorAll(
    '.contact-anim-header, .contact-anim-prompt, .contact-anim-email, .contact-anim-meta, .contact-anim-social'
  );

  if (prefersReducedMotion) {
    animElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animElements.forEach((el) => el.classList.add('is-visible'));
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(section);
}
