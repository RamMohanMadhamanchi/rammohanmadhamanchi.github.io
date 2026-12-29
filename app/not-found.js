import styles from "./not-found.module.css";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1>This page doesn’t exist</h1>
      <p>It may have moved, or the link may be wrong.</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full load keeps page styles separate */}
      <a href="/">Go to the home page</a>
    </main>
  );
}
