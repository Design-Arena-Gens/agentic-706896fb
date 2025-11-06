import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.meta}>
        <span className={styles.brand}>AI Career Accelerator</span>
        <span className={styles.tagline}>
          Personalized AI guidance for every career transition.
        </span>
      </div>
      <div className={styles.links}>
        <a
          href="https://github.com/"
          target="_blank"
          rel="noreferrer"
          className={styles.link}
        >
          GitHub
        </a>
        <a href="mailto:team@aicareeraccelerator.com" className={styles.link}>
          Contact
        </a>
        <a href="/privacy" className={styles.link}>
          Privacy
        </a>
      </div>
      <p className={styles.copy}>
        © {new Date().getFullYear()} AI Career Accelerator. All rights reserved.
      </p>
    </footer>
  );
}
