import Link from "next/link";
import Image from "next/image";
import styles from "./Header.module.css";

const navLinks = [
  { href: "/resume", label: "Resume Analyzer" },
  { href: "/learning-paths", label: "Learning Paths" },
  { href: "/job-matcher", label: "Job Matcher" },
  { href: "/interview-prep", label: "Interview Prep" },
  { href: "/dashboard", label: "Progress" },
];

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logoWrapper}>
        <Link href="/" className={styles.logoLink}>
          <Image
            src="/logo.svg"
            alt="AI Career Accelerator"
            width={40}
            height={40}
          />
          <span className={styles.brandText}>AI Career Accelerator</span>
        </Link>
      </div>
      <nav className={styles.nav}>
        {navLinks.map((link) => (
          <Link key={link.href} href={link.href} className={styles.navLink}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
