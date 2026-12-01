import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Panel & Ink",
  description: "Terms of Service and creator ownership commitments for Panel & Ink.",
};

export default function TermsPage() {
  return (
    <main className="pi-shell" style={{ maxWidth: 860, paddingTop: 32 }}>
      <div style={{ marginBottom: 16 }}>
        <Link href="/" className="pi-btn pi-btn-secondary pi-btn-sm" style={{ textDecoration: "none" }}>
          ← Back to Panel &amp; Ink
        </Link>
      </div>

      <article className="pi-module pi-crop-frame" style={{ padding: 28 }}>
        <div className="pi-kicker pi-mono">TERMS OF SERVICE · CREATOR-FIRST</div>
        <h1 style={{ margin: "0 0 10px", fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}>
          You always own 100% of your comics.
        </h1>
        <p className="pi-muted" style={{ marginTop: 0 }}>
          Last updated: December 1, 2026 · Starter terms template (review with a legal advisor before commercial launch).
        </p>

        <h3>1. Creator Ownership</h3>
        <p>
          You retain full copyright and ownership over every comic page, script, character profile,
          stylus drawing, and export you create with Panel &amp; Ink. We do not claim rights to your
          artwork or use your artwork to train AI models.
        </p>

        <h3>2. Local-First Use &amp; Backups</h3>
        <p>
          The Free Drafting Table workspace runs locally in your browser. You are responsible for keeping
          copies of your original artwork and exporting <code>.json</code> project backups from the{" "}
          <strong>Tools</strong> tab before clearing browser storage or switching devices.
        </p>

        <h3>3. Third-Party Comic Platforms</h3>
        <p>
          Panel &amp; Ink prepares exports sized for platforms such as WEBTOON Canvas, Tapas, GlobalComix,
          Instagram, and X/Bluesky, and provides convenience links to official upload dashboards. Panel &amp; Ink
          is independent and not affiliated with those platforms.
        </p>

        <h3>4. Free &amp; Planned Paid Plans</h3>
        <p>
          The Free Drafting Table plan requires no payment method. Paid plans (Creator Plus, Studio Pro,
          and Publisher / Guild) are currently labeled as Planned and do not collect payment details. When
          billing launches, prices, renewal periods, and cancellation terms will always be shown before checkout,
          and a failed payment will never delete your comic projects or block local exports.
        </p>

        <h3>5. Acceptable Use</h3>
        <p>
          Please do not attempt to abuse API endpoints, bypass rate limits, or upload malicious files.
        </p>

        <h3>6. Contact</h3>
        <p className="pi-muted">
          Replace this line with your real business or support email address before launching commercially.
        </p>
      </article>
    </main>
  );
}
