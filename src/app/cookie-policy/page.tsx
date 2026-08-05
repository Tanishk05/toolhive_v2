import React from 'react';
import { Metadata } from 'next';
import { LegalLayout, Section } from '@/components/legal/LegalLayout';
import { legalConfig } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Cookie Policy | ToolHive',
  description:
    'Learn how and why ToolHive uses cookies to provide a secure and personalized experience.',
  alternates: {
    canonical: `${legalConfig.websiteUrl}/cookie-policy`,
  },
};

const SECTIONS: Section[] = [
  { id: 'what-are-cookies', title: '1. What Are Cookies?', level: 1 },
  { id: 'how-we-use-cookies', title: '2. How We Use Cookies', level: 1 },
  { id: 'essential-cookies', title: 'Essential & Security Cookies', level: 2 },
  { id: 'preference-cookies', title: 'Preference Cookies', level: 2 },
  { id: 'analytics-cookies', title: 'Analytics Cookies', level: 2 },
  { id: 'managing-cookies', title: '3. Managing Your Cookies', level: 1 },
  { id: 'contact', title: '4. Contact Us', level: 1 },
];

export default function CookiePolicyPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      lastUpdated={legalConfig.lastUpdated.cookies}
      sections={SECTIONS}
    >
      <section id="what-are-cookies">
        <h2>1. What Are Cookies?</h2>
        <p>
          Cookies are small text files that are placed on your computer or mobile device when you
          visit a website. They are widely used in order to make websites work efficiently and
          provide secure authentication mechanisms.
        </p>
      </section>

      <section id="how-we-use-cookies">
        <h2>2. How We Use Cookies</h2>
        <p>
          At {legalConfig.companyName}, we minimize the use of non-essential cookies. The cookies we
          do utilize are strictly tied to the functionality, security, and performance of our
          application architecture.
        </p>

        <h3 id="essential-cookies">Essential & Security Cookies</h3>
        <p>
          These cookies are strictly necessary for the platform to function and cannot be switched
          off in our systems.
        </p>
        <ul>
          <li>
            <strong>NextAuth Session Cookies:</strong> We use securely encrypted, HTTP-only cookies
            (e.g., <code>next-auth.session-token</code> and <code>next-auth.csrf-token</code>) to
            maintain your logged-in state across the platform and protect against Cross-Site Request
            Forgery (CSRF) attacks.
          </li>
          <li>
            <strong>Arcjet Security Tokens:</strong> Arcjet sets temporary security tokens to
            differentiate legitimate users from malicious bots and enforce our API rate limits.
          </li>
        </ul>

        <h3 id="preference-cookies">Preference Cookies</h3>
        <p>
          These cookies enable the website to provide enhanced functionality and personalization.
        </p>
        <ul>
          <li>
            <strong>Theme Preference:</strong> We store a lightweight local storage item or cookie
            (via <code>next-themes</code>) to remember your preference for Dark Mode or Light Mode
            across sessions.
          </li>
        </ul>

        <h3 id="analytics-cookies">Analytics Cookies</h3>
        <p>
          We use proprietary, first-party analytics to calculate Ecosystem Scores (such as tool
          upvotes and views). We do not use invasive third-party trackers (like Meta Pixel). We may
          set a local session identifier to prevent duplicate view-counts on tools and workflows
          during a single browsing session.
        </p>
      </section>

      <section id="managing-cookies">
        <h2>3. Managing Your Cookies</h2>
        <p>
          You have the right to decide whether to accept or reject non-essential cookies. However,
          because our Essential Cookies are required for NextAuth and Arcjet to function, disabling
          all cookies via your browser settings will break your ability to log in or interact with
          the platform.
        </p>
        <p>
          You can set or amend your web browser controls to accept or refuse cookies. If you choose
          to reject cookies, you may still use public areas of our website (such as the Free
          Utilities Directory), though your access to the Dashboard and Workspace features will be
          restricted.
        </p>
      </section>

      <section id="contact">
        <h2>4. Contact Us</h2>
        <p>If you have any questions about our use of cookies, please contact us at:</p>
        <ul>
          <li>
            <strong>Email:</strong>{' '}
            <a href={`mailto:${legalConfig.privacyEmail}`}>{legalConfig.privacyEmail}</a>
          </li>
        </ul>
      </section>

      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Cookie Policy | ToolHive',
            url: `${legalConfig.websiteUrl}/cookie-policy`,
          }),
        }}
      />
    </LegalLayout>
  );
}
