import styles from "./FeatureCard.module.css";
import type { ReactNode } from "react";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
  href: string;
};

export function FeatureCard({ title, description, icon, href }: FeatureCardProps) {
  return (
    <a href={href} className={styles.card}>
      <div className={styles.icon}>{icon}</div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <span className={styles.cta}>Explore →</span>
    </a>
  );
}
