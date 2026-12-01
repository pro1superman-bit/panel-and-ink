import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Panel & Ink",
  description: "How Panel & Ink handles artwork, browser storage, and privacy.",
};

export default function PrivacyPage() {
  return (
    <main className="pi-shell" style={{ maxWidth: 860, paddingTop: 32 }}>
      <div style={{ marginBottom: 16 }}>
        <Link href="/" className="pi-btn pi-btn-secondary pi-btn-sm" style={{ textDecoration: "none" }}>
          ← Back to Panel &amp; Ink
        </Link>
      </div>

      <article className="pi-module pi-crop-frame" style={{ padding: 28 }}>
        <div className="pi-kicker pi-mono">PRIVACY POLICY · LOCAL-FIRST BY DESIGN</div>
        <h1 style={{ margin: "0 0 10px", fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}>
          Your artwork stays on your device.
        </h1>
        <p className="pi-muted" style={{ marginTop: 0 }}>
          Last updated: December 1, 2026 · Starter policy template (review with a legal advisor before commercial launch).
        </p>

        <h3>1. Where your comic files are processed</h3>
        <p>
          In the Free local workspace, image imports, stylus drawings, phone previews, platform slicing,
          promotional cards, file conversion/compression, and multi-page PDF bundling all run directly
          inside your web browser. Your original image files on disk are never overwritten or uploaded to our servers.
        </p>

        <h3>2. Where your data is stored</h3>
        <ul>
          <li><strong>Project text, scripts, styles, checklists &amp; settings:</strong> Saved locally in your browser&apos;s <code>localStorage</code>.</li>
          <li><strong>Imported panels &amp; hand-drawn ink layers:</strong> Saved locally in your browser&apos;s <code>IndexedDB</code>.</li>
          <li><strong>Clearing browser data:</strong> Because this data lives only in your browser, clearing site data removes it unless you export a <code>.json</code> backup from the <strong>Tools</strong> tab first.</li>
        </ul>

        <h3>3. What we do NOT collect</h3>
        <p>
          Free users are never required to create an account or provide a credit card, phone number,
          home address, government ID, contacts, or precise location. Panel &amp; Ink does not sell
          personal data and does not run third-party advertising trackers.
        </p>

        <h3>4. External requests</h3>
        <p>
          The app loads UI typography from Google Fonts. When you click an official upload dashboard link
          (such as WEBTOON Canvas, Tapas, or GlobalComix), your browser opens that platform&apos;s website
          directly under their own privacy policy.
        </p>

        <h3>5. Future Cloud Accounts &amp; Paid Plans (Planned)</h3>
        <p>
          When optional cloud sync or paid subscriptions are connected in the future, payments will be
          processed by a trusted hosted payment provider (such as Stripe). Panel &amp; Ink will never store
          full card numbers or security codes, and operational logs redact emails, passwords, tokens, and artwork.
        </p>

        <h3>6. Contact</h3>
        <p className="pi-muted">
          Replace this line with your real support email address (e.g., <code>support@yourdomain.com</code>) before going live publicly.
        </p>
      </article>
    </main>
  );
}
