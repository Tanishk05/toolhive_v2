import React from 'react';
import { Metadata } from 'next';
import { LegalLayout, Section } from '@/components/legal/LegalLayout';
import { legalConfig } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Privacy Policy | ToolHive',
  description: 'How ToolHive collects, uses, and protects your data.',
  alternates: {
    canonical: `${legalConfig.websiteUrl}/privacy`,
  },
};

const SECTIONS: Section[] = [
  { id: 'introduction', title: '1. Introduction', level: 1 },
  { id: 'information-we-collect', title: '2. Information We Collect', level: 1 },
  { id: 'auth-data', title: 'Authentication Data', level: 2 },
  { id: 'usage-data', title: 'Automatically Collected Data', level: 2 },
  { id: 'how-we-use', title: '3. How We Use Your Data', level: 1 },
  { id: 'third-party', title: '4. Third-Party Services', level: 1 },
  { id: 'data-storage', title: '5. Data Storage & Security', level: 1 },
  { id: 'your-rights', title: '6. Your Rights', level: 1 },
  { id: 'contact', title: '7. Contact Us', level: 1 },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      lastUpdated={legalConfig.lastUpdated.privacy}
      sections={SECTIONS}
    >
      <section id="introduction">
        <h2>1. Introduction</h2>
        <p>
          At <strong>{legalConfig.companyName}</strong> ("ToolHive", "we", "us", or "our"), privacy
          is a core architectural principle, not just an afterthought. This Privacy Policy outlines
          how we collect, use, process, and protect your personal data when you access our platform,
          tools, APIs, and associated services (collectively, the "Services").
        </p>
        <p>
          By using ToolHive, you agree to the collection and use of information in accordance with
          this policy. If you do not agree with our policies, please do not use our Services.
        </p>
      </section>

      <section id="information-we-collect">
        <h2>2. Information We Collect</h2>
        <p>
          We only collect data that is strictly necessary to provide and improve our platform
          capabilities.
        </p>

        <h3 id="auth-data">Authentication & Account Data</h3>
        <p>
          ToolHive utilizes NextAuth.js for secure authentication. When you create an account, we
          collect:
        </p>
        <ul>
          <li>
            <strong>Identity Data:</strong> Your name, email address, and profile picture (if
            provided via OAuth providers like GitHub or Google).
          </li>
          <li>
            <strong>User Generated Content:</strong> Tools you submit, collections you create,
            workflows you design, and reviews you post.
          </li>
        </ul>

        <h3 id="usage-data">Automatically Collected Data (Telemetry)</h3>
        <p>
          To maintain security and monitor performance, our systems automatically collect certain
          telemetry data:
        </p>
        <ul>
          <li>
            <strong>System Logs:</strong> IP addresses, browser types, and timestamp data are logged
            temporarily for security monitoring via Upstash and Arcjet.
          </li>
          <li>
            <strong>Platform Analytics:</strong> We collect aggregated, anonymized usage data (such
            as page views, search queries, and tool upvotes) to calculate our internal Ecosystem
            Scores and Trending metrics.
          </li>
          <li>
            <strong>Error Reporting:</strong> Application crashes and unhandled exceptions are
            securely transmitted to Sentry to help our engineering team identify and patch bugs.
          </li>
        </ul>
      </section>

      <section id="how-we-use">
        <h2>3. How We Use Your Data</h2>
        <p>ToolHive uses the collected data exclusively to operate and improve the platform:</p>
        <ul>
          <li>
            To provide, maintain, and secure the Services (including bot protection and rate
            limiting).
          </li>
          <li>
            To personalize your discovery experience (e.g., populating the "Recommended For You"
            sections based on your saved collections).
          </li>
          <li>
            To communicate with you regarding security updates, account changes, or support
            inquiries (via our transactional email providers).
          </li>
          <li>
            To enforce our Terms of Service and prevent abusive activity within the ecosystem.
          </li>
        </ul>
      </section>

      <section id="third-party">
        <h2>4. Third-Party Services</h2>
        <p>
          We do not sell your personal data. We only share necessary data with trusted
          infrastructure partners to operate ToolHive:
        </p>
        <ul>
          <li>
            <strong>Authentication Providers:</strong> GitHub, Google (via NextAuth) for identity
            verification.
          </li>
          <li>
            <strong>Database Hosting:</strong> MongoDB Atlas (cloud database infrastructure).
          </li>
          <li>
            <strong>Security & Edge:</strong> Arcjet (bot protection) and Upstash Redis (rate
            limiting).
          </li>
          <li>
            <strong>File Storage:</strong> UploadThing (secure CDN for profile pictures and tool
            logos).
          </li>
          <li>
            <strong>Error Tracking:</strong> Sentry (anonymized stack traces for debugging).
          </li>
          <li>
            <strong>Payments:</strong> Stripe (if you engage with premium workspace features; we do
            not store full credit card numbers on our servers).
          </li>
        </ul>
      </section>

      <section id="data-storage">
        <h2>5. Data Storage & Security</h2>
        <p>
          Your data is stored securely in MongoDB databases equipped with encryption-at-rest and
          transport-layer security (TLS). Our architecture relies on strict Role-Based Access
          Control (RBAC), ensuring that administrative commands and sensitive data are only
          accessible to authorized internal personnel.
        </p>
        <p>
          While we strive to use commercially acceptable means to protect your Personal Data, no
          method of transmission over the Internet or electronic storage is 100% secure.
        </p>
      </section>

      <section id="your-rights">
        <h2>6. Your Rights & Data Deletion</h2>
        <p>Depending on your jurisdiction (e.g., GDPR, CCPA), you have the right to:</p>
        <ul>
          <li>Access the personal data we hold about you.</li>
          <li>Request corrections to inaccurate data.</li>
          <li>Request the complete deletion of your account and associated data.</li>
        </ul>
        <p>
          You can delete your account and all associated collections/favorites directly from your
          Dashboard settings. Alternatively, you can email{' '}
          <strong>{legalConfig.privacyEmail}</strong> to request a manual data purge.
        </p>
      </section>

      <section id="contact">
        <h2>7. Contact Us</h2>
        <p>
          If you have any questions, concerns, or requests regarding this Privacy Policy, please
          contact our privacy team:
        </p>
        <ul>
          <li>
            <strong>Email:</strong>{' '}
            <a href={`mailto:${legalConfig.privacyEmail}`}>{legalConfig.privacyEmail}</a>
          </li>
          <li>
            <strong>Mailing Address:</strong> {legalConfig.companyAddress}
          </li>
        </ul>
      </section>

      {/* JSON-LD Schema for Privacy Policy */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Privacy Policy | ToolHive',
            url: `${legalConfig.websiteUrl}/privacy`,
            publisher: {
              '@type': 'Organization',
              name: legalConfig.companyName,
              logo: {
                '@type': 'ImageObject',
                url: `${legalConfig.websiteUrl}/logo.png`,
              },
            },
          }),
        }}
      />
    </LegalLayout>
  );
}
