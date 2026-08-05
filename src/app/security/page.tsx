import React from 'react';
import { Metadata } from 'next';
import { LegalLayout, Section } from '@/components/legal/LegalLayout';
import { legalConfig } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Security Posture | ToolHive',
  description: 'An overview of the security infrastructure and protocols protecting ToolHive.',
  alternates: {
    canonical: `${legalConfig.websiteUrl}/security`,
  },
};

const SECTIONS: Section[] = [
  { id: 'overview', title: '1. Security Overview', level: 1 },
  { id: 'infrastructure', title: '2. Infrastructure & Storage', level: 1 },
  { id: 'auth-access', title: '3. Authentication & Access Control', level: 1 },
  { id: 'api-security', title: '4. Edge & API Security', level: 1 },
  { id: 'monitoring', title: '5. Monitoring & Incident Response', level: 1 },
  { id: 'vulnerability-reporting', title: '6. Vulnerability Reporting', level: 1 },
];

export default function SecurityPage() {
  return (
    <LegalLayout
      title="Security Posture"
      lastUpdated={legalConfig.lastUpdated.security}
      sections={SECTIONS}
    >
      <section id="overview">
        <h2>1. Security Overview</h2>
        <p>
          At <strong>{legalConfig.companyName}</strong>, security is integrated into every layer of
          our Next.js architecture. We employ defense-in-depth strategies to protect user data,
          secure API endpoints, and ensure the high availability of the ToolHive ecosystem.
        </p>
      </section>

      <section id="infrastructure">
        <h2>2. Infrastructure & Storage</h2>
        <p>Our core data infrastructure relies on enterprise-grade cloud providers:</p>
        <ul>
          <li>
            <strong>Encryption at Rest:</strong> All database clusters (MongoDB Atlas) utilize
            AES-256 encryption at rest.
          </li>
          <li>
            <strong>Encryption in Transit:</strong> All communications between our Edge servers,
            databases, and client browsers are encrypted using TLS 1.2 or higher (HTTPS).
          </li>
          <li>
            <strong>Asset Storage:</strong> User uploads and tool assets are securely stored and
            delivered via UploadThing's CDN, ensuring isolation and preventing malicious file
            execution.
          </li>
        </ul>
      </section>

      <section id="auth-access">
        <h2>3. Authentication & Access Control</h2>
        <p>
          We do not manage raw passwords directly. Instead, we enforce strict identity protocols:
        </p>
        <ul>
          <li>
            <strong>NextAuth Security:</strong> We utilize NextAuth.js for session management,
            enforcing HttpOnly, Secure, and SameSite cookie policies to prevent XSS and CSRF
            attacks.
          </li>
          <li>
            <strong>OAuth Integration:</strong> By supporting providers like GitHub and Google, we
            rely on industry-standard OAuth 2.0 flows.
          </li>
          <li>
            <strong>Role-Based Access Control (RBAC):</strong> The ToolHive Admin Command Center
            strictly verifies user roles (e.g., <code>SUPER_ADMIN</code>, <code>MODERATOR</code>) on
            the server-side within Next.js Layouts and API Routes before granting access to
            sensitive data mutations.
          </li>
        </ul>
      </section>

      <section id="api-security">
        <h2>4. Edge & API Security</h2>
        <p>
          To protect our backend resources from abuse and automated attacks, we employ several edge
          technologies:
        </p>
        <ul>
          <li>
            <strong>Arcjet Bot Protection:</strong> Incoming requests are analyzed by Arcjet to
            block known malicious IPs, scrapers, and automated botnets.
          </li>
          <li>
            <strong>Upstash Rate Limiting:</strong> High-traffic endpoints and AI-generation
            services are strictly rate-limited using Upstash Redis to prevent DDoS and API
            exhaustion attacks.
          </li>
          <li>
            <strong>Input Sanitization:</strong> All user-generated content (including tool
            descriptions and Markdown submissions) is rigorously parsed and sanitized on the server
            to prevent Cross-Site Scripting (XSS).
          </li>
        </ul>
      </section>

      <section id="monitoring">
        <h2>5. Monitoring & Incident Response</h2>
        <p>Visibility into our systems is critical for maintaining a secure environment:</p>
        <ul>
          <li>
            <strong>Error Tracking:</strong> We integrate Sentry across both the client and server
            to instantly detect unhandled exceptions and performance bottlenecks.
          </li>
          <li>
            <strong>Audit Logging:</strong> Administrative actions within the ToolHive OS (Admin
            Panel) are recorded in an immutable Audit Log database collection to ensure internal
            accountability.
          </li>
        </ul>
      </section>

      <section id="vulnerability-reporting">
        <h2>6. Vulnerability Reporting (Responsible Disclosure)</h2>
        <p>
          We deeply value the work of the security research community. If you have discovered a
          potential security vulnerability in ToolHive, we ask that you disclose it to us
          responsibly.
        </p>
        <p>
          Please email your findings to{' '}
          <strong>
            <a href={`mailto:${legalConfig.securityEmail}`}>{legalConfig.securityEmail}</a>
          </strong>
          . We will acknowledge your report promptly and provide an estimated timeline for a patch.
          Please do not publicly disclose the vulnerability until we have had a reasonable
          opportunity to remediate the issue.
        </p>
      </section>

      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Security Posture | ToolHive',
            url: `${legalConfig.websiteUrl}/security`,
          }),
        }}
      />
    </LegalLayout>
  );
}
