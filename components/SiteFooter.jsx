import { t } from "../lib/dictionary"

import styles from "./site-shell.module.css"

export const SITE_CONTACT_EMAIL = "Lelework1211@gmail.com"

/* Interior pages default to the same compact closing line.
   The line itself prints the way every other closing statement on the site
   does - two ink plates, a pixel or two out of register, screened together
   on the black stock rather than set as one flat colour - so a case study
   ends on the same sheet the home page and About do, just at its own
   scale. Unlike those two, it holds still: a footer a reader hits at the
   bottom of ten different pages does not need to re-print itself every
   time, only to look like it was printed once. */
export function SiteFooter({ className = "", compact = true, locale = "en" }) {
  const mergedClassName = [styles.footer, compact ? styles.footerCompact : "", className].filter(Boolean).join(" ")
  const line = t(locale).footer.line

  return (
    <footer className={mergedClassName}>
      <span className={styles.footerGrain} aria-hidden="true" />
      <h2 className={styles.footerTitle} aria-label={line}>
        <span className={styles.footerSheet}>
          <span className={`${styles.footerPlate} ${styles.footerPlateA}`} aria-hidden="true">{line}</span>
          <span className={`${styles.footerPlate} ${styles.footerPlateB}`} aria-hidden="true">{line}</span>
        </span>
      </h2>
      <nav className={styles.footerContact} aria-label="Contact Lele Yang">
        <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>
        <a href="https://www.linkedin.com/in/leleyang1211" target="_blank" rel="noreferrer">
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
        <a href="https://www.instagram.com/shanjio17" target="_blank" rel="noreferrer">
          Instagram <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </footer>
  )
}
