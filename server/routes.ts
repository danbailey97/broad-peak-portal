import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD, DEMO_DOMAIN, TEST_USERS, TEST_DOMAIN, TEST_EMAIL, TEST_NAME, testLoginPasswordOk, demoTickets, isDemo } from './demo';
import { mountTeam, projectsEnabled } from './team.js';
import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuid } from 'uuid';

// ─── CYBERSMART KB ──────────────────────────────────────────────────────────
const CS_KB_URLS: string[] = [
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRfGAK/onboarding",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRgGAK/technical-support",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRhGAK/certifications",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRiGAK/cybersecurity-learning-centre",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRuGAK/user-guides",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRzGAK/faqs",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS0GAK/getting-started",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS4GAK/cybersmart-active-protect",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS5GAK/cybersmart-dashboard",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS6GAK/cybersmart-failing-checks",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS7GAK/cybersmart-learn",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS8GAK/smart-policies",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzSEGA0/cyber-insurance",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzSFGA0/cyber-essentials",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzSGGA0/cyber-essentials-plus",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000KzSHGA0/iasme-gdpr",
  "https://support.cybersmart.co.uk/s/topic/0TO8e000000kA0eGAE/cybersmart-international",
  "https://support.cybersmart.co.uk/s/topic/0TOPx0000001NU1OAM/new-improved-cybersmart-active-protect",
  "https://support.cybersmart.co.uk/s/topic/0TOPx0000001NXFOA2/desktop",
  "https://support.cybersmart.co.uk/s/topic/0TOPx0000001NXGOA2/mobile",
  "https://support.cybersmart.co.uk/s/topic/0TOPx0000001NgvOAE/legacy-active-protect",
  "https://support.cybersmart.co.uk/s/article/What-to-expect-during-your-Cyber-Essentials-Plus-Audit",
  "https://support.cybersmart.co.uk/s/article/How-to-Install-New-Improved-CyberSmart-Active-Protect",
  "https://support.cybersmart.co.uk/s/article/Deploying-CyberSmart-Active-Protect-CAP---Microsoft-Intune",
  "https://support.cybersmart.co.uk/s/article/How-to-check-the-Status-of-a-user-s-Device",
  "https://support.cybersmart.co.uk/s/article/How-to-Check-the-Last-Check-in-Date-for-a-Device",
  "https://support.cybersmart.co.uk/s/article/How-to-activate-and-deactivate-the-CyberSmart-Active-Protect-for-users",
  "https://support.cybersmart.co.uk/s/article/How-do-I-download-a-CSV-report-of-the-organisation",
  "https://support.cybersmart.co.uk/s/article/Do-I-need-the-CyberSmart-Active-Protect-to-achieve-Cyber-Essentials",
  "https://support.cybersmart.co.uk/s/article/How-do-I-mark-devices-as-manually-resolved",
  "https://support.cybersmart.co.uk/s/article/How-to-Update-New-Improved-CyberSmart-Active-Protect",
  "https://support.cybersmart.co.uk/s/article/How-to-Reset-Multi-Factor-Authentication-MFA-for-Dashboard-Login",
  "https://support.cybersmart.co.uk/s/article/What-is-the-CyberSmart-mobile-app",
  "https://support.cybersmart.co.uk/s/article/How-To-Uninstall-New-Improved-Active-Protect-Mac",
  "https://support.cybersmart.co.uk/s/article/What-Security-Controls-does-the-CyberSmart-Active-Protect-app-run-on-Mac-and-Windows-devices",
  "https://support.cybersmart.co.uk/s/article/Introducing-CyberSmart-Patch",
  "https://support.cybersmart.co.uk/s/article/How-to-Uninstall-New-Improved-Active-Protect-Windows",
  "https://support.cybersmart.co.uk/s/article/Cyber-Essentials-Plus-Pre-Audit-Checklist-Qualys",
  "https://support.cybersmart.co.uk/s/article/Completing-the-Cyber-Essentials-questionnaire",
  "https://support.cybersmart.co.uk/s/article/How-to-add-users",
  "https://support.cybersmart.co.uk/s/article/What-data-does-the-CyberSmart-Active-Protect-collect",
  "https://support.cybersmart.co.uk/s/article/Dashboard-Roles-Permissions",
  "https://support.cybersmart.co.uk/s/article/What-Is-User-Based-Attribution",
  "https://support.cybersmart.co.uk/s/article/How-does-our-Software-Report-feature-work",
  "https://support.cybersmart.co.uk/s/article/New-Look-NIS2-Assessment",
  "https://support.cybersmart.co.uk/s/article/Can-I-use-my-own-scanning-tools-for-the-assessment",
  "https://support.cybersmart.co.uk/s/article/What-happens-if-I-need-to-re-take-Cyber-Essentials-or-Cyber-Essentials-Plus",
  "https://support.cybersmart.co.uk/s/article/Cyber-Essentials-Willow-vs-Danzell-what-changed-in-the-CE-remediation-process",
  "https://support.cybersmart.co.uk/s/article/2026-Certification-Changes-What-you-need-to-know",
  "https://support.cybersmart.co.uk/s/article/MacOS-RMM-Deployment-Script-and-Steps",
  "https://support.cybersmart.co.uk/s/article/Cyber-Insurance-Journey",
  "https://support.cybersmart.co.uk/s/article/CyberSmart-Policies",
  "https://support.cybersmart.co.uk/s/article/How-to-add-user-groups",
  "https://support.cybersmart.co.uk/s/article/What-s-covered-by-the-insurance",
  "https://support.cybersmart.co.uk/s/article/CyberSmart-cyber-insurance",
  "https://support.cybersmart.co.uk/s/article/User-Groups-Smart-Policies",
  "https://support.cybersmart.co.uk/s/article/What-is-CyberSmart-Academy",
  "https://support.cybersmart.co.uk/s/article/App-Version-Management",
  "https://support.cybersmart.co.uk/s/article/How-do-CyberSmart-Reports-Work",
  "https://support.cybersmart.co.uk/s/article/CyberSmart-Phish-FAQ-for-Partners",
  "https://support.cybersmart.co.uk/s/article/Introducing-CyberSmart-Learn",
  "https://support.cybersmart.co.uk/s/article/Need-help-with-the-Qualys-Report",
  "https://support.cybersmart.co.uk/s/article/Cyber-Essentials-Plus-Pre-Audit-Checklist",
  "https://support.cybersmart.co.uk/s/article/How-To-Schedule-a-Cyber-Essentials-Plus-Audit",
  "https://support.cybersmart.co.uk/s/article/Company-Scope-for-Cyber-Essentials-Cyber-Essentials-Plus",
  "https://support.cybersmart.co.uk/s/article/How-to-Find-the-Operating-System-Version-on-Your-Device",
  "https://support.cybersmart.co.uk/s/article/Active-Protect",
  "https://support.cybersmart.co.uk/s/article/User-and-admin-accounts-for-Cyber-Essentials",
  "https://support.cybersmart.co.uk/s/topiccatalog",
];

function scoreCsUrl(url: string, query: string): number {
  const slug = url.toLowerCase()
    .replace('https://support.cybersmart.co.uk/s/article/', '')
    .replace('https://support.cybersmart.co.uk/s/topic/', '')
    .replace(/[^a-z0-9]+/g, ' ');
  const words = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  return words.reduce((score, w) => score + (slug.includes(w) ? 1 : 0), 0);
}

function findCsUrls(query: string, n = 4): string[] {
  return CS_KB_URLS
    .map(url => ({ url, score: scoreCsUrl(url, query) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map(x => x.url);
}

async function fetchCsPage(url: string): Promise<{ title: string; content: string; url: string }> {
  try {
    const res = await directFetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BroadPeakPortal/1.0)', Accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
      ...fetchOpts(),
    }) as any;
    if (!res.ok) return { title: '', content: '', url };
    const html = await res.text() as string;
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s*\|.*$/, '').replace('CyberSmart', '').trim() || url.split('/').pop() || url : url.split('/').pop() || url;
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ').trim().slice(0, 3000);
    return { title, content: clean, url };
  } catch { return { title: '', content: '', url }; }
}

// ─── ARCTIC WOLF KB ──────────────────────────────────────────────────────────
const AW_KB_URLS: string[] = ["https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/aurora-endpoint-security-overview", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/aurora-endpoint-security-overview/key-features-of-aurora-endpoint-security", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/aurora-endpoint-security-overview/aurora-endpoint-security-architecture", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/aurora-endpoint-security-overview/how-aurora-endpoint-security-uses-advanced-technology-to-protect-users-and-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-protect-desktop/key-features-of-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-protect-desktop/architecture-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-mobile-threat-defense", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-focus/key-features-of-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-focus/architecture-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/overview-and-architecture/what-is-aurora-focus/data-flow-detecting-and-responding-to-events-and-storing-event-dataaurora-focus-3.x-and-later", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/introduction", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/dashboards", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/protection", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/assets", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/reports", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/policies", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-console-overview/settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-endpoint-security-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-protect-desktop/root-certificates-required-for-the-aurora-protect-agent-for-windows", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-endpoint-security-network", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/tenant-prerequisites/aurora-endpoint-security-proxy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration/default-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration/export-import-or-reset-the-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration/export-import-or-reset-the-configuration/export", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration/export-import-or-reset-the-configuration/import", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/configuration/export-import-or-reset-the-configuration/reset", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/access-the-aurora-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/sign-in-to-the-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-the-default-authentication-policies-for-your-tenant", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/configure-otp-authentication-for-the-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/configure-idp-saml-authentication-for-the-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/add-an-authenticator", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/add-an-authenticator/considerations-for-adding-saml-authenticators", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-an-idp-saml-authenticator-to-enable-idp-initiated-access-for-the-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/generate-a-new-sso-callback-url", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/entra-saml", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/okta-oidc", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/okta-saml", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/onelogin-oidc", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/onelogin-saml", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/pingone-oidc", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment/pingone-saml", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/configure-authentication-for-sign-in/remove-otp-authentication-for-sign-in-to-the-endpoint-defense-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/add-a-user-policy-for-authentication", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/custom-authentication", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/custom-authentication/configure-custom-authentication", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/custom-authentication/migrate-external-idps-from-custom-authentication-to-an-authenticator", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/authentication/custom-authentication/migrate-custom-authentication-settings-to-the-authenticators-list", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/administrator-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/administrator-configuration/add-an-administrator", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/administrator-configuration/permissions-of-default-administrator-roles", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/administrator-configuration/add-a-role", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/administrator-configuration/configure-session-and-idle-timeout-limits", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/add-and-configure-a-zone", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/create-a-device-query-that-matches-the-conditions-of-the-legacy-zone", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/create-a-new-zone-to-replace-the-legacy-zone", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/identify-and-organize-zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/identify-and-organize-zones/zones-that-can-be-deleted", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/identify-and-organize-zones/zones-that-are-not-used-for-device-policy-assignment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/identify-and-organize-zones/zones-that-are-used-for-device-policy-assignment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/identify-and-organize-zones/zones-that-are-used-for-update-policy-assignment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/troubleshooting-new-zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/troubleshooting-new-zones/discrepancies-exist-between-the-devices-in-the-legacy-zone-and-the-device-query", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/migrate-from-legacy-zones-to-new-zones/troubleshooting-new-zones/in-the-zone-device-policy-assignments-are-in-an-incorrect-order", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/testing-your-aurora-protect-desktop-deployment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/testing-your-aurora-protect-desktop-deployment/create-an-aurora-protect-desktop-test-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/testing-your-aurora-protect-desktop-deployment/exclusions-and-when-to-use-them", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policies", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-malware-protection-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-memory-protection-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-memory-protection-settings/windows-examples-of-wildcards-used-inmemory-protection-exclusions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-memory-protection-settings/macos-examples-of-wildcards-used-in-memory-protection-exclusions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-script-control-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-script-control-settings/examples-of-script-control-exclusions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-external-device-control-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-application-control-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/device-policy-settings/device-policy-agent-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/install-the-windows-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/windows-installation-parameters", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/install-aurora-protect-using-group-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/install-aurora-protect-using-group-policy/install-orca", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/install-aurora-protect-using-group-policy/create-a-transform-file-with-orca", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-windows/install-aurora-protect-using-group-policy/create-the-software-install-gpo", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-macos", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-macos/install-the-aurora-protect-desktop-agent-for-macos", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-macos/install-the-aurora-protect-desktop-agent-for-macos/aurora-protect-desktop-configuration-requirements-for-macos-and-later", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-macos/install-the-aurora-protect-desktop-agent-for-macos/commands-for-installing-the-macos-agent-using-the-command-line", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-macos/troubleshooting-macos-installations", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/linux-installation-prerequisites", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/linux-installation-prerequisites/create-a-configuration-filefor-the-linux-agent-installation", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/enable-linux-secure-boot", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/install-the-linux-agentautomatically", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/install-the-linux-agentmanually", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/updating-the-linux-driver", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/updating-the-linux-driver/automatically-update-the-linux-driver", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/updating-the-linux-driver/manually-update-the-linux-driver", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/upgrade-the-linux-agent-manually", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/linux-commandsfor-the-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/troubleshooting-linux-agent-installations", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/troubleshooting-linux-agent-installations/start-the-ui-manually", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/installing-the-aurora-protect-desktop-agent-for-linux/troubleshooting-linux-agent-installations/error-multilib-version-problems-found", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-protect-desktop/require-users-to-provide-a-password-to-remove-the-aurora-protect-desktop-and-aurora-focus-agents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/install-the-aurora-focus-agent-on-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/install-the-aurora-focus-agent-on-devices/configuration-requirements-for-macos-11.x-and-later", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/install-the-aurora-focus-agent-on-devices/os-commands-for-the-aurora-focus-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/enable-and-configure-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/enable-and-configure-aurora-focus/aurora-focus-sensors", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/enable-and-configure-aurora-focus/aurora-focus-optional-sensors", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/enable-and-configure-aurora-focus/data-structures-that-aurora-focus-uses-to-identify-threats", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/transition-aurora-focus-devices-from-detection-rule-sets-to-the-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/create-a-behavioral-detection-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/create-a-behavioral-detection-policy/automated-responses-by-detection-type", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/bulk-change-mitre-technique-configurations-in-a-bde-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/reviewing-and-searching-for-alerts-generated-by-the-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/configure-exceptions-for-the-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/approve-updates-to-the-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/setting-up-aurora-focus/configuring-the-aurora-focus-behavioral-detection-engine/additional-resources-for-bde", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/manage-updates-for-the-aurora-protect-desktop-and-aurora-focus-agents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/manage-updates-for-the-aurora-protect-desktop-and-aurora-focus-agents/considerations-for-testing-agent-updates", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/manage-updates-for-the-aurora-protect-desktop-and-aurora-focus-agents/update-rule-behavior-with-zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/manage-updates-for-the-aurora-protect-desktop-and-aurora-focus-agents/examples-of-update-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/best-practices-for-deploying-aurora-protect-desktop-on-windows-virtual-machines", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/best-practices-for-deploying-aurora-protect-desktop-on-windows-virtual-machines/requirements-and-considerations-for-using-aurora-protect-desktop-on-virtual-machines", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/best-practices-for-deploying-aurora-protect-desktop-on-windows-virtual-machines/deploy-aurora-protect-desktop-on-virtual-machines", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/best-practices-for-deploying-aurora-protect-desktop-on-windows-virtual-machines/update-aurora-protect-desktop-on-cloned-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/using-rmm-solutions-to-install-the-endpoint-defense-agents-on-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/using-rmm-solutions-to-install-the-endpoint-defense-agents-on-devices/use-datto-rmm-to-install-or-remove-the-endpoint-defense-agents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/using-rmm-solutions-to-install-the-endpoint-defense-agents-on-devices/use-kaseya-vsa-10-to-install-or-remove-the-endpoint-defense-agents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/connect-aurora-endpoint-security-to-an-external-service", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/connect-aurora-endpoint-security-to-an-external-service/connect-aurora-endpoint-security-to-mimecast", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/connect-aurora-endpoint-security-to-an-external-service/add-and-configure-an-okta-connector", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-endpoint-security-setup-guide/download-aurora-software", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/compatibility-matrix/aurora-endpoint-security-compatibility-matrix", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/compatibility-matrix/aurora-endpoint-security-compatibility-matrix/aurora-protect-agent-compatibility-matrix", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/compatibility-matrix/aurora-endpoint-security-compatibility-matrix/aurora-focus-agent-compatibility-matrix", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/supported-linux-kernels/aurora-protect-desktop-supported-linux-drivers-and-kernels", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/benefits-of-upgrading-to-aurora-protect-3.x", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x/preparing-your-test-environment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x/aurora-protect-agent-version-3.x-upgrade-paths", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x/configure-and-test-memory-protection", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x/configure-and-test-macro-detection-windows-only", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/upgrade-to-aurora-protect-3.x/configure-and-test-macro-detection-windows-only/migrate-script-control-macro-exclusions-to-the-new-memory-protection-configuration-windows-only", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/aurora-protect-desktop-upgrade/troubleshooting-aurora-protect-desktop-3.x", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/getting-started-behavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/behavioral-detection-policies", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/creating-a-behavioral-detection-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/creating-a-behavioral-detection-policy/detection-and-response-tab-behavioral-detection-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/creating-a-behavioral-detection-policy/assigned-device-policy-tab-behavioral-detection-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/importing-custom-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/adding-exceptions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/managing-detection-rule-updates", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/viewing-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-getting-started/best-practice-tuning-your-environment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/about-thebehavioral-detection-engine", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/behavioral-detection-engine-features", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/transitioning-to-the-bde-from-the-legacy-ruleset-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/managing-exceptions-and-tuning-your-environment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/using-cylance-exclusion-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/viewing-bde-detections-on-the-alerts-screen", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/behavioral-detection-engine-migration/importing-custom-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/aurora-protect-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/aurora-focus-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/aurora-endpoint-security-support-for-legacy-systems", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/cylanceon-prem-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/cylancehybrid-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/lifecycle-reference-guide/aurora-endpoint-security-software-lifecycle/aurora-engine-software-lifecycle", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-security-setup/safe-deployment-practices/aurora-endpoint-security-safe-deployment-practices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-endpoint-security-console-and-platform-services-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-endpoint-security-console-and-platform-services-release-notes/aurora-endpoint-security-console-and-platform-services-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-endpoint-security-console-and-platform-services-release-notes/aurora-endpoint-security-console-and-platform-services-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-windows-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-windows-release-notes/aurora-protect-agent-for-windows-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-windows-release-notes/aurora-protect-agent-for-windows-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-linux-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-linux-release-notes/aurora-protect-agent-for-linux-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-linux-release-notes/aurora-protect-agent-for-linux-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-macos-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-macos-release-notes/aurora-protect-agent-for-macos-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-protect-release-notes/aurora-protect-agent-for-macos-release-notes/aurora-protect-agent-for-macos-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-focus-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-focus-release-notes/aurora-focus-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/aurora-focus-release-notes/aurora-focus-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/release-notes-aurora-protect-and-aurora-focus-for-windows-devices-with-arm64", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-endpoint-security-release-notes/release-notes-aurora-protect-and-aurora-focus-for-windows-3.4-mr1", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-dashboards", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-dashboards/key-features-of-aurora-endpoint-security-dashboards", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-dashboards/create-a-dashboard", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-dashboards/share-a-dashboard", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-alerts-across-aurora-endpoint-security-services", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-alerts-across-aurora-endpoint-security-services/how-aurora-endpoint-security-groups-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-alerts-across-aurora-endpoint-security-services/view-and-manage-aggregatedalerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-alerts-across-aurora-endpoint-security-services/view-and-manage-aggregatedalerts/use-the-ai-powered-aurora-security-assistant-to-investigate-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-alerts-across-aurora-endpoint-security-services/view-and-manage-aggregatedalerts/status-changes-for-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/manage-aurora-protect-desktop-and-aurora-focus-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/manage-zones", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/configure-device-lifecycle-management", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/view-a-list-of-applications-installed-on-aurora-protect-desktop-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/remove-a-registered-fido-device-for-a-user-account", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/discover-unprotected-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/discover-unprotected-devices/enable-unprotected-device-discovery", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-users-devices-and-groups/discover-unprotected-devices/configure-your-environment-to-view-the-device-os-and-os-version-of-managed-unprotected-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/manage-aurora-protect-desktop-threat-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/manage-aurora-protect-desktop-threat-alerts/threat-indicators", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/manage-aurora-protect-desktop-script-control-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/manage-aurora-protect-desktop-script-control-alerts/script-score", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/manage-aurora-protect-desktop-external-device-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/threat-protection", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/threat-protection/endpoint-defense-score", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/threat-protection/unsafe-and-abnormal-files", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/threat-protection/file-classification", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/evaluate-the-risk-level-of-a-file", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/use-aurora-protect-desktop-to-manage-threats/using-aurora-protect-desktop-reports", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-safe-and-unsafe-lists-for-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-safe-and-unsafe-lists-for-aurora-protect-desktop/add-a-file-to-the-aurora-protect-desktop-global-quarantine-or-global-safe-list", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-safe-and-unsafe-lists-for-aurora-protect-desktop/add-a-file-to-the-aurora-protect-desktop-local-quarantine-or-local-safe-list", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-safe-and-unsafe-lists-for-aurora-protect-desktop/add-a-certificate-to-the-aurora-protect-desktop-global-safe-list", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/aurora-focus-sensors", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/aurora-focus-optional-sensors", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/data-structures-that-aurora-focus-uses-to-identify-threats", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/view-devices-that-are-enabled-for-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data/create-an-instaquery", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data/create-an-instaquery/using-the-instaquery-facet-breakdown", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data/create-an-advanced-query", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data/create-an-advanced-query/supportedeql-syntaxfor-advanced-query", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/using-instaqueryand-advanced-query-to-analyze-artifact-data/create-an-advanced-query/sample-aurora-focus-eql-queries", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/view-focus-data", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/analyzing-data-collected-by-aurora-focus/view-and-download-files-that-aurora-focus-has-retrieved", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/create-a-detection-rule-set", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/create-a-detection-rule-set/event-responses", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/view-and-manage-detections", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/sample-detection-rule", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/states", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/functions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/field-operators", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/operands-facet-value-extractors", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/artifacts-of-interest", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/paths", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/creating-custom-detection-rules/create-and-manage-detection-rules-and-exclusions/filters", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/create-a-detection-exception", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/deploy-a-package-to-collect-data-from-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/create-a-package-playbook-to-respond-to-events", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/lock-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/lock-a-device/fully-lock-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/lock-a-device/partially-lock-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/unlock-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/unlock-a-device/manually-unlock-an-endpoint-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/unlock-a-device/remotely-unlock-an-endpoint-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/sending-actions-to-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/sending-actions-to-a-device/start-a-remote-response-session", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/using-aurora-focus-to-detect-and-respond-to-events/sending-actions-to-a-device/reserved-commands-for-remote-response", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/aurora-focus-behavioral-detection-engine-detection-rules", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/auditing-administrator-actions", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/auditing-administrator-actions/view-the-audit-log", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/auditing-administrator-actions/audit-log-information-general-administration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/auditing-administrator-actions/audit-log-information-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/auditing-administrator-actions/audit-log-information-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs/manage-logs-for-the-aurora-protect-desktop-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs/manage-logs-for-the-aurora-protect-desktop-agent/enable-verbose-logging-on-an-aurora-protect-desktop-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs/manage-logs-for-the-aurora-protect-desktop-agent/linux-logging", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs/manage-logs-for-the-aurora-protect-desktop-agent/linux-logging/set-the-logging-level", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/managing-logs/manage-logs-for-the-aurora-protect-desktop-agent/linux-logging/collect-agent-log-filesfrom-linux-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/send-events-to-a-siem-solution-or-syslog-server", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/enable-access-to-the-endpoint-defense-user-api", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/using-the-arctic-wolf-support-collection-tool", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/remove-the-aurora-protect-desktop-agent-from-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/re-register-a-linux-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/troubleshoot-update-status-and-connectivity-issues-with-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/a-large-number-of-dyld-injection-violations-are-reported-by-linux-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/time-zone-variances-for-aurora-protect-desktop", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/folder-exclusions-when-using-aurora-protect-desktop-with-third-party-security-products", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-protect-desktop/linux-driver-is-not-loaded.-upgrade-the-driver-package.", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-focus/troubleshooting-issues-with-the-aurora-focus-agent-on-linux", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-focus/removing-the-aurora-focus-agent-from-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/troubleshooting-aurora-endpoint-security/troubleshooting-aurora-focus/removing-the-aurora-focus-agent-from-a-device/removing-the-aurora-focus-agent-from-a-macos-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/third-party-software-attributions/protect", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-endpoint-defense-administrator-guide/third-party-software-attributions/focus", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-end-user-guide/using-aurora-endpoint-security-as-an-end-user", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-end-user-guide/what-are-the-aurora-endpoint-security-agents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-end-user-guide/what-are-the-aurora-endpoint-security-agents/status-icons-of-the-aurora-protect-desktop-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/release-notes/whats-new-in-aurora-managed-endpoint-defense", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/release-notes/fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/release-notes/aurora-managed-endpoint-defense-protection-enhancements", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/release-notes/aurora-managed-endpoint-defense-protection-enhancements/previous-aurora-managed-endpoint-defense-protection-enhancements", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/aurora-managed-endpoint-defense-requirements", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/system-requirements", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/aurora-managed-endpoint-defense-on-demand", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/configuration-and-firewall-settings-for-aurora-managed-endpoint-defense-syslog-mirroring", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/aurora-managed-endpoint-defense-email-addresses-to-allow", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/overview/onboarding-and-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/log-in-to-the-endpoint-defense-console-to-use-aurora-managed-endpoint-defense", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/dashboard", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/managing-incidents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/managing-incidents/respond-to-escalated-incidents", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/managing-incidents/export-incident-reports", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/view-or-download-aurora-managed-endpoint-defense-reports", "https://docs.arcticwolf.com/en/aurora-endpoint-security/managed-endpoint-defense/manage-escalation-groups", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/_", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/_/aurora-multi-tenant-console-mtc-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/_/aurora-multi-tenant-console-mtc-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/what-is-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/add-an-authenticator", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/add-an-authenticator/considerations-for-adding-saml-authenticators", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/add-an-authenticator/settings-to-configure-saml-using-an-idp", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/add-an-authenticator/settings-to-configure-an-adfs-trust", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/add-an-authenticator/regenerate-the-enrollment-secret-for-a-userwith-otp-authentication", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/create-an-authentication-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/assign-an-authentication-policy", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/generate-a-new-sso-callback-urlfor-an-authenticator", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/enhanced-authentication-sign-in-for-the-aurora-multi-tenant-console/update-the-domain-in-a-legacy-sso-callback-url-in-the-idp-environment", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/view-and-manage-your-account", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-alerts-in-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-alerts-in-the-aurora-multi-tenant-console/how-the-aurora-multi-tenant-console-groups-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-alerts-in-the-aurora-multi-tenant-console/view-and-manage-aggregatedalerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-alerts-in-the-aurora-multi-tenant-console/view-and-manage-aggregatedalerts/status-changes-for-alerts", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/create-a-tenant", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/manage-tenant-threats-from-a-global-list", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/manage-tenant-services", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/enable-aurora-managed-endpoint-defense-for-a-tenant", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/create-tenant-users", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/use-support-login-to-log-in-as-a-tenant-or-tenant-user", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-tenants-in-the-aurora-multi-tenant-console/shut-down-a-tenant", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/creating-partner-users-in-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/creating-partner-users-in-the-aurora-multi-tenant-console/create-a-partner-user", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/creating-partner-users-in-the-aurora-multi-tenant-console/create-and-customize-partner-roles", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/creating-partner-users-in-the-aurora-multi-tenant-console/permissions-for-user-roles", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/create-a-report", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/create-a-report/view-or-download-aurora-managed-endpoint-defense-reports-in-the-mtc", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-device-policies", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-device-policies/create-a-device-policy-template", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-device-policies/apply-a-device-policy-template-to-a-tenant", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-device-policies/assign-a-device-policy-to-a-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-device-policies/device-policy-settings", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates/create-a-linked-policy-template", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates/link-a-linked-policy-template-with-multiple-tenants", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates/unlink-a-linked-policy-template-from-tenants", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates/update-a-linked-policy-template", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-linked-policy-templates/delete-a-linked-policy-template", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/create-a-bulk-update-request", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/generating-an-api-token-for-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/view-aurora-managed-endpoint-defense-dashboards-in-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/view-aurora-managed-endpoint-defense-dashboards-in-the-aurora-multi-tenant-console/use-the-device-health-score-by-tenant-widget", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/view-aurora-managed-endpoint-defense-dashboards-in-the-aurora-multi-tenant-console/use-the-tenant-incident-volume-widget", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-aurora-managed-endpoint-defense-incidents-in-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-aurora-managed-endpoint-defense-incidents-in-the-aurora-multi-tenant-console/respond-to-escalated-incidentsin-the-aurora-multi-tenant-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/aurora-multi-tenant-console/managing-aurora-managed-endpoint-defense-incidents-in-the-aurora-multi-tenant-console/manage-aurora-managed-endpoint-defense-escalation-groups", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/release-notes/cylancehybrid-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/release-notes/cylancehybrid-release-notes/cylancehybrid-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/release-notes/cylancehybrid-release-notes/cylancehybrid-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-release-notes", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-release-notes/cylancehybrid-fixed-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-release-notes/cylancehybrid-known-issues", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/what-is-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-architecture", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/setting-upthe-cylancehybrid-application", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-system-requirements", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-system-requirements/firewall-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/cylancehybrid-system-requirements/considerations-for-managing-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/cylancehybrid-files-and-license", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/importing-a-cylancehybrid-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/importing-a-cylancehybrid-configuration/export-a-cylancehybrid-1.x-configuration", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/importing-a-cylancehybrid-configuration/configuration-settings-exported-from-cylancehybrid-1.x", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/install-kubernetes-and-the-container-environment-for-cylancehybrid-while-connected-to-the-internet", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/install-kubernetes-and-the-container-environment-for-cylancehybrid-using-a-downloaded-setup-file", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-cylancehybrid-application/install-the-cylancehybrid-application", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/upgrading-your-cylancehybrid-version", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/upgrading-your-cylancehybrid-version/upgrade-a-cylancehybrid-version-2.x-to-a-higher-version", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/upgrading-your-cylancehybrid-version/upgrade-a-cylancehybrid-version-1.x-to-version-2.x", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/configuring-the-cylancehybrid-application", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/configuring-the-cylancehybrid-application/configure-dns", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/configuring-the-cylancehybrid-application/configure-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/configuring-the-cylancehybrid-application/active-directory-sign-in-types", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/use-the-cylancehybrid-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/use-the-cylancehybrid-console/cylancehybrid-log-files", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/use-the-cylancehybrid-console/cylancehybrid-log-files/download-a-support-bundle-from-the-cylancehybrid-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/use-the-cylancehybrid-console/cylancehybrid-log-files/download-a-support-bundle-from-the-command-line-on-the-cylancehybrid-instance", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/signin-to-the-status-page", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/update-an-sslcertificate", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/change-the-ssl-certificate-cipher-mode", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/configure-a-proxy-server", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/enable-or-disable-maintenance-mode", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/enable-or-disable-the-cache", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/change-the-logging-level", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/using-the-cylancehybrid-status-page/change-thepassword-of-thelocal-user-account", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/steps-to-install-the-device-agents-that-communicate-with-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices/import-the-cylancehybrid-ca-certificate", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices/if-you-will-install-aurora-focus-add-registry-entries-on-the-windows-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices/install-the-aurora-protect-desktop-agent-on-the-windows-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices/install-the-aurora-focus-agenton-the-windows-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-windows-devices/install-the-aurora-focus-agenton-the-windows-device/take-ownership-of-the-aurora-protect-desktop-registry-folder-for-windows", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices/install-the-cylancehybrid-ca-certificateon-the-macos-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices/create-a-macos-configuration-file", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices/install-the-aurora-protect-desktop-agent-for-macos", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices/install-the-aurora-protect-desktop-agent-for-macos-from-the-command-line", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-macos-devices/install-the-aurora-focus-agent-for-macos", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/convert-and-distribute-the-cylancehybrid-ca-certificate", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/convert-and-distribute-the-cylancehybrid-ca-certificate/mono-for-linux-steps", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/convert-and-distribute-the-cylancehybrid-ca-certificate/mono-for-windows-steps", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/create-the-config_defaults.txt-file", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/install-the-linux-agent", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/installing-the-agents-that-communicate-with-cylancehybrid/installing-agents-on-linux-devices/install-the-aurora-focus-agent-on-the-linux-device", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/troubleshooting", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/troubleshooting/the-aurora-protect-desktop-agent-is-not-communicating-with-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/troubleshooting/the-aurora-focus-agent-is-not-communicating-with-cylancehybrid", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/troubleshooting/the-cylancehybrid-application-is-not-communicating-with-the-aurora-endpoint-security-management-console", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/troubleshooting/thebrowser-is-reporting-an-insecure-webpage", "https://docs.arcticwolf.com/en/aurora-endpoint-security/cylancehybrid/third-party-products-and-licenses", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/contacts", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration/site-list", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration/sensor-list", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration/scanner-list", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration/virtual-sensors", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/site-configuration/virtual-scanners", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/endpoint-configuration", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/cloud-configuration", "https://docs.arcticwolf.com/en/onboarding-portal/onboarding-portal/complete-your-profile-in-the-onboarding-portal/internet-exposure", "https://docs.arcticwolf.com/en/managed-detection-and-response-mdr/managed-detection-and-response", "https://docs.arcticwolf.com/en/managed-detection-and-response-mdr/make-a-warranty-request", "https://docs.arcticwolf.com/en/incident-readiness-and-response/incident-readiness-and-response-overview/incident-readiness-and-response", "https://docs.arcticwolf.com/en/incident-readiness-and-response/incident-readiness-and-response-overview/incident-readiness-and-response/arctic-wolf-incident-response", "https://docs.arcticwolf.com/en/incident-readiness-and-response/incident-readiness-and-response-overview/incident-readiness-and-response/incident-response-retainer", "https://docs.arcticwolf.com/en/incident-readiness-and-response/incident-readiness-and-response-overview/incident-readiness-and-response/jumpstart-retainer-walkthrough", "https://docs.arcticwolf.com/en/incident-readiness-and-response/incident-readiness-and-response-overview/incident-readiness-and-response/incident360-retainer-walkthrough", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/ir-planner--prospects", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/ir-planner--prospects/create-an-ir-plan--prospects", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/ir-planner--prospects/export-an-ir-plan--prospects", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/ir-planner--prospects/ir-planner-components", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-files--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-files--cyber-jumpstart-portal/add-a-file--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-files--cyber-jumpstart-portal/update-a-file--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-files--cyber-jumpstart-portal/remove-a-file--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-users--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-users--cyber-jumpstart-portal/add-a-user--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-users--cyber-jumpstart-portal/edit-user-permissions--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-users--cyber-jumpstart-portal/delete-a-user--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/manage-users--cyber-jumpstart-portal/msp-administration--cyber-jumpstart-portal", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/allowlist-ip-addresses--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/configure--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/scan-for-vulnerabilities--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/edit-scan-locations--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/view-vulnerabilities--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-threat-scanner/upgrade-subscription--jumpstart-threat-scanner", "https://docs.arcticwolf.com/en/incident-readiness-and-response/prospect-documentation/arctic-wolf-prospects/cyber-jumpstart-portal/jumpstart-guides", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/overview", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans/configure---manual", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans/configure---terraform-script", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans/configure---cli", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans/enable-terraform-debugging", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/aws-cloud-scans/remove-terraform-configuration", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/google-cloud-platform-scans", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/configure---manual", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/configure---terraform-script", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/refresh-credentials", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/enable-terraform-debugging", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/manage-terraform-configuration", "https://docs.arcticwolf.com/en/cloud-security-posture-management-cspm/microsoft-azure-cloud-scans/remove-terraform-configuration", "https://docs.arcticwolf.com/en/product-updates/product-updates", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/arctic-wolf-appliances/physical-appliances", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/arctic-wolf-appliances/virtual-appliances", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn101-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn201-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn201-10g-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn202-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn202-10g-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn202-4-x-10g-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn301-10g-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn1000-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/internal-tap-deployment/awn1000-10g-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn101-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn201-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn201-10g-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn202-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn202-10g-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn203-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn301-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn301-10g-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn1000-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn1000-10g-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/mirroring-deployment/awn1000-40g-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/sensor-replacement", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/sensor-replacement/awn200-to-awn201-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/sensor-replacement/awn200-to-awn201-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/sensor-replacement/awn200-to-awn202-sensor--internal-tap", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/physical-sensors/sensor-replacement/awn200-to-awn202-sensor--mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor/install-a-vsensor--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor/install-a-vsensor--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor/install-a-vsensor--azure-csp-direct-share", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor/install-a-vsensor--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/install-a-vsensor/install-a-vsensor--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/configure-vsensor-mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/reconfigure-a-vsensor", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/reconfigure-a-vsensor/reconfigure-a-vsensor--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/reconfigure-a-vsensor/reconfigure-a-vsensor--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/reconfigure-a-vsensor/reconfigure-a-vsensor--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/reconfigure-a-vsensor/reconfigure-a-vsensor--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/uninstall-a-vsensor", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/uninstall-a-vsensor/uninstall-a-vsensor--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/uninstall-a-vsensor/uninstall-a-vsensor--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/uninstall-a-vsensor/uninstall-a-vsensor--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/uninstall-a-vsensor/uninstall-a-vsensor--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/virtual-sensors/troubleshoot-vsensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/switch-port-mirroring", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/sensor-scans", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/sensor-scans/nmap---sensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/sensor-scans/snmp---sensors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/sensors/arctic-wolf-sensors/third-party-software-attributions", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/physical-scanners", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/physical-scanners/deploy-200-series-scanner", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/physical-scanners/migrate-configuration", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/physical-scanners/migrate-configuration/manual", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--azure-csp-direct-share", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/install-a-vscanner/install-a-vscanner--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/reconfigure-a-vscanner/reconfigure-a-vscanner--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/virtual-scanners/uninstall-a-vscanner/uninstall-a-vscanner--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/scanner-functionality", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/scanner-faq", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/scanners/aurora-vulnerability-management-scanners/third-party-software-attributions", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--azure-csp-direct-share", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/install-a-vlc/install-a-vlc--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/configure-high-availability", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/configure-high-availability/configure-high-availability--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/configure-high-availability/configure-high-availability--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/configure-high-availability/configure-high-availability--on-premise", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/reconfigure-a-vlc/reconfigure-a-vlc--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--aws", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--azure", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--hyper-v", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--nutanix-prism-central", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--nutanix-prism-element", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--esxi", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/uninstall-a-vlc/reconfigure-a-vlc--vsphere", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/virtual-log-collectors/vlc-faq", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/log-collectors/third-party-software-attributions", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console/connect-to-awn101-sensor---windows", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console/connect-to-awn201-202-or-1000-sensor---windows", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console/connect-to-awn203-or-301-sensor---windows", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console/connect-to-200-series-scanner---windows", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/connect-to-the-serial-console/connect-to-an-appliance---macos-or-linux", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/navigate-the-serial-console-ui", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/restart-an-appliance", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/update-appliance-network-parameters", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/view-appliance-configuration-and-status", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/reconfigure-appliance-deployment-type", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/configure-an-appliance-to-use-a-proxy-server", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/enable-high-availability", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/disable-high-availability", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/configure-an-appliance/view-the-high-availability-status", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/run-an-appliance-ping-test", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/run-an-appliance-traceroute", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/view-appliance-service-status", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/view-appliance-vpn-status", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/view-appliance-information", "https://docs.arcticwolf.com/en/sensors-scanners-and-log-collectors/serial-console/serial-console/run-appliance-diagnostics-tests/run-appliance-networking-interface-diagnostics", "https://docs.arcticwolf.com/en/msp-portal/msp-portal", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/access-the-msp-portal", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/edit-display-settings", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/view-organizations", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/view-reports", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/generate-reports", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/generate-customer-ticket-insights", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/user-management", "https://docs.arcticwolf.com/en/msp-portal/msp-portal/msp-portal-faqs", "https://docs.arcticwolf.com/en/authentication/auth0-authentication/arctic-wolf-authentication", "https://docs.arcticwolf.com/en/authentication/auth0-authentication/arctic-wolf-authentication/configure-arctic-wolf-authentication", "https://docs.arcticwolf.com/en/authentication/auth0-authentication/arctic-wolf-authentication/reset-a-password", "https://docs.arcticwolf.com/en/authentication/auth0-authentication/arctic-wolf-authentication/reset-mfa", "https://docs.arcticwolf.com/en/authentication/auth0-authentication/arctic-wolf-authentication/password-policy", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/generic-federated-authentication-configuration", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/azure/configure", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/azure/refresh", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/cisco-duo", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/google-workspace", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/okta", "https://docs.arcticwolf.com/en/authentication/federated-authentication/federated-authentication/onelogin", "https://docs.arcticwolf.com/en/aurora-attack-surface-management-aurora-asm/aurora-attack-surface-management", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/overview", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/getting-started-video", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/getting-started-video", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-1-access-the-self-serve-program-setup-and-configuration", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-2-enroll-users", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-2-enroll-users/csv-file", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-2-enroll-users/google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-2-enroll-users/microsoft-entra-id-or-microsoft-365", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-3-add-ma-to-email-gateway-and-spam-filtering", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-4-add-ma-to-email-allowlists", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-4-add-ma-to-email-allowlists/google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-4-add-ma-to-email-allowlists/microsoft-365", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-4-add-ma-to-email-allowlists/microsoft-exchange", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-5-configure-browsers", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-6-configure-the-report-email-button", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-7-notify-users-about-the-ma-program", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/initial-setup/step-8-notify-users-about-the-report-email-button", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-delivery", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-administrator", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/features-overview", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/features-overview/get-started", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/sign-in", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/sign-out", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/view-ma-email-templates", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/configure-ma-email-template-languages", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/customize-ma-emails-using-private-labeling", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/change-the-phishing-simulation-email-template", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/change-the-session-delivery-day", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/enable-or-disable-phishing-simulation-emails", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/enable-or-disable-automatic-session-delivery", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/enable-or-disable-manager-status-report-emails", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/enable-or-disable-user-status-report-emails", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/ma-program-configurations/enable-or-disable-truclick-user-detection", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management/access-the-user-management-tool", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management/view-the-microsoft-entra-id-formerly-azure-ad-or-google-workspace-user-group-information", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management/change-the-synchronized-user-group", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management/update-your-entra-id-client-secret", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/user-management/modify-the-tenant", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/add-or-remove-users", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/add-or-remove-users/csv-file", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/add-or-remove-users/google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/add-or-remove-users/microsoft-entra-id-or-365-ad", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/csv-to-microsoft-entra-id", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/csv-to-google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/microsoft-entra-id-to-csv", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/microsoft-entra-id-to-google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/google-workspace-to-csv", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/change-integration-types/google-workspace-to-microsoft-entra-id", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/preview-upcoming-sessions", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/mute-an-upcoming-session", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/edit-the-custom-schedule-of-managed-awareness-content", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/delete-the-custom-schedule-of-managed-awareness-content", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/view-and-manage-user-completion-of-sessions", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/assign-sessions-to-an-individual-user", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/manage-incomplete-session-reminders", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/send-a-test-email", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/assign-sessions-to-all-users", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/select-a-security-awareness-track", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/download-history", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/manage-sessions/resend-an-awareness-session-or-quiz", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/customize-phishing-simulation-email-template-content", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/create-a-custom-schedule-for-awareness-content", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/create-a-custom-schedule-for-phishing-simulations", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/create-a-shareable-session-link", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/assign-supplemental-training", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/content-library/download-session-content-for-an-lms", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/view-training-information", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/view-a-training-report", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/manage-incomplete-training", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/download-a-training-report", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/download-training-history", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/compliance/download-a-list-of-users-with-incomplete-training", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/phishing-simulations", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/phishing-simulations/view-reported-simulations", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/report-an-email---end-user", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/retrieve-emails-from-outlook---end-user", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/view-the-reported-phishing-page", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/view-reported-emails", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/view-email-threat-details", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/edit-phishing-button-settings", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/move-emails-to-junk-folder", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/review-reported-email", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/review-user-reported-emails", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/acknowledge-a-reported-email", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/track-email-using-a-graph-message-id", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/report-email-button/test-the-entra-id-reported-phishing-button-app-registration", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/monitor-the-secure-culture-dashboard", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/increase-your-secure-culture-score", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/download-secure-culture-statistics", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/administration-dashboard", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/download-an-ma-program-report", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/download-csv-files", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/monitor-security-awareness/program-status-reports", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/program-maturity-tool", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/program-maturity-tool/self-assessment", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/program-maturity-tool/self-assessment-results", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/program-maturity-tool/self-assessment-results/program-maturity-score-matrix", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---administrator-toolkit", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---administrator-toolkit/access-the-administrator-toolkit", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---administrator-toolkit/preview-or-download-ma-program-resources", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/access-the-managed-awareness-documentation", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/access-the-managed-awareness-portal-user-guide", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/open-a-ticket-in-the-arctic-wolf-portal", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/access-the-admin-quickstart-video", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/access-the-administering-your-managed-awareness-program-video", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/user-guide/resources---more-information-menu/access-the-dashboard-demo-video", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot/microsoft-entra-id-or-microsoft-365", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot/google-workspace", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot/csv-file", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot/microsoft-defender-email-allowlisting", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/troubleshoot/video-playback", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/faq", "https://docs.arcticwolf.com/en/managed-security-awareness-ma/third-party-software-attributions", "https://docs.arcticwolf.com/en/active-directory/active-directory", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/gpo-advanced-audit-policy/configure-gpo-advanced-audit-policy", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/gpo-advanced-audit-policy/validate-gpo-audit-policy", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/gpo-advanced-audit-policy/troubleshoot-gpo-audit-policy", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/nxlog", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/nxlog/install-nxlog", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/nxlog/update-nxlog", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/nxlog/uninstall-nxlog", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor/ad-sensor-release-notes", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor/install-ad-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor/update-ad-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor/uninstall-ad-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-sensor/troubleshoot-ad-sensor", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/adfs-auditing", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-decoy-account", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-decoy-account/configure-an-ad-decoy-account", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-decoy-account/unregister-an-spn", "https://docs.arcticwolf.com/en/active-directory/active-directory/configure-ad-sensor/active-directory-decoy-account/troubleshoot-ad-decoy", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/product-descriptions", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/service-descriptions", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/data", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/data/data-storage-location-matrix", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/artificial-intelligence", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/supplemental-agreement-documentation-and-other-information/supplemental-agreement-documentation/policy-descriptions", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/aurora-endpoint-security-data-collection-and-use/how-aurora-endpoint-security-products-collect-and-use-data", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/aurora-endpoint-security-data-collection-and-use/how-aurora-endpoint-security-products-collect-and-use-data/how-aurora-protect-desktop-collects-and-uses-data", "https://docs.arcticwolf.com/en/additional-information-about-products-and-services/aurora-endpoint-security-data-collection-and-use/how-aurora-endpoint-security-products-collect-and-use-data/how-aurora-focus-collects-and-uses-data", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/getting-started-video", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/requirements", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/unified-portal-access", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/access-to-other-portals", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/display-settings", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tasks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tasks/view-tasks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tasks/complete-a-task", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-security-assistant", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-your-coverage-score", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-suspicious-logins", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-top-login-failures", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-your-observation-pipeline", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-telemetry-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-your-risk-score", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/risk-exposure-score-calculation", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/legacy-risk-exposure-score-calculation", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/view-ir-planner-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-posture/enroll-in-the-security-operations-warranty", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/create-a-unified-portal-ticket", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/create-an-itsm-ticket", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/send-a-malicious-file-to-arctic-wolf-for-review", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/view-tickets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/view-tickets/view-ticket-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/view-tickets/view-additional-context", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/view-tickets/view-related-tickets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/view-tickets/ticket-types", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/tickets-table-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/reply-to-a-ticket", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/reassign-a-ticket", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/close-a-ticket", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/custom-alerts", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/tickets-and-alerts/security-investigations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/view-dashboards", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/create-a-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/duplicate-a-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/edit-a-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/create-a-widget", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/copy-a-widget", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/query-builder", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/data-visualization-settings", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/dashboards/delete-a-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/report-schedules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/report-schedules/view-report-schedules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/report-schedules/create-a-report-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/report-schedules/edit-a-report-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/report-schedules/delete-a-report-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/reporting/view-report-history", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/view-a-security-focus", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/view-spidr-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/run-a-self-serve-spidr", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/bookmark-a-spidr", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/getting-started-video", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/methodology-and-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/methodology-and-results/value-calculation", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/methodology-and-results/cyber-resilience-index", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/methodology-and-results/progress-tracker", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/create", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/update", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/update/view-framework-groups", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/update/view-security-products", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/update/update-framework-elements", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/duplicate", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/download-cyber-resilience-guide", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/view-an-assessment-summary", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/estimate-insurability", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/download-assessment-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/download-assessment-details/assessment-report", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/download-assessment-details/insurability-rating-review", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/download-assessment-details/change-logs", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators/invite-a-collaborator", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators/edit-permissions", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators/reset-credentials", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators/download-history", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/collaborators/delete-a-collaborator", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/manage-files", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/manage-files/add-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/manage-files/create-a-folder", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/manage-files/download-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/security-journey/cyber-resilience-assessment/manage-files/remove-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/observation-pipeline", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/getting-started-video", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/license-options", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/run-an-analyzed-log-search", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/query-builder", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/data-explorer-fields", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/view-analyzed-log-data", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/manage-search-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/search-analyzed-logs/add-a-visualization", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/saved-queries-and-custom-alerts", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/saved-queries-and-custom-alerts/save-a-query", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/saved-queries-and-custom-alerts/view-saved-queries", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/saved-queries-and-custom-alerts/edit-a-query", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/saved-queries-and-custom-alerts/delete-a-query", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-explorer/raw-log-search", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/traffic-flow-data", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/threat-intelligence", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/threat-intelligence/view-threat-intelligence", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/threat-intelligence/threat-intelligence-feed", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/threat-intelligence/download-ioc-lists", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/report-an-incident", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-planner", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-planner/create-an-ir-plan", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-planner/export-an-ir-plan", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-planner/ir-planner-components", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/view-case-coverage", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/readiness-touchpoints", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/readiness-touchpoints/request-readiness-touchpoint", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/view-retainer-options", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-runbooks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-runbooks/download-an-ir-runbook", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/ir-runbooks/ir-runbook-phases", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/view-security-breach-timeline", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/file-repository", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/file-repository/upload-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/file-repository/download-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/incident-response/file-repository/delete-a-file", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/aurora-vm-features", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/aurora-vm-features/feature-differences-from-the-risk-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/aurora-vm-features/features-not-migrated-from-the-risk-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risk-metrics", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risks-table", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-states", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-statuses", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/overview", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/add-a-filter", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/remove-all-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/view-filter-sets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/save-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/apply-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/edit-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/risk-filters/delete-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/hide-show-or-rearrange-table-columns", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risks/change-table-row-spacing", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risk-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risk-comments", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risk-group-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-risk-evidence", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/view-assets-impacted-by-remediation", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/create-an-executive-summary-report", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/create-an-itsm-ticket-for-risks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/edit-risks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/edit-risks/edit-a-risk", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/edit-risks/edit-the-risk-state", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/edit-risks/assign-a-due-date", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/edit-risks/assign-a-risk-to-a-user", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/export-risk-data", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/routine-tasks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/apply-a-software-patch", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/view-patch-jobs", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/cancel-patch-job", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/supported-software-for-resolve", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/troubleshoot-arctic-wolf-resolve", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/arctic-wolf-resolve/arctic-wolf-resolve-error-codes", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/aurora-vulnerability-management/aurora-vm-faqs", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/health-statuses", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/request-a-physical-sensor", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/view-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/view-sensors", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/upgrades", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/upgrades/view-upgrade-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/upgrades/reschedule-an-upgrade", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/sensor-telemetry/upgrades/upgrade-a-sensor-immediately", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/request-a-physical-scanner", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/view-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/view-scanners", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/view-scanner-information", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/view-a-scanning-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/view-queued-scans", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-host-identification", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-vulnerability-scanning", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-cgi-scanning", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-brute-force-scanning", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-scan-exclusions", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-ping-only-discovery", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-self-scanning", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-credentialed-scanning", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-credentialed-scanning/vmware-esxi", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-credentialed-scanning/linux", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/configure-credentialed-scanning/windows", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/add-host-identification-dns-server", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/verify-scanning-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/edit-a-scanning-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/remove-host-identification-dns-server", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/remove-a-scanning-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/upgrades", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/upgrades/view-upgrade-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/upgrades/reschedule-an-upgrade", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scanner-telemetry/upgrades/upgrade-a-scanner-immediately", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedules/scan-schedule-table", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedules/scan-schedule-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedules/hide-show-or-rearrange-table-columns", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedules/change-table-row-spacing", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/view-scan-schedule-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/create-a-scan-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/edit-a-scan-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/enable-or-disable-a-scan-schedule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/export-scan-schedule-targets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/force-a-scheduled-scan-to-rescan", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/stop-a-scheduled-scan", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/scan-schedules/remove-a-scheduled-scan", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/view-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/view-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/view-agents", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/view-agent-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/view-agent-settings", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/create-an-agent-group", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/delete-an-agent-group", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/assign-agent-to-a-different-agent-group", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/edit-agent-group-settings", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/export-agent-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/agent-telemetry/download-agent", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/view-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/view-cloud-sensors", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/view-cloud-sensor-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/add-a-cloud-sensor", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/update-cloud-sensor-credentials", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-sensor-telemetry/remove-a-cloud-sensor", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanners", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanners/cloud-scanners-table", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanners/cloud-scanner-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanners/hide-show-or-rearrange-table-columns", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanners/change-table-row-spacing", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/view-cloud-scanner-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/add-a-cloud-scanner", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/update-cloud-scanner-credentials", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/cloud-scanner-telemetry/remove-a-cloud-scanner", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-asset-widgets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/assets-table", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/add-a-filter", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/remove-all-filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/view-filter-sets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/save-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/apply-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/edit-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/asset-filters/delete-a-filter-set", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/hide-show-or-rearrange-table-columns", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-assets/change-table-row-spacing", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/view-an-asset-profile", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/apply-an-asset-tag", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/edit-asset-name", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/edit-asset-criticality", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/edit-asset-category", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/remove-an-asset-tag", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/rescan-an-asset", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/create-asset-exclusion-rules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/export-asset-data", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/mark-assets-as-inactive", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/assets/delete-assets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/data-collection/log-sources", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/allowlist-requirements", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/downloads", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/onboarding-and-setup-tasks", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/view-health", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/filters", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/view-integrations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/view-integration-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/add-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/edit-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/enable-or-disable-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/active-response-integration/uninstall-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/integrate-your-itsm-with-the-unified-portal", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/view-integration-details", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/edit-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/disable-synchronization", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/remove-tenant-organization", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/integrations/itsm-integration/remove-integration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/view-an-alert-configuration-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/manage-alert-configurations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/manage-alert-configurations/restricted-country-user-allowlist", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/manage-alert-configurations/denied-login-locations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/manage-alert-configurations/approved-login-locations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/request-a-new-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/request-a-rule-update", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules/add-a-custom-alert-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules/view-a-custom-alert-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules/enable-or-disable-a-custom-alert-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules/edit-a-custom-alert-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/alert-configuration-rules/custom-alert-rules/delete-a-custom-alert-rule", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/notification-preferences", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/tag-management", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/tag-management/view-tags", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/tag-management/create-a-tag", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/tag-management/edit-a-tag", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/tag-management/delete-a-tag", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/personal-api-keys", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/personal-api-keys/create-a-personal-api-key", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/personal-api-keys/revoke-a-personal-api-key", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/contacts", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/contacts/add-a-contact", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/contacts/edit-a-contact", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/contacts/export-all-contacts", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/contacts/remove-a-contact", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/escalations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/escalations/view-your-escalation-policy", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/escalations/update-your-escalation-policy", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/federated-authentication", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/federated-authentication/view-configurations", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/federated-authentication/configure", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/federated-authentication/update-credentials", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/federated-authentication/delete-a-configuration", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/aurora-endpoint-security-tenants", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/aurora-endpoint-security-tenants/add-a-tenant", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/aurora-endpoint-security-tenants/edit-services-for-a-tenant", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/aurora-endpoint-security-tenants/access-the-aurora-endpoint-defense-console", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory/add-a-site", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory/clone-a-site", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory/edit-a-site", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory/export-all-sites", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/sites-directory/remove-a-site", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/organization-profile/subscriptions", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/run-a-search", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/search-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/refine-search-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/view-past-search-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/export-search-results", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/view-log-sources", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/log-tags", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/add-a-tag-to-log-sources", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/remove-a-tag-from-log-sources", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/user-guide/query-syntax", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/unified-portal/raw-log-search/troubleshoot", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/mobile-app", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/mobile-app/sign-in", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/mobile-app/security-dashboard", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/mobile-app/cases-and-tickets", "https://docs.arcticwolf.com/en/arctic-wolf-unified-portal/mobile-app/account", "https://docs.arcticwolf.com/en/aurora-vulnerability-management-aurora-vm/aurora-vulnerability-management", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/aurora-engine-release-notes", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/what-is-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/what-is-the-aurora-engine/data-flow-analyzing-a-file-with-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/scoring-files-with-endpoint-defense-ai", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/scoring-and-threat-indicators", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/scoring-and-threat-indicators/score-generated-by-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/scoring-and-threat-indicators/role-of-threat-indicatorsin-scoring", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/use-of-centroids-in-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/how-the-aurora-engine-analyzes-a-file/restricted-and-allowed-list-of-file-hashes", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/hardware-requirements", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/supported-operating-systems", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/requirements-microsoft-.net", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/requirements-mono", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/requirements-python", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/system-requirementsfor-the-aurora-engine/requirements-multiple-instances-of-the-aurora-engine-on-one-machine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/install-the-aurora-engine-on-a-linux-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/querythe-versionof-your-aurora-engine-on-a-linux-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/update-the-version-of-your-aurora-engine-on-a-linux-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/removethe-aurora-engine-from-a-linux-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/install-the-aurora-engine-on-a-windows-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/query-the-version-of-your-aurora-engine-on-a-windows-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/update-the-version-ofyour-aurora-engine-on-a-windows-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/installing-and-updatingthe-aurora-engine/remove-the-aurora-engine-from-a-windows-distribution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service/samplescored-service-script", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service/sentinel-file", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service/environment-variables", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service/command-line-options-forthe-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service/configuration-filefor-the-aurora-engine", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api/getting-model-details", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api/scoringa-file", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api/explaining-the-score-for-a-file", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api/shutting-down-the-service", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/file-scoring-service-protocols/endpoint-defense-restful-api/password-protected-archives", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service/authentication-of-requests", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service/response-status-codes", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service/service-endpoints", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service/service-endpoints/centroids-endpoint", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defense-infinity-data-service/service-endpoints/wblist-endpoint", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/anomalies", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/collection", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/data-loss", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/deception", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/destruction", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/shellcodes", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-threat-indicators/miscellaneous-indicators", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-prometheus-monitoring-support", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/process-command", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/shutdown-command", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/multiple-scores-for-a-file", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/classless-based-and-activity-class-based-scoring", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/passwords-specified-for-archives", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/file-scoring-applications", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/file-scoring-applications/samplescore-client", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/file-scoring-applications/ttmstatic-script", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-engine-integration-guide/appendix-endpoint-defensetcpservice-protocol/file-scoring-applications/infinitydaemonclientutility", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management/add-an-application", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management/edit-an-application", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management/delete-an-application", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management/regenerate-an-application-control", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/application-management/api-in-audit-logs", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/authentication-token", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/generate-the-authentication-and-access-tokens", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/token-lifecycle", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/request-and-response-model", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/service-endpoint", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/find-file-checksum", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/threat-classifications", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authentication/scope-values-for-authentication-token", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authorization", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authorization/access-token", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/authorization/response-status-codes", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/api-and-management-console-rate-limit", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/api-tools", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/about-device-id", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/restful-api/about-zone-id", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/create-user", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/get-users", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/get-user", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/update-user", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/delete-user", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/send-invite-email", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/user-api/send-request-password-email", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-devices", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-devices-extended", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device-count", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device-by-mac-address", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device-by-hostname", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/update-device", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device-threat", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/update-device-threat", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-zone-devices", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-agent-installer-link", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/delete-devices", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/get-device-lifecycle-management-settings", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/update-device-lifecycle-management-settings", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/exempt-devices-from-the-device-lifecycle-management-process", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/include-devices-in-the-device-lifecycle-management-process", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-api/reset-the-inactive-period-for-a-list-of-devices-that-are-included-in-the-device-lifecycle-management-process", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/get-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/add-to-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/delete-from-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/get-safe-scripts", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/add-safe-script-entry", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api/delete-safe-script-entry", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/get-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/add-to-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/delete-from-global-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/get-safe-scripts", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/add-safe-script-entry", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/global-list-api_1/delete-safe-script-entry", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/get-policies", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/get-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/create-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/update-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/delete-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/policy-api/delete-policies", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/create-zone", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/get-zones", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/get-zone", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/get-device-zones", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/update-zone", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/zone-api/delete-zone", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/rbac-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/threat-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/threat-api/get-threats", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/threat-api/get-threat", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/threat-api/get-threat-devices", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/threat-api/get-threat-download-url", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/memory-protection-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/memory-protection-api/get-memory-protection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/memory-protection-api/get-memory-protection-event", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/memory-protection-api/memory-violation-types", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/get-detections", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/get-detection", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/get-recent-detections", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/get-detections-.csv", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/get-detections-by-severity", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/update-detection", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/delete-detection", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detections-api/delete-detections", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/create-package", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/get-packages", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/get-package", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/delete-package", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/create-package-execution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/get-package-executions", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/get-package-execution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/package-deployment-api/delete-package-execution", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/get-detection-rule-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/get-detection-rule-.csv-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/get-detection-rule", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/validate-detection-rule", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/create-detection-rule", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/update-detection-rule", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/deactivate-or-delete-detection-rule", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/get-detection-rule-natural-language-representation", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-api/get-detection-rulecounts", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/get-detection-rule-set-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/get-detection-rule-set-.csv-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/get-detection-rule-set", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/create-detection-rule-set", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/retrieve-default-detection-rule-set", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/update-detection-rule-set", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/delete-detection-rule-set", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-rule-sets-api/delete-multiple-detection-rule-sets", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/get-detection-exceptions-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/get-detection-exception-.csv-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/get-detection-exception-content", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/create-detection-exception", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/update-detection-exception", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/detection-exceptions-api/deactivate-or-delete-detection-exception", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api/lockdown-device-command", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api/get-device-lockdown-history", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api/get-retrieved-file-results", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api/request-file-retrieval-from-device", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/device-commands-api/check-file-retrieval-status-from-device", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api/get-focus-view-list", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api/search-for-focus-view-results", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api/request-a-focus-view", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api/get-a-focus-view-summary", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/focus-view-api/get-focus-view-results", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api/get-instaqueries", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api/create-instaquery", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api/get-instaquery", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api/get-instaquery-results", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/instaquery-api/archive-instaquery", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/aurora-focus-policy-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/aurora-focus-policy-api/get-detection-rule-sets-to-policy-mapping", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/aurora-focus-policy-api/get-detection-rule-set-for-a-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/aurora-focus-policy-api/update-a-detection-rule-set-in-a-policy", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api/get-lockdown-configurations", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api/get-lockdown-configuration", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api/create-lockdown-configuration", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api/update-lockdown-configuration", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-endpoint-defense-api/lockdown-configurations-api/delete-lockdown-configuration", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-multi-tenant-api/aurora-multi-tenant-api", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-multi-tenant-api/aurora-multi-tenant-api/getting-started", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-multi-tenant-api/aurora-multi-tenant-api/example-requests", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/sending-aurora-endpoint-security-events-to-a-siem-solution-or-syslog-server", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/sending-aurora-endpoint-security-events-to-a-siem-solution-or-syslog-server/source-ip-addresses-for-a-siem-solution-or-syslog-messages", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/configure-aurora-endpoint-security-to-send-events-to-a-siem-solution-or-syslog-server", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-application-control", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-audit-log", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-devices", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-device-control", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-memory-protection", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-script-control", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-threats", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-protect-desktop-event-types/aurora-protect-desktop-threat-classifications", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-process-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-file-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-registry-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-network-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-memory-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-dns-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-log-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-powershell-trace-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-wmi-based-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-api-sensor-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-com-object-visibility-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/aurora-syslog-guide/aurora-focus-detection-events/aurora-focus-http-visibility-detection-events", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/data-retrieval-api-specifications", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/use-the-data-retrieval-api", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/authentication-and-authorization", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/obtaining-the-organization-id-and-pod", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/service-endpoint", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/discovering-data-sources", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/api-endpoints", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/api-endpoints/request-body", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/api-endpoints/response-body", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/api-endpoints/pagination", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/available-queries", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/examples", "https://docs.arcticwolf.com/en/developer-and-oem/data-retrieval-api/arctic-wolf-data-retrieval-api/predefined-queries/error-reference", "https://docs.arcticwolf.com/en/developer-and-oem/organizations-api/arctic-wolf-organizations-api", "https://docs.arcticwolf.com/en/developer-and-oem/reports-api/arctic-wolf-reports-api", "https://docs.arcticwolf.com/en/developer-and-oem/reports-api/arctic-wolf-reports-api/reports-api-specifications", "https://docs.arcticwolf.com/en/developer-and-oem/reports-api/arctic-wolf-reports-api/use-the-reports-api", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/scan-types", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/release-notes", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/quickstart-configuration", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/compatibility", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/architecture-and-extensibility", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/deployment", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/user-guide", "https://docs.arcticwolf.com/en/developer-and-oem/risk-scan-engine/risk-scan-engine/troubleshoot", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/verify-the-debian-package", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/quick-start-guide", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/test-a-slang-project", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/add-profiles-and-parameters", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/create-script-based-checks", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/import-and-update-scap", "https://docs.arcticwolf.com/en/developer-and-oem/slang-authoring-toolkit/slang-authoring-toolkit/troubleshoot", "https://docs.arcticwolf.com/en/developer-and-oem/threat-intelligence-api/threat-intelligence-apis", "https://docs.arcticwolf.com/en/developer-and-oem/threat-intelligence-api/threat-intelligence-apis/taxii-1.1-api", "https://docs.arcticwolf.com/en/developer-and-oem/threat-intelligence-api/threat-intelligence-apis/taxii-2.1-api", "https://docs.arcticwolf.com/en/developer-and-oem/threat-intelligence-api/threat-intelligence-apis/blocklist-api", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/two-way-pull-api-integrations", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/ticket-api-specifications", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/ticket-api-specifications/ticket-status-mapping", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/use-the-ticket-api---beginner", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/use-the-ticket-api---advanced", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/sample-ticket-api-configurations", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/sample-ticket-api-configurations/sample-connectwise-integration", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/sample-ticket-api-configurations/sample-microsoft-defender-and-sentinel-integration", "https://docs.arcticwolf.com/en/developer-and-oem/ticket-api/arctic-wolf-ticket-api/sample-ticket-api-configurations/sample-servicenow-integration", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/connectwise", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/connectwise/configure", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/connectwise/create-a-ticket", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/connectwise/add-a-tenant", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow/configure", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow/verify-permissions", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow/create-a-ticket", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow/update-client-secret", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/servicenow/add-a-tenant", "https://docs.arcticwolf.com/en/it-service-management-itsm/itsm-integrations/troubleshoot", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/arctic-wolf-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-support/agent-lifecycle", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-support/agent-platform-support", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/release-notes", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---linux", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---linux/install-agent---single-linux-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---linux/install-agent---multiple-linux-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---macos", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---macos/install-agent---single-macos-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---macos/install-agent---multiple-macos-endpoints/install-agent---macos-intune", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---macos/install-agent---multiple-macos-endpoints/install-agent---macos-jamf", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---single-windows-endpoint/install-agent---windows-installer", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---single-windows-endpoint/install-agent---windows-cli", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---multiple-windows-endpoints/install-agent---group-policy-management", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---multiple-windows-endpoints/install-agent---windows-intune", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---multiple-windows-endpoints/install-agent---windows-sccm", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---non-persistent-vdi-environment", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---persistent-vdi-environment", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/install-agent/install-agent---windows/install-agent---citrix---rdsh-or-vmware-application-pool-environment", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/generate-agent-hash-values", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/generate-agent-hash-values/generate-agent-hash-values---linux", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/generate-agent-hash-values/generate-agent-hash-values---macos", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/generate-agent-hash-values/generate-agent-hash-values---windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-installation-files", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-installation-files/agent-install-file-hash-values---linux", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-installation-files/agent-install-file-hash-values---macos", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-installation-files/agent-install-file-hash-values---windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-files", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-files/agent-hash-values---linux", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-files/agent-hash-values---macos", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-hash-values/hash-values-for-agent-files/agent-hash-values---windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-diagnostic-tool", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/agent-verification-best-practices", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/verify-agent-connections", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/verify-agent-processes", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/verify-agent/verify-essential-agent-files", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/update-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/update-agent/update-agent---group-policy-management", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/update-agent/update-agent---non-persistent-vdi-environment", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/deactivate-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/restart-the-agent-manager-service", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/restart-the-agent-manager-service/restart-agent-on-a-single-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/restart-the-agent-manager-service/restart-agent-on-mutiple-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/manage-agent/trust-agent-scanner-signed-files-on-windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-information-in-the-unified-portal", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-processes", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-processes/agent-processes---linux", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-processes/agent-processes---macos", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-processes/agent-processes---windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-event-logs", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-scans", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-scan-results", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/agent-operations/agent-containment", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-linux---single-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-linux---multiple-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-macos---single-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-macos---multiple-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-windows---single-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/uninstall-agent/uninstall-agent-on-windows---multiple-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/troubleshoot-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent/third-party-software-attributions-for-agent", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-release-notes", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/install-agent-containment-driver", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/install-agent-containment-driver/windows-using-the-arctic-wolf-portal", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/install-agent-containment-driver/windows-using-the-msi-file", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-hash-values", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-hash-values/generate-hash-values-for-windows", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-hash-values/agent-containment-driver-installation-files", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-hash-values/agent-containment-driver-files", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/agent-containment-processes", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/verify-containment-status", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/uninstall-agent-containment-driver", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/uninstall-agent-containment-driver/uninstall-containment-driver-in-the-unified-portal", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/uninstall-agent-containment-driver/uninstall-containment-driver-with-the-msi-file", "https://docs.arcticwolf.com/en/arctic-wolf-agent/arctic-wolf-agent-containment/arctic-wolf-agent-containment-driver/troubleshoot-agent-containment-driver", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/sysmon-assistant", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon/install-sysmon-on-a-single-endpoint/install-sysmon---sysmon-assistant", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon/install-sysmon-on-a-single-endpoint/install-sysmon---manual", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon/install-sysmon-on-multiple-endpoints/install-sysmon---deployment-tool", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon/install-sysmon-on-multiple-endpoints/install-sysmon---group-policy-management-console", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/install-sysmon/install-sysmon-on-multiple-endpoints/install-sysmon---microsoft-intune", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/redeploy-sysmon", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/redeploy-sysmon/redeploy-sysmon-on-a-single-endpoint", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/redeploy-sysmon/redeploy-sysmon-on-multiple-endpoints", "https://docs.arcticwolf.com/en/arctic-wolf-agent/sysmon/sysmon/uninstall-sysmon", "https://docs.arcticwolf.com/en/legacy-analytics/analytics", "https://docs.arcticwolf.com/en/legacy-analytics/view-a-high-level-report-dashboard", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/create-a-question", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/edit-a-question", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/filter-data", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/change-data-display", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/change-columns", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/group-data", "https://docs.arcticwolf.com/en/legacy-analytics/questions-queries/export-results", "https://docs.arcticwolf.com/en/legacy-analytics/view-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/risks-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/account-takeover-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/discovered-assets-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/agent-assets-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/installed-software-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/processes-data", "https://docs.arcticwolf.com/en/legacy-analytics/view-data/wireless-networks-data", "https://docs.arcticwolf.com/en/legacy-analytics/dashboards", "https://docs.arcticwolf.com/en/legacy-analytics/dashboards/create", "https://docs.arcticwolf.com/en/legacy-analytics/dashboards/edit", "https://docs.arcticwolf.com/en/legacy-analytics/dashboards/enable-auto-refresh", "https://docs.arcticwolf.com/en/legacy-analytics/sharing-and-alerts", "https://docs.arcticwolf.com/en/legacy-analytics/sharing-and-alerts/share-questions", "https://docs.arcticwolf.com/en/legacy-analytics/sharing-and-alerts/share-dashboards", "https://docs.arcticwolf.com/en/legacy-analytics/sharing-and-alerts/set-alerts", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/requirements", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/access", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/getting-started-video", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/routine-tasks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/view-risk-metrics", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/view-risk-score-trends", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/evaluate-current-risk-score", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/download-an-executive-summary", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/download-a-risk-assessment", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/download-risk-score-trends", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/download-asset-class-health", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/overview-page/download-asset-health", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/plan-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/view-a-plan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/view-unassigned-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/create-a-plan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/move-risks-between-plans", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/edit-the-plan-timeline-scale", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/close-a-plan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/management-plan-page/download-unassigned-risks-table-data", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/filters-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/default-filters", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/risk-states", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/risk-statuses", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/risks-and-unassigned-risks-sections", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/risk-information-pane", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/risk-state-and-status-lifecycles", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/rescan-assets-with-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/review-active-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/review-inactive-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/review-mitigated-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/review-risks-that-failed-validation", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/review-agent-debug-scans", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/view-risks-by-due-date", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/edit-state-of-inactive-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/edit-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/run-an-agent-debug-scan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/accept-a-vulnerability", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/assign-user-and-due-date", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/unassign-user-and-due-date", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/download-remediation-report", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/risks-page/download-risks-table-data", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/asset-catalog-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/asset-filters", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/review-assets", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/view-an-asset-profile", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/create-an-asset-tag", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/edit-assets", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/edit-asset-tags", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/edit-device-name", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/edit-category", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/edit-criticality", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/rescan-assets", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/reset-sensor-details", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/remove-an-asset", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/assets-page/download-asset-catalog-data", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/target-group-overview", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/view-risk-charts", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/view-agent-risks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/view-agent-scan-details", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/view-agent-audits", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/enable-an-agent-scan-schedule", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/agent-page/stop-an-agent-scan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/eva-overview", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/target-group-overview-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/target-group-to-risk-severity-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/target-group-to-risk-severity-filters", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/risks-by-target-group-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/filter-target-group-by-tags", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/stop-active-and-scheduled-eva-scans", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/eva-page/download-a-target-group-to-risk-severity-chart", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/user-config-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/iva-overview", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/scanner-configuration-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/scanning-schedule-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/credentialed-scanning-section", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/configure-credentialed-scanning", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/configure-credentialed-scanning/vmware-esxi", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/configure-credentialed-scanning/linux", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/configure-credentialed-scanning/windows", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/scanning-queue-table", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/view-scanner-configuration", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/view-scan-queue", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/configure-a-scanner", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/create-a-scan-schedule", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/add-an-ip-to-the-allowlist", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/add-an-ip-to-the-denylist", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/enable-brute-force-scanning", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/brute-force-scanning-username-checks", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/enable-cgi-scanning", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/enable-only-ping-the-target-mode", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/enable-a-scan-schedule", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/edit-a-scan-schedule", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/stop-scans", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/disable-brute-force-scanning", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/disable-cgi-scanning", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/disable-a-scan", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/remove-a-scan-schedule", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/verify-that-iva-rescan-is-running", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-config-page/verify-scanner-health", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/scanner-console-page", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/tools", "https://docs.arcticwolf.com/en/legacy-risk-dashboard/risk-dashboard/troubleshoot", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/supported-integrations/supported-integrations", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/arctic-wolf-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/response-actions", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-1password-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/abnormal-cloud-email-security/configure-abnormal-cloud-email-security-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/abnormal-cloud-email-security/refresh-abnormal-cloud-email-security-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-aurora-endpoint-defense-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-carbon-black-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-check-point-email-security-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-cisco-duo-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-crowdstrike-falcon-endpoint-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-delinea-platform-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-fortiedr-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/configure-generic-firewall-denylist-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/generic-firewall-denylist-active-response-integration-eligibility", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/view-firewall-ip-addresses", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/update-firewall-ip-addresses", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/optional-update-cloudformation-stack-template", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/optional-add-basic-auth-to-cloudformation-stack--cli", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/generic-firewall-denylist/optional-add-basic-auth-to-cloudformation-stack--aws-console", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-google-workspace-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-idira-identity-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-jumpcloud-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-365/configure-microsoft-365-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-365/refresh-microsoft-365-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-defender-for-endpoint/configure-microsoft-defender-for-endpoint-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-defender-for-endpoint/refresh-microsoft-defender-for-endpoint-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-entra-id", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-entra-id/configure-entra-id-cloud-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-entra-id/configure-entra-id-hybrid-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/microsoft-entra-id/refresh-entra-id-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/mimecast/configure-mimecast-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/mimecast/remove-mimecast-1.0-api-application", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-okta-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-onelogin-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-pfsense-plus-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-pan-prisma-access-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-pingone-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/sentinelone/configure-sentinelone-singularity-endpoint-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/sentinelone/refresh-sentinelone-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-tanium-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-trend-vision-one-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/active-response-integrations/configure-zia-active-response", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/cloud-detection-and-response-overview", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/cloud-detection-and-response-integrations", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/abnormal-cloud-email-security/configure-abnormal-cloud-email-security", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/abnormal-cloud-email-security/refresh-abnormal-cloud-email-security-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-1-configure-aws-accounts", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-2-configure-aws-cloudtrail-events", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-3-configure-amazon-guardduty/configure-amazon-guardduty", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-3-configure-amazon-guardduty/configure-guardduty--single-account", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-3-configure-amazon-guardduty/configure-guardduty--multiple-accounts-with-aws-control-tower", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/step-3-configure-amazon-guardduty/configure-guardduty--multiple-accounts-with-aws-organizations", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/optional-configure-aws-security-hub-cspm", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/optional-configure-aws-waf", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/configure-aws/optional-configure-aws-s3-buckets", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/update-aws-cloudformation-stacks", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/aws-permissions-granted-to-arctic-wolf", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-amazon-web-services-aws/supported-aws-regions", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-auth0/configure-auth0", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-auth0/generate-new-token--auth0", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-box", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cato-sse-360", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-check-point-email-security", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-duo", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-meraki", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-secure-email", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-umbrella", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-umbrella/configure-cisco-umbrella", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-umbrella/remove-cisco-umbrella", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-cisco-umbrella/refresh-cisco-umbrella-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/delinea/configure-delinea", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/delinea/generate-a-new-webhook-token", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-google-cloud-platform-gcp", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-google-workspace", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-imanage-threat-manager/configure-imanage-threat-manager", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-imanage-threat-manager/refresh-imanage-threat-manager-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-idira", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-idira/configure-idira-identity-security-platform", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-idira/configure-idira-privilege-cloud", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-jumpcloud-directory-insights", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-365", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-365/configure-microsoft-365---deployment-application", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-365/configure-microsoft-365---manual", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-365/refresh-microsoft-365-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/configure-microsoft-azure", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/configure-microsoft-azure/deployment-application", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/configure-microsoft-azure/manual-without-cloudshell", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/remove-microsoft-azure-app", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/refresh-microsoft-azure-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-azure/supported-microsoft-azure-regions", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-defender-xdr", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-defender-xdr/microsoft-defender-xdr--graph-api/configure-microsoft-defender-xdr--graph-api", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-defender-xdr/microsoft-defender-xdr--graph-api/refresh-microsoft-defender-xdr-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-defender-xdr/optional-microsoft-defender-xdr--azure-event-hubs/optional-configure-microsoft-defender-xdr--azure-event-hubs", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-defender-xdr/optional-microsoft-defender-xdr--azure-event-hubs/increase-microsoft-defender-xdr-azure-event-hubs-partition-count", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-entra-id/configure-microsoft-entra-id", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-microsoft-entra-id/troubleshoot-microsoft-entra-id", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-mimecast/configure-mimecast", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-mimecast/delete-mimecast-api-1.0-application", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-netskope/configure-netskope", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-netskope/refresh-netskope-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-okta", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-onelogin", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-oracle-cloud-guard", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-pan-prisma-access/configure-pan-prisma-access", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-pan-prisma-access/pan-prisma-access-log-types", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-pan-prisma-access/troubleshoot-pan-prisma-access", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-pingone", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-proofpoint-targeted-attack-protection-tap", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-salesforce", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-wiz", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-zscaler-internet-access-zia--cloud/configure-zscaler-internet-access-zia-cloud", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/cloud-detection-and-response-integrations/configure-zscaler-internet-access-zia--cloud/generate-new-webhook-token", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/endpoint-detection-and-response-overview", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/endpoint-detection-and-response-integrations", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-aurora-endpoint-defense/configure-aurora-endpoint-defense", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-aurora-endpoint-defense/generate-new-webhook-token", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-broadcom-symantec-endpoint-security", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-carbon-black-cloud", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-cisco-secure-endpoint", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-crowdstrike", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-crowdstrike/configure-crowdstrike-falcon-endpoint", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-crowdstrike/configure-crowdstrike-falcon-identity-protection", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-eset", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-fortiedr", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-palo-alto-networks-cortex", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sentinelone", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sentinelone/configure-sentinelone-singularity-endpoint", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sentinelone/configure-sentinelone-singularity-identity", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sentinelone/refresh-sentinelone-credentials", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sophos-central", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sophos-central/configure-sophos-central", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-sophos-central/configure-sophos-central---legacy", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-tanium", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-threatdown-nebula/configure-threatdown-nebula", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-threatdown-nebula/generate-threatdown-nebula-client-id-and-secret", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-trend-vision-one", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-trend-vision-one/configure-trend-vision-one-endpoint-security", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-trend-vision-one/configure-trend-vision-one-email-and-collaboration-security", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/endpoint-detection-and-response-integrations/configure-webroot", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-generic-syslog-configuration", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-check-point-quantum-ngfw", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-check-point-quantum-ngfw/configure-check-point-quantum-ngfw", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-check-point-quantum-ngfw/configure-check-point-quantum-ngfw-smartconsole", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-adaptive-security-appliance-asa", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-adaptive-security-appliance-asa/configure-cisco-asa--cli", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-adaptive-security-appliance-asa/configure-cisco-asa--asdm", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-catalyst-center", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-firepower-threat-defense-ftd", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-firepower-threat-defense-ftd/configure-configure-cisco-ftd--standalone-fdm", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-firepower-threat-defense-ftd/configure-configure-cisco-ftd--fmc-v6.3-or-newer", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-firepower-threat-defense-ftd/configure-configure-cisco-ftd--fmc-v6.2-or-newer", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-meraki-firewall", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-cisco-meraki-wap", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-citrix-netscaler", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-dell-switch", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-forcepoint-next-generation-firewall-ngfw", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortigate-next-generation-firewall-ngfw", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortigate-next-generation-firewall-ngfw/configure-fortinet-fortigate-ngfw--cli", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortigate-next-generation-firewall-ngfw/configure-fortinet-fortigate-ngfw--gui", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortimanager", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortimanager/configure-fortinet-fortimanager--cli", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-fortinet-fortimanager/configure-fortinet-fortimanager--gui", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-idira-pam", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-infoblox", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-juniper-next-generation-firewall-ngfw", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-netgate-pfsense-plus", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-palo-alto-networks", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-palo-alto-networks/configure-a-palo-alto-networks-firewall", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-palo-alto-networks/configure-palo-alto-networks-panorama", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sonicwall", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sonicwall/configure-sonicwall-firewall--sonicos-7.x", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sonicwall/configure-sonicwall-firewall--sonicos-6.5", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sonicwall/configure-sonicwall-gms", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sophos-enterprise-console", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-sophos-xg", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-trellix-epolicy-orchestrator-epo", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-trend-micro-apex-central", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-ubiquiti-unifi", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-varonis", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware/vmware-esxi/configure-vmware-esxi--vsphere-client", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware/vmware-esxi/configure-vmware-esxi--host-profiles", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware/vmware-esxi/configure-vmware-esxi--esxi-host-client", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware/vmware-esxi/configure-vmware-esxi--powercli", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/vmware/configure-vmware-vcenter", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-watchguard-firebox", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-watchguard-firebox/configure-watchguard-firebox--fireware-web-ui", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-watchguard-firebox/configure-watchguard-firebox--policy-manager", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-windows-network-policy-server-nps", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-zscaler-internet-access-zia--syslog", "https://docs.arcticwolf.com/en/active-response-log-forwarding-and-security-monitoring/syslog-forwarding/syslog-integrations/configure-zscaler-private-access-zpa"];

// Score a URL for relevance to a query using keyword matching
function scoreAwUrl(url: string, query: string): number {
  const slug = url.toLowerCase().replace(/https?:\/\/[^/]+\/en\//, '').replace(/[/-]/g, ' ');
  const words = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  return words.reduce((score, w) => score + (slug.includes(w) ? 1 : 0), 0);
}

// Pick top N most relevant Arctic Wolf doc URLs for a query
function findAwUrls(query: string, n = 4): string[] {
  return AW_KB_URLS
    .map(url => ({ url, score: scoreAwUrl(url, query) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map(x => x.url);
}

async function fetchAwPage(url: string): Promise<{ title: string; content: string; url: string }> {
  try {
    const res = await directFetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BroadPeakPortal/1.0)', Accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
      ...fetchOpts(),
    }) as any;
    if (!res.ok) return { title: '', content: '', url };
    const html = await res.text() as string;
    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(' | Arctic Wolf Documentation', '').trim() : url.split('/').pop() || url;
    // Strip scripts/styles and extract text
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ').trim().slice(0, 3000);
    return { title, content: clean, url };
  } catch { return { title: '', content: '', url }; }
}


import { fetch as directFetch, Agent as DirectAgent } from 'undici';
import nodemailer from 'nodemailer';
import db from './db.js';
import { getCustomerByDomain, getAllCustomers, upsertCustomerCache, getCacheStats } from './salesforce.js';
import { clearPassword, hasCustomPassword, verifyPassword, setPassword, generateResetToken, consumeResetToken, verifyTotp, enableTotp, disableTotp, getTotpQR, getTotpStatus, isTotpEnabled } from './auth.js';
import { PRODUCTS, ALL_CATEGORIES, ALL_VENDORS, VENDOR_INFO, findRelevantProducts, getVendorsByCategory } from './vendors.js';

const router = express.Router();
const agent = new DirectAgent({ connect: { rejectUnauthorized: false } });
const fetchOpts = () => ({ dispatcher: agent } as any);

// ── File storage ─────────────────────────────────────────────
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// ── Auth constants ────────────────────────────────────────────
const CUSTOMER_PASSWORD = process.env.CUSTOMER_PASSWORD || 'Setup187!!';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'BPAdmin2024!';

// ── Activity tracking ─────────────────────────────────────────
function normDomain(d: any): string | null {
  if (!d) return null;
  return String(d).replace(/^@/, '').toLowerCase().trim().replace(/^www\./, '') || null;
}
function sessionRow(req: any): { domain: string; user_email: string | null } | null {
  const token = String(req.headers.authorization || '').replace('Bearer ', '');
  if (!token.startsWith('cust_')) return null;
  return (db.prepare('SELECT domain, user_email FROM customer_sessions WHERE token = ?').get(token) as any) || null;
}
function sessionDomain(req: any): string | null {
  const row = sessionRow(req);
  if (row) return row.domain;
  const token = String(req.headers.authorization || '').replace('Bearer ', '');
  // Tokens issued before tracking existed: fall back to the domain in the request
  return token.startsWith('cust_') ? normDomain(req.body?.domain || req.query?.domain) : null;
}
function sessionUser(req: any): string | null {
  return sessionRow(req)?.user_email || null;
}
function logActivity(domain: string, event: string, detail: any = '', userEmail: string | null = null) {
  try {
    db.prepare('INSERT INTO activity_log (domain, event, detail, ts, user_email) VALUES (?, ?, ?, ?, ?)')
      .run(domain, event, String(detail ?? '').slice(0, 400), new Date().toISOString(), userEmail);
  } catch (e) { console.error('activity log error', e); }
}
const TRACKED: Record<string, (req: any) => [string, string] | null> = {
  'POST /api/chat': r => ['ai_chat_question', r.body?.question],
  'POST /api/support-chat': r => ['support_question', `${r.body?.vendor}${r.body?.product ? ' / ' + r.body.product : ''}: ${r.body?.question}`],
  'POST /api/tickets': r => [
    r.body?.notHappy ? 'feedback_not_happy' : String(r.body?.subject || '').startsWith('[Resolved]') ? 'feedback_happy' : 'ticket_raised',
    r.body?.subject],
  'POST /api/support-ticket': r => ['ticket_raised', r.body?.subject],
  'POST /api/enquiry': r => ['enquiry_sent', r.body?.subject || r.body?.message || ''],
  'POST /api/assessments': r => ['assessment_submitted', `${r.body?.type}${r.body?.score != null ? ' (score ' + r.body.score + ')' : ''}`],
  'POST /api/generate-prompt': r => ['ai_prompt_generated', `${r.body?.vendor}: ${r.body?.question}`],
  'POST /api/auth/change-password': () => ['password_changed', ''],
  'POST /api/auth/2fa-enable': () => ['2fa_enabled', ''],
};
router.use((req: any, res: any, next: any) => {
  const fn = TRACKED[`${req.method} ${req.path}`];
  if (fn) {
    res.on('finish', () => {
      if (res.statusCode >= 400) return;
      const d = sessionDomain(req);
      const ev = fn(req);
      if (d && ev) logActivity(d, ev[0], ev[1], sessionUser(req));
    });
  }
  next();
});

// ── Customer login ────────────────────────────────────────────
router.post('/api/login', async (req, res) => {
  const { password, totpCode } = req.body;
  const email = String(req.body.email || req.body.domain || '').replace(/^@/, '').toLowerCase().trim();
  if (!email || !password) return res.status(400).json({ error: 'Please enter your work email address and password' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Please enter your full work email address (e.g. name@company.com)' });

  // Only Contacts on the customer's Salesforce Account may sign in
  const testCo = email === TEST_EMAIL;
  const demo = email === DEMO_EMAIL || testCo;
  const contact = testCo ? { domain: TEST_DOMAIN, name: TEST_NAME } : email === DEMO_EMAIL ? { domain: DEMO_DOMAIN, name: DEMO_NAME } : (db.prepare('SELECT * FROM portal_contacts WHERE email = ?').get(email) as any) || TEST_USERS[email] || null;
  if (!contact) return res.status(401).json({ error: 'This email address is not registered for portal access. Please contact your Broad Peak account manager.' });

  const passwordOk = testCo ? testLoginPasswordOk(password) : demo ? password === DEMO_PASSWORD : await verifyPassword(email, password);
  if (!passwordOk) return res.status(401).json({ error: 'Invalid email or password' });

  if (!demo && isTotpEnabled(email)) {
    if (!totpCode) return res.status(202).json({ requires2FA: true });
    if (!verifyTotp(email, String(totpCode))) return res.status(401).json({ error: 'Invalid authenticator code' });
  }

  try {
    const customer = await getCustomerByDomain(contact.domain);
    if (!customer) return res.status(401).json({ error: 'No account found for your organisation. Please contact your Broad Peak account manager.' });
    const token = `cust_${uuid()}`;
    const sessDomain = normDomain(customer.domain) || contact.domain;
    db.prepare('INSERT OR REPLACE INTO customer_sessions (token, domain, created_at, user_email) VALUES (?, ?, ?, ?)').run(token, sessDomain, new Date().toISOString(), email);
    const mustChangePassword = demo ? false : !hasCustomPassword(email);
    logActivity(sessDomain, 'login', mustChangePassword ? 'temporary password' : '', email);
    res.json({ token, domain: customer.domain, accountName: customer.accountName, mustChangePassword, userEmail: email, userName: contact.name || email });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Authentication error' });
  }
});

// ── Admin login ───────────────────────────────────────────────
router.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Invalid admin password' });
  const token = `admin_${uuid()}`;
  db.prepare('INSERT INTO admin_sessions (token, created_at) VALUES (?, ?)').run(token, new Date().toISOString());
  res.json({ token });
});

function requireAuth(req: any, res: any, next: any) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token.startsWith('cust_') && !token.startsWith('admin_')) return res.status(401).json({ error: 'Unauthorised' });
  next();
}

function requireAdmin(req: any, res: any, next: any) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token.startsWith('admin_')) return res.status(401).json({ error: 'Unauthorised' });
  const row = db.prepare('SELECT token FROM admin_sessions WHERE token = ?').get(token);
  if (!row) return res.status(401).json({ error: 'Unauthorised' });
  next();
}

// ── Client-side activity events (tab views, resource opens, contact clicks) ──
const CLIENT_EVENTS = new Set(['tab_view', 'support_vendor_open', 'support_product_selected', 'datasheet_open', 'vendor_library_open', 'newsletter_open', 'csm_contact', 'account_manager_contact', 'password_prompt_skipped', 'category_open']);
router.post('/api/activity', (req: any, res: any) => {
  const d = sessionDomain(req);
  const { event, detail } = req.body || {};
  if (!d) return res.status(401).json({ ok: false });
  if (!CLIENT_EVENTS.has(event)) return res.status(400).json({ ok: false, error: 'Unknown event' });
  logActivity(d, event, detail);
  res.json({ ok: true });
});

// ── First-login password set (session must belong to a domain still on the default password) ──
router.post('/api/auth/set-initial-password', async (req: any, res: any) => {
  const row = sessionRow(req);
  if (!row || !row.user_email) return res.status(401).json({ error: 'Session expired — please sign in again' });
  if (isDemo(row.user_email)) return res.status(403).json({ error: 'Password changes are disabled on the demo account' });
  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  if (newPassword === CUSTOMER_PASSWORD) return res.status(400).json({ error: 'Please choose a password different from the temporary one' });
  if (hasCustomPassword(row.user_email)) return res.status(409).json({ error: 'Password already set — use Security Settings to change it' });
  await setPassword(row.user_email, newPassword);
  logActivity(row.domain, 'password_changed', 'first login', row.user_email);
  res.json({ ok: true });
});

// ── Admin: sync allowed users from Salesforce Contacts (replaces the list) ──
router.post('/api/admin/seed-contacts', (req: any, res: any) => {
  if ((req.headers['x-seed-secret'] || '') !== SEED_SECRET) return res.status(401).json({ error: 'Unauthorised' });
  const contacts = Array.isArray(req.body?.contacts) ? req.body.contacts : [];
  const valid = contacts.filter((c: any) => c && /@/.test(String(c.email || '')) && c.domain);
  if (valid.length === 0) return res.status(400).json({ error: 'No valid contacts — refusing to clear the allow-list' });
  const now = new Date().toISOString();
  const ins = db.prepare('INSERT OR REPLACE INTO portal_contacts (email, name, domain, account_name, sf_contact_id, sf_account_id, synced_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  db.transaction(() => {
    db.prepare('DELETE FROM portal_contacts').run();
    for (const c of valid) ins.run(String(c.email).toLowerCase().trim(), c.name || null, normDomain(c.domain), c.accountName || null, c.sfContactId || null, c.sfAccountId || null, now);
  })();
  res.json({ ok: true, contacts: valid.length, skipped: contacts.length - valid.length, syncedAt: now });
});

// ── Admin: list portal users (Salesforce contacts + password/2FA/last login status) ──
router.get('/api/admin/portal-users', requireAdmin, (req: any, res: any) => {
  const rows = db.prepare('SELECT email, name, domain, account_name, synced_at FROM portal_contacts ORDER BY account_name, name').all() as any[];
  for (const [email, u] of Object.entries(TEST_USERS)) rows.push({ email, name: u.name, domain: u.domain, account_name: `${u.accountName} (test user)`, synced_at: null });
  const last = db.prepare("SELECT MAX(ts) t FROM activity_log WHERE user_email = ? AND event = 'login'");
  res.json(rows.map(r => ({ ...r, passwordSet: hasCustomPassword(r.email), twoFactor: isTotpEnabled(r.email), lastLogin: (last.get(r.email) as any)?.t || null })));
});

// ── Admin: reset a user's password back to the temporary one ──
router.post('/api/admin/portal-users/reset-password', requireAdmin, (req: any, res: any) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const c = (db.prepare('SELECT domain FROM portal_contacts WHERE email = ?').get(email) as any) || TEST_USERS[email];
  if (!c) return res.status(404).json({ error: 'User not found' });
  clearPassword(email);
  disableTotp(email);
  logActivity(c.domain, 'password_reset_by_admin', '', email);
  res.json({ ok: true });
});

// ── Admin: activity report (used by the weekly report job) ──
router.get('/api/admin/activity', (req: any, res: any) => {
  if ((req.headers['x-seed-secret'] || '') !== SEED_SECRET) return res.status(401).json({ error: 'Unauthorised' });
  const domains = String(req.query.domains || '').split(',').map(normDomain).filter(Boolean) as string[];
  const since = String(req.query.since || new Date(Date.now() - 7 * 864e5).toISOString());
  const until = String(req.query.until || new Date().toISOString());
  const out: any = { since, until, customers: [] };
  for (const d of domains) {
    const rows = db.prepare('SELECT event, detail, ts, user_email FROM activity_log WHERE domain = ? AND ts >= ? AND ts < ? ORDER BY ts ASC').all(d, since, until) as any[];
    const allTime = db.prepare('SELECT COUNT(*) c, MIN(ts) first, MAX(ts) last FROM activity_log WHERE domain = ?').get(d) as any;
    const counts: Record<string, number> = {};
    const tabs: Record<string, number> = {};
    const vendors: Record<string, number> = {};
    const days = new Set<string>();
    for (const r of rows) {
      counts[r.event] = (counts[r.event] || 0) + 1;
      days.add(r.ts.slice(0, 10));
      if (r.event === 'tab_view') tabs[r.detail] = (tabs[r.detail] || 0) + 1;
      if (r.event === 'support_question' || r.event === 'support_vendor_open') {
        const v = String(r.detail || '').split(/[:/]/)[0].trim();
        if (v) vendors[v] = (vendors[v] || 0) + 1;
      }
    }
    const users = (db.prepare('SELECT email, name FROM portal_contacts WHERE domain = ? ORDER BY name').all(d) as any[]).map(u => {
      const ur = rows.filter(r => r.user_email === u.email);
      const lastLogin = (db.prepare("SELECT MAX(ts) t FROM activity_log WHERE user_email = ? AND event = 'login'").get(u.email) as any)?.t || null;
      return { email: u.email, name: u.name, passwordSet: hasCustomPassword(u.email), events: ur.length,
        logins: ur.filter(r => r.event === 'login').length, lastLogin };
    });
    out.customers.push({
      domain: d,
      users,
      passwordChanged: users.some(u => u.passwordSet),
      totals: { events: rows.length, logins: counts.login || 0, activeDays: days.size },
      counts, tabs, vendors,
      allTime: { events: allTime.c, firstSeen: allTime.first, lastSeen: allTime.last },
      events: rows.slice(-300),
    });
  }
  res.json(out);
});

// ── Admin: seed Salesforce cache ──────────────────────────────
const SEED_SECRET = process.env.SEED_SECRET || 'bpseed2026';

router.post('/api/admin/seed-sf', async (req, res) => {
  const auth = req.headers['x-seed-secret'] || '';
  if (auth !== SEED_SECRET) return res.status(401).json({ error: 'Unauthorised' });
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) return res.status(400).json({ error: 'No records provided' });
    upsertCustomerCache(records);
    const stats = getCacheStats();
    res.json({ ok: true, inserted: records.length, total: stats.count, lastUpdated: stats.lastUpdated });
  } catch (err: any) {
    console.error('Seed error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/api/admin/cache-stats', (req, res) => {
  try { res.json(getCacheStats()); } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ── Account Manager management ────────────────────────────────
const amMediaStorage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `am-${Date.now()}${ext}`);
  },
});
const amMediaUpload = multer({ storage: amMediaStorage, limits: { fileSize: 200 * 1024 * 1024 } }); // 200MB for video

function amToResponse(am: any) {
  return {
    ...am,
    photo_url: am.photo_path ? `/uploads/${path.basename(am.photo_path)}` : null,
    welcome_video_url: am.welcome_video_path ? `/uploads/${path.basename(am.welcome_video_path)}` : null,
  };
}

router.get('/api/admin/account-managers', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM account_managers ORDER BY name ASC').all() as any[];
  res.json(rows.map(amToResponse));
});

// Create or update (upsert) — handles photo upload
router.post('/api/admin/account-managers', requireAdmin, amMediaUpload.single('photo'), (req, res) => {
  const { email, name, display_name, phone, calendly } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'email and name required' });
  const photo_path = (req as any).file?.path || null;
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  if (existing) {
    const newPhoto = photo_path || existing.photo_path;
    db.prepare(`UPDATE account_managers SET name=?, display_name=?, phone=?, photo_path=?, calendly=?, updated_at=? WHERE email=?`)
      .run(name, display_name || name, phone || null, newPhoto, calendly || null, now, email);
  } else {
    db.prepare(`INSERT INTO account_managers (email, name, display_name, phone, photo_path, calendly, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(email, name, display_name || name, phone || null, photo_path, calendly || null, now);
  }
  const row = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  res.json(amToResponse(row));
});

// PATCH — partial edit (name, phone, calendly, display_name only — no files)
router.patch('/api/admin/account-managers/:email', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const existing = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const { name, display_name, phone, calendly } = req.body;
  const now = new Date().toISOString();
  db.prepare(`UPDATE account_managers SET name=?, display_name=?, phone=?, calendly=?, updated_at=? WHERE email=?`)
    .run(
      name ?? existing.name,
      display_name ?? existing.display_name,
      phone !== undefined ? (phone || null) : existing.phone,
      calendly !== undefined ? (calendly || null) : existing.calendly,
      now, email
    );
  const row = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  res.json(amToResponse(row));
});

// Upload / replace welcome video for an account manager
router.post('/api/admin/account-managers/:email/video', requireAdmin, amMediaUpload.single('video'), (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const existing = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  if (!existing) return res.status(404).json({ error: 'Account manager not found. Save the profile first.' });
  if (!(req as any).file) return res.status(400).json({ error: 'No video file provided' });
  // Delete old video file if present
  if (existing.welcome_video_path && fs.existsSync(existing.welcome_video_path)) {
    try { fs.unlinkSync(existing.welcome_video_path); } catch {}
  }
  const video_path = (req as any).file.path;
  db.prepare('UPDATE account_managers SET welcome_video_path=?, updated_at=? WHERE email=?')
    .run(video_path, new Date().toISOString(), email);
  const row = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  res.json(amToResponse(row));
});

// DELETE welcome video only
router.delete('/api/admin/account-managers/:email/video', requireAdmin, (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const existing = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(email) as any;
  if (!existing) return res.status(404).json({ error: 'Not found' });
  if (existing.welcome_video_path && fs.existsSync(existing.welcome_video_path)) {
    try { fs.unlinkSync(existing.welcome_video_path); } catch {}
  }
  db.prepare('UPDATE account_managers SET welcome_video_path=NULL, updated_at=? WHERE email=?')
    .run(new Date().toISOString(), email);
  res.json({ ok: true });
});

router.delete('/api/admin/account-managers/:email', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM account_managers WHERE email = ?').run(decodeURIComponent(req.params.email));
  res.json({ ok: true });
});

// ── Research Docs ─────────────────────────────────────────────
router.get('/api/research-docs/:category', (req, res) => {
  const docs = db.prepare('SELECT * FROM research_docs WHERE category = ? ORDER BY uploaded_at DESC').all(decodeURIComponent(req.params.category)) as any[];
  res.json(docs.map(d => ({ id: d.id, title: d.title, category: d.category, filename: d.filename, url: `/uploads/${path.basename(d.filepath)}`, uploadedAt: d.uploaded_at })));
});

router.post('/api/admin/research-docs', requireAdmin, upload.single('file'), (req, res) => {
  const { category, title } = req.body;
  if (!category || !title || !(req as any).file) return res.status(400).json({ error: 'category, title and file required' });
  const id = uuid();
  db.prepare('INSERT INTO research_docs (id, category, title, filename, filepath, uploaded_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, category, title, (req as any).file.originalname, (req as any).file.path, new Date().toISOString());
  res.json({ ok: true, id });
});

router.delete('/api/admin/research-docs/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM research_docs WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Vendor info ───────────────────────────────────────────────
router.get('/api/vendors', (req, res) => res.json(VENDOR_INFO));
router.get('/api/vendor-categories', (req, res) => {
  const map: Record<string,string[]> = {};
  for (const cat of ALL_CATEGORIES) map[cat] = getVendorsByCategory(cat);
  res.json(map);
});

// ── Customer data ─────────────────────────────────────────────
router.get('/api/customer/:domain', async (req, res) => {
  const { domain } = req.params;
  try {
    const customer = await getCustomerByDomain(domain);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    // Enrich account owner with live profile from DB
    let accountOwner = customer.accountOwner;
    if (accountOwner?.email) {
      const amRow = db.prepare('SELECT * FROM account_managers WHERE email = ?').get(accountOwner.email) as any;
      if (amRow) {
        accountOwner = {
          name: amRow.display_name || amRow.name,
          email: amRow.email,
          phone: amRow.phone || '',
          photo: amRow.photo_path ? `/uploads/${path.basename(amRow.photo_path)}` : '',
          calendly: amRow.calendly || '',
          welcome_video: amRow.welcome_video_path ? `/uploads/${path.basename(amRow.welcome_video_path)}` : null,
        };
      }
    }

    res.json({
      accountName: customer.accountName,
      domain: customer.domain,
      grid: customer.grid,
      accountOwner,
      awCsms: customer.awCsms || [],
      features: { activeProjects: projectsEnabled(customer.domain) },
      demoMode: customer.domain === TEST_DOMAIN,
    });
  } catch (err: any) {
    console.error('Customer data error:', err);
    res.status(500).json({ error: 'Failed to load customer data' });
  }
});

// ── Translation helper (Arabic → English via Groq) ──────────
async function translateToEnglish(text: string, apiKey: string): Promise<string> {
  try {
    const r = await directFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 500,
        stream: false,
        messages: [
          { role: 'system', content: 'You are a professional translator. Translate the following Arabic text to English. Output only the translated text — no explanations, no preamble.' },
          { role: 'user', content: text },
        ],
      }),
      ...fetchOpts(),
    }) as any;
    if (!r.ok) return text; // fallback: use original
    const data: any = await r.json();
    return data.choices?.[0]?.message?.content?.trim() || text;
  } catch { return text; }
}

// ── Chatbot ───────────────────────────────────────────────────
// Category → primary vendors mapping (for chat context enrichment)
const CATEGORY_VENDORS: Record<string, string> = {
  'Email Protection': 'Barracuda (Email Gateway Defense / Email Security Premium)',
  'Data Protection': 'Keepit (cloud-to-cloud backup — covers Microsoft 365, Google Workspace, Salesforce, and more) / Druva inSync / Barracuda Cloud-to-Cloud Backup',
  'Network Protection': 'Barracuda CloudGen Firewall / WatchGuard',
  'MDR/SOC': 'Arctic Wolf MDR / WatchGuard MDR',
  'Security Awareness': 'Boxphish / Arctic Wolf Managed Security Awareness',
  'Ransomware Protection': 'BullWall',
  'GRC': 'CyberSmart Cyber Essentials / Arctic Wolf Managed Risk / Vanta',
  'Penetration Testing': 'CyberSmart',
};

router.post('/api/chat', async (req, res) => {
  const { question, domain, lang } = req.body;
  if (!question) return res.status(400).json({ error: 'Missing question' });

  // Find relevant products from catalogue
  const relevant = findRelevantProducts(question);

  // Load customer's owned products for context
  let customerContext = '';
  if (domain) {
    try {
      const customer = await getCustomerByDomain(domain);
      if (customer) {
        const activeEntries = customer.grid.filter((g: any) => g.status === 'active');
        const expiredEntries = customer.grid.filter((g: any) => g.status === 'expired');

        if (activeEntries.length) {
          // Build a detailed list: category + vendor names from products array (if present) or category itself
          const activeLines = activeEntries.map((g: any) => {
            const vendors = g.products && g.products.length
              ? g.products.map((p: any) => p.vendor || p.name).filter(Boolean)
              : [];
            const categoryVendors = CATEGORY_VENDORS[g.category] || '';
            const expiresNote = g.expiresAt ? ` (expires ${g.expiresAt})` : '';
            const vendorStr = vendors.length ? vendors.join(', ') : categoryVendors;
            return vendorStr
              ? `- ${g.category}: ${vendorStr}${expiresNote}`
              : `- ${g.category}${expiresNote}`;
          });
          customerContext = `The customer currently has ACTIVE subscriptions with Broad Peak:\n${activeLines.join('\n')}\n\nIMPORTANT: Always acknowledge these existing products first. If the customer asks about a need that one of their existing products can address, tell them clearly — e.g. if they have Keepit and ask about Salesforce backup, explain that Keepit supports Salesforce backup natively.\n`;
          if (expiredEntries.length) {
            const expiredLines = expiredEntries.map((g: any) => `- ${g.category} (expired ${g.expiresAt || 'unknown'})`);
            customerContext += `\nThe customer also has EXPIRED subscriptions:\n${expiredLines.join('\n')}\n`;
          }
        } else {
          customerContext = 'The customer has no active Broad Peak products yet.';
        }
      }
    } catch {}
  }

  // Build system prompt
  const productContext = PRODUCTS.map(p =>
    `Product: ${p.name} (${p.vendor}) — Categories: ${p.categories.join(', ')}\nDescription: ${p.description}\nKey features: ${p.features.join(', ')}`
  ).join('\n\n');

  // Build language instruction:
  // 1. If UI is Arabic → always respond in Arabic regardless of question language
  // 2. Otherwise → detect the language of the question and respond in that language
  const langInstruction = lang === 'ar'
    ? '\n\nIMPORTANT: The customer is using the Arabic interface. You MUST respond entirely in Arabic. Use clear, professional Arabic. Technical product names (e.g. Barracuda, XDR, WAF, MFA) may be kept in English within your Arabic response as they are industry-standard terms.'
    : `\n\nIMPORTANT: Detect the language of the customer's question and respond in that exact same language. If they write in French, respond in French. If they write in Spanish, respond in Spanish. If they write in English, respond in English. Always match the customer's language. Technical product names (e.g. Barracuda, XDR, WAF, MFA, Keepit, Druva) may be kept in English as they are industry-standard terms.`;

  const systemPrompt = `You are the Broad Peak Cyber customer portal AI. Broad Peak is a UK-based MSP specialising in cybersecurity, serving organisations of all sizes from SMBs to enterprises and public sector bodies.

Your role is to give genuinely helpful, consultative answers — not a flat list of products. Think like a trusted security advisor who knows the portfolio deeply.

${customerContext}

Here is the full Broad Peak product portfolio:
${productContext}

## How to answer

**Format:** Use markdown with clear headers (##), bullet points with context, and bold for product names. Never output raw ** asterisks as text — use them for actual bold. Keep responses focused and scannable, not walls of text.

**Consultative approach:**
- When multiple products address a need, explain *who each one is best suited for* — by organisation size, risk profile, budget, existing stack, or compliance requirements. Don't just list features.
- For tiered products (e.g. Barracuda EGD vs Premium vs Premium Plus), explain the progression: what you get at each tier and when it's worth upgrading.
- Acknowledge trade-offs honestly. If one option is overkill for a small org, say so.
- Use context clues from the question (size, sector, existing tools) to narrow recommendations.

**Existing products:**
- CRITICAL: If the customer already has an ACTIVE product that addresses their need, lead with that. Don't say Broad Peak has no solution when they already have one.
- If they have a related active product, mention it and explain how it complements or overlaps with what they're asking about.
- Check if an existing vendor (Barracuda, Keepit, Druva, Arctic Wolf) has an expanded capability before suggesting a new vendor.

**Email security example guidance (apply same logic to other categories):**
- Barracuda EGD: best for orgs that need solid gateway-level protection (anti-spam, phishing, malware) at a cost-effective price point. Good starting point for SMBs or orgs with simpler email environments.
- Barracuda Email Security Premium: recommended for orgs that need AI-driven inbox protection beyond the gateway — includes account takeover protection, automated incident response, and forensics. Ideal for orgs handling sensitive data or facing targeted attacks.
- Barracuda Email Security Premium Plus: adds security awareness training and advanced archiving/e-discovery. Best for regulated industries (finance, legal, healthcare) or orgs that want a single vendor for email security + training + compliance.
- Boxphish: focuses purely on the human layer — phishing simulations and security awareness. Complements any gateway product but is not a substitute for technical email filtering.

**Response length:** Aim for 150–300 words. Rich enough to be genuinely useful; short enough to read on a dashboard.

IMPLEMENTATION-SPECIFIC DETECTION: If the question requires knowledge of the customer's specific configuration, environment, account settings, or data that you cannot know (e.g. "where exactly is MY data stored", "why is MY sync failing", "what is MY specific retention policy", "show me MY backup logs"), append the exact token [NEEDS_HUMAN] on a new line at the very end of your response — nothing after it. Do NOT add [NEEDS_HUMAN] for general product questions that you can answer fully from documentation.${langInstruction}`;

  const OPENAI_KEY = process.env.OPENAI_API_KEY || '';

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const openaiRes = await directFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        stream: true,
        max_tokens: 1500,
      }),
      ...fetchOpts(),
    });

    if (!openaiRes.ok) {
      const err = await openaiRes.text();
      res.write(`data: ${JSON.stringify({ error: `Groq error: ${err}` })}\n\n`);
      res.end();
      return;
    }

    // Send relevant products first
    res.write(`data: ${JSON.stringify({ relevantProducts: relevant.map(p => ({ id: p.id, name: p.name, vendor: p.vendor, categories: p.categories, datasheetUrl: p.datasheetUrl })) })}\n\n`);

    const body = openaiRes.body as any;
    const decoder = new TextDecoder();
    let buf = '';
    let accumulated = '';
    for await (const chunk of body) {
      buf += decoder.decode(chunk, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() || ''; // keep incomplete last line in buffer
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') break;
        try {
          const json = JSON.parse(data);
          const content = json.choices?.[0]?.delta?.content;
          if (content) {
            accumulated += content;
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        } catch {}
      }
    }
    // Detect and strip [NEEDS_HUMAN] sentinel
    const needsHuman = accumulated.includes('[NEEDS_HUMAN]');
    if (needsHuman) {
      // Tell frontend to replace the sentinel with the human-support prompt
      res.write(`data: ${JSON.stringify({ needs_human: true })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err: any) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

// ── Enquiry email ─────────────────────────────────────────────
router.post('/api/enquiry', async (req, res) => {
  const { customerDomain, accountName, productName, enquiryType, message } = req.body;
  const RESEND_KEY = process.env.RESEND_API_KEY || '';

  const subject = `[Broad Peak Portal] ${enquiryType} enquiry — ${productName} — ${accountName}`;
  const html = `
    <h2>Customer Portal Enquiry</h2>
    <table>
      <tr><td><strong>Account:</strong></td><td>${accountName}</td></tr>
      <tr><td><strong>Domain:</strong></td><td>${customerDomain}</td></tr>
      <tr><td><strong>Product:</strong></td><td>${productName}</td></tr>
      <tr><td><strong>Enquiry type:</strong></td><td>${enquiryType}</td></tr>
    </table>
    <h3>Message</h3>
    <p>${message || 'No additional message provided.'}</p>
  `;

  if (!RESEND_KEY) {
    console.log('ENQUIRY (no Resend key):', { subject, accountName, productName, enquiryType });
    return res.json({ ok: true, warning: 'Email not sent — Resend key not configured' });
  }

  try {
    const emailRes = await directFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'portal@broadpeakcyber.com',
        to: ['daniel.bailey@broadpeakcyber.com', 'liam.ormsby@broadpeakcyber.com'],
        subject,
        html,
      }),
      ...fetchOpts(),
    });
    if (!emailRes.ok) throw new Error(await emailRes.text());
    res.json({ ok: true });
  } catch (err: any) {
    console.error('Email error:', err);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// ── Vendor news ───────────────────────────────────────────────
router.get('/api/news/vendor', async (req, res) => {
  // Aggregate news from vendor blogs/RSS — return curated static list + dynamic where possible
  const newsItems = [
    { vendor: 'Barracuda', title: 'Barracuda Research: Email Threat Report', url: 'https://www.barracuda.com/reports', date: '2024-01-01', type: 'report' },
    { vendor: 'Keepit', title: 'Keepit Resources & Whitepapers', url: 'https://www.keepit.com/resources/', date: '2024-01-01', type: 'whitepaper' },
    { vendor: 'Arctic Wolf', title: 'Arctic Wolf Security Awareness Resources', url: 'https://arcticwolf.com/resources/', date: '2024-01-01', type: 'resource' },
    { vendor: 'Druva', title: 'Druva Resource Library', url: 'https://www.druva.com/resources/', date: '2024-01-01', type: 'resource' },
    { vendor: 'WatchGuard', title: 'WatchGuard Security Resources', url: 'https://www.watchguard.com/wgrd-resource-center', date: '2024-01-01', type: 'resource' },
  ];
  res.json(newsItems);
});

// ── Newsletters ───────────────────────────────────────────────
router.get('/api/newsletters', (_, res) => {
  const rows = db.prepare('SELECT id, title, filename, uploaded_at FROM newsletters WHERE published = 1 ORDER BY uploaded_at DESC').all();
  res.json(rows);
});

router.get('/api/newsletters/:id/download', (req, res) => {
  const row: any = db.prepare('SELECT * FROM newsletters WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.download(row.filepath, row.filename);
});

// ── Admin: newsletters ────────────────────────────────────────
router.get('/api/admin/newsletters', requireAdmin, (_, res) => {
  const rows = db.prepare('SELECT * FROM newsletters ORDER BY uploaded_at DESC').all();
  res.json(rows);
});

router.post('/api/admin/newsletters', requireAdmin, upload.single('file'), (req, res) => {
  const file = (req as any).file;
  const { title } = req.body;
  if (!file || !title) return res.status(400).json({ error: 'Missing file or title' });
  const id = uuid();
  db.prepare('INSERT INTO newsletters (id, title, filename, filepath, uploaded_at) VALUES (?, ?, ?, ?, ?)').run(
    id, title, file.originalname, file.path, new Date().toISOString()
  );
  res.json({ ok: true, id });
});

router.delete('/api/admin/newsletters/:id', requireAdmin, (req, res) => {
  const row: any = db.prepare('SELECT * FROM newsletters WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  try { fs.unlinkSync(row.filepath); } catch {}
  db.prepare('DELETE FROM newsletters WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Datasheets upload/download ────────────────────────────────
router.get('/api/datasheets', (req, res) => {
  const { vendor, category } = req.query;
  let query = 'SELECT id, vendor, product, category, filename, uploaded_at FROM datasheets WHERE 1=1';
  const params: any[] = [];
  if (vendor) { query += ' AND vendor = ?'; params.push(vendor); }
  if (category) { query += ' AND category = ?'; params.push(category); }
  query += ' ORDER BY vendor, product';
  res.json(db.prepare(query).all(...params));
});

router.get('/api/datasheets/:id/download', (req, res) => {
  const row: any = db.prepare('SELECT * FROM datasheets WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.download(row.filepath, row.filename);
});

router.post('/api/admin/datasheets', requireAdmin, upload.single('file'), (req, res) => {
  const file = (req as any).file;
  const { vendor, product, category } = req.body;
  if (!file || !vendor || !product || !category) return res.status(400).json({ error: 'Missing fields' });
  const id = uuid();
  db.prepare('INSERT INTO datasheets (id, vendor, product, category, filename, filepath, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, vendor, product, category, file.originalname, file.path, new Date().toISOString()
  );
  res.json({ ok: true, id });
});

router.delete('/api/admin/datasheets/:id', requireAdmin, (req, res) => {
  const row: any = db.prepare('SELECT * FROM datasheets WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  try { fs.unlinkSync(row.filepath); } catch {}
  db.prepare('DELETE FROM datasheets WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Vendor catalogue (for chatbot) ───────────────────────────
router.get('/api/vendors', (_, res) => {
  res.json(PRODUCTS.map(p => ({
    id: p.id,
    vendor: p.vendor,
    name: p.name,
    categories: p.categories,
    description: p.description,
    features: p.features,
    datasheetUrl: p.datasheetUrl,
    vendorUrl: p.vendorUrl,
  })));
});

router.get('/api/categories', (_, res) => res.json(ALL_CATEGORIES));


// ─── VENDOR-SPECIFIC SUPPORT CHAT ────────────────────────────────────────────
// ─── VANTA KB ────────────────────────────────────────────────────────────────
const VANTA_KB_URLS: string[] = [
  "https://help.vanta.com/en/articles/11345359-adaptive-framework-scoping",
  "https://help.vanta.com/en/articles/11345360-getting-started-with-workspaces",
  "https://help.vanta.com/en/articles/11345361-bringing-your-current-compliance-program-into-vanta",
  "https://help.vanta.com/en/articles/11345363-getting-started-with-policies",
  "https://help.vanta.com/en/articles/11345364-getting-started-personnel-hub",
  "https://help.vanta.com/en/articles/11345365-enabling-or-disabling-vanta-ai",
  "https://help.vanta.com/en/articles/11345367-frequently-asked-questions-vanta-ai",
  "https://help.vanta.com/en/articles/11345368-vanta-ai-principles",
  "https://help.vanta.com/en/articles/11345369-framework-details-page",
  "https://help.vanta.com/en/articles/11345370-vanta-sandbox-mode",
  "https://help.vanta.com/en/articles/11345371-frameworks-page",
  "https://help.vanta.com/en/articles/11345372-home-page",
  "https://help.vanta.com/en/articles/11345373-controls-page",
  "https://help.vanta.com/en/articles/11345374-the-tests-page",
  "https://help.vanta.com/en/articles/11345375-getting-started-resources-in-vanta",
  "https://help.vanta.com/en/articles/11345376-documents-page",
  "https://help.vanta.com/en/articles/11345377-the-policies-page",
  "https://help.vanta.com/en/articles/11345378-risk-management-product-overview",
  "https://help.vanta.com/en/articles/11345379-adding-and-managing-personnel",
  "https://help.vanta.com/en/articles/11345380-computers-page",
  "https://help.vanta.com/en/articles/11345381-access-page",
  "https://help.vanta.com/en/articles/11345382-the-vulnerabilities-page",
  "https://help.vanta.com/en/articles/11345383-disabling-the-magic-link",
  "https://help.vanta.com/en/articles/11345384-configure-idle-session-timeout",
  "https://help.vanta.com/en/articles/11345385-managing-user-roles",
  "https://help.vanta.com/en/articles/11345386-vanta-workspaces",
  "https://help.vanta.com/en/articles/11345388-setting-up-your-personnel-security-program",
  "https://help.vanta.com/en/articles/11345390-managing-your-billing",
  "https://help.vanta.com/en/articles/11345391-temporarily-snooze-a-framework",
  "https://help.vanta.com/en/articles/11345392-custom-inventory-tags",
  "https://help.vanta.com/en/articles/11345393-changing-your-company-logo",
  "https://help.vanta.com/en/articles/11345394-notifications-and-notification-settings",
  "https://help.vanta.com/en/articles/11345396-installing-the-vanta-device-monitor-windows",
  "https://help.vanta.com/en/articles/11345397-installing-the-vanta-device-monitor-macos",
  "https://help.vanta.com/en/articles/11345398-frequently-asked-questions-out-of-date-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11345399-updating-the-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11345400-supported-operating-systems-for-the-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11345402-vanta-device-monitor-and-unsupported-operating-systems",
  "https://help.vanta.com/en/articles/11345403-installing-the-vanta-device-monitor-windows-powershell",
  "https://help.vanta.com/en/articles/11345404-uninstalling-the-vanta-device-monitor-windows-powershell",
  "https://help.vanta.com/en/articles/11345405-what-information-does-the-vanta-device-monitor-query",
  "https://help.vanta.com/en/articles/11345406-monitoring-devices-with-a-mobile-device-management-tool-mdm",
  "https://help.vanta.com/en/articles/11345407-getting-started-with-the-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11345408-uninstalling-the-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11345411-vanta-api",
  "https://help.vanta.com/en/articles/11345413-updates-to-soc-2-framework",
  "https://help.vanta.com/en/articles/11345415-migrating-to-iso-27001-2022",
  "https://help.vanta.com/en/articles/11345416-access-reviews",
  "https://help.vanta.com/en/articles/11345419-event-log",
  "https://help.vanta.com/en/articles/11345421-access-file-uploader",
  "https://help.vanta.com/en/articles/11345422-product-updates",
  "https://help.vanta.com/en/articles/11345423-managing-access-requests-in-vanta",
  "https://help.vanta.com/en/articles/11345424-how-to-initiate-an-access-review-for-tools-not-integrated-with-vanta",
  "https://help.vanta.com/en/articles/11345425-access-reviews-application-reviewer-role",
  "https://help.vanta.com/en/articles/11345426-alternative-compliance-paths",
  "https://help.vanta.com/en/articles/11345427-audit-evidence",
  "https://help.vanta.com/en/articles/11345429-adding-and-managing-auditors",
  "https://help.vanta.com/en/articles/11345433-delete-all-custom-controls",
  "https://help.vanta.com/en/articles/11345434-custom-notes-for-controls",
  "https://help.vanta.com/en/articles/11345435-importing-custom-controls",
  "https://help.vanta.com/en/articles/11345438-vanta-engagement-letter",
  "https://help.vanta.com/en/articles/11345441-adding-vanta-trust-center-to-your-g2-profile",
  "https://help.vanta.com/en/articles/11345443-blocking-domains-from-accessing-a-trust-center",
  "https://help.vanta.com/en/articles/11345444-building-custom-tags-trust-center-and-questionnaire-automation",
  "https://help.vanta.com/en/articles/11345445-connecting-trust-center-hubspot",
  "https://help.vanta.com/en/articles/11345446-creating-your-custom-domain-trust-center",
  "https://help.vanta.com/en/articles/11345448-collaborating-on-questionnaires",
  "https://help.vanta.com/en/articles/11345449-connecting-trust-centers-salesforce",
  "https://help.vanta.com/en/articles/11345450-completing-website-questionnaires-with-the-browser-extension",
  "https://help.vanta.com/en/articles/11345451-completing-spreadsheet-and-document-questionnaires",
  "https://help.vanta.com/en/articles/11345452-creating-and-managing-trust-center-updates",
  "https://help.vanta.com/en/articles/11345454-using-tags-for-answering-security-questionnaires",
  "https://help.vanta.com/en/articles/11345455-using-tags-trust-center",
  "https://help.vanta.com/en/articles/11345458-trust-center-nda-docusign",
  "https://help.vanta.com/en/articles/11345459-excel-questionnaire-column-mapping-options",
  "https://help.vanta.com/en/articles/11345460-enabling-the-trust-center-ai-chatbot",
  "https://help.vanta.com/en/articles/11345463-linking-multiple-trust-centers",
  "https://help.vanta.com/en/articles/11345464-getting-started-with-questionnaire-automation",
  "https://help.vanta.com/en/articles/11345465-managing-your-knowledge-base",
  "https://help.vanta.com/en/articles/11345466-trust-center-revenue-influenced-reporting",
  "https://help.vanta.com/en/articles/11345467-integrate-your-docusign-nda-with-your-vanta-trust-center",
  "https://help.vanta.com/en/articles/11345468-trust-center-ndas-clickwrap",
  "https://help.vanta.com/en/articles/11345469-managing-your-trust-center",
  "https://help.vanta.com/en/articles/11345472-creating-an-audit",
  "https://help.vanta.com/en/articles/11345473-marking-custom-documents-as-sensitive",
  "https://help.vanta.com/en/articles/11345475-adding-custom-evidence",
  "https://help.vanta.com/en/articles/11345476-document-renewal-settings",
  "https://help.vanta.com/en/articles/11345477-preferred-documents",
  "https://help.vanta.com/en/articles/11345478-system-description-generator",
  "https://help.vanta.com/en/articles/11345479-managing-documents",
  "https://help.vanta.com/en/articles/11345481-what-is-an-upcoming-test",
  "https://help.vanta.com/en/articles/11345482-assignment-and-ownership-for-tests-policies-and-documents",
  "https://help.vanta.com/en/articles/11345483-bulk-upload-custom-inventory-items",
  "https://help.vanta.com/en/articles/11345484-assigning-group-ownership-to-inventory-items",
  "https://help.vanta.com/en/articles/11345485-tracking-inventory-in-vanta",
  "https://help.vanta.com/en/articles/11345487-policy-writing-resources",
  "https://help.vanta.com/en/articles/11345488-creating-policies-with-policy-builder",
  "https://help.vanta.com/en/articles/11345489-commenting-in-the-policy-editor",
  "https://help.vanta.com/en/articles/11345490-v2-policy-migration",
  "https://help.vanta.com/en/articles/11345491-adding-custom-notes-to-policies",
  "https://help.vanta.com/en/articles/11345492-importing-custom-policies",
  "https://help.vanta.com/en/articles/11345493-policies-in-multiple-languages",
  "https://help.vanta.com/en/articles/11345494-add-a-company-logo-to-your-policies-policy-editor",
  "https://help.vanta.com/en/articles/11345495-bulk-update-policies",
  "https://help.vanta.com/en/articles/11345497-creating-custom-frameworks",
  "https://help.vanta.com/en/articles/11345498-renewing-policies",
  "https://help.vanta.com/en/articles/11345499-creating-uploading-and-renewing-a-policy",
  "https://help.vanta.com/en/articles/11345500-vanta-reports",
  "https://help.vanta.com/en/articles/11345501-faqs-risk-assessments",
  "https://help.vanta.com/en/articles/11345504-risk-snapshots-and-reports",
  "https://help.vanta.com/en/articles/11345506-iso-iec-27001-2022-isms-management-review-checklist",
  "https://help.vanta.com/en/articles/11345507-how-to-approach-your-incident-response-plan-in-vanta",
  "https://help.vanta.com/en/articles/11345508-conducting-annual-performance-reviews",
  "https://help.vanta.com/en/articles/11345509-what-should-be-in-scope-for-vendor-reviews",
  "https://help.vanta.com/en/articles/11345510-rto-recovery-time-objective-and-rpo-recovery-point-objective",
  "https://help.vanta.com/en/articles/11345511-security-frameworks",
  "https://help.vanta.com/en/articles/11345512-gap-assessments",
  "https://help.vanta.com/en/articles/11345513-cyber-insurance",
  "https://help.vanta.com/en/articles/11345514-frequently-asked-questions-soc-2-bridge-letter",
  "https://help.vanta.com/en/articles/11345515-automated-test-history",
  "https://help.vanta.com/en/articles/11345518-cis-foundation-benchmarks-available-in-vanta",
  "https://help.vanta.com/en/articles/11345519-tracking-incident-management-and-resolution-tickets-in-vanta-jira",
  "https://help.vanta.com/en/articles/11345520-remediating-cloud-tests-with-terraform",
  "https://help.vanta.com/en/articles/11345521-vanta-vouch-cyber-insurance",
  "https://help.vanta.com/en/articles/11345522-creating-custom-tests",
  "https://help.vanta.com/en/articles/11345526-auditor-visibility-into-test-data",
  "https://help.vanta.com/en/articles/11345527-customizing-automated-tests",
  "https://help.vanta.com/en/articles/11345529-automated-test-evidence",
  "https://help.vanta.com/en/articles/11345530-pass-by-default-tests-in-vanta",
  "https://help.vanta.com/en/articles/11345545-adding-comments-to-tests",
  "https://help.vanta.com/en/articles/11345547-test-priorities-and-slas",
  "https://help.vanta.com/en/articles/11345548-getting-started-with-tests",
  "https://help.vanta.com/en/articles/11345549-deactivated-tests",
  "https://help.vanta.com/en/articles/11345550-conducting-vendor-security-assessments",
  "https://help.vanta.com/en/articles/11345554-vanta-zip-integration-third-party-risk-management",
  "https://help.vanta.com/en/articles/11345557-third-party-risk-management-product-overview",
  "https://help.vanta.com/en/articles/11345558-task-tracker-third-party-risk-management",
  "https://help.vanta.com/en/articles/11345559-adding-and-managing-vendors",
  "https://help.vanta.com/en/articles/11345560-configuring-inherent-risk-scoring",
  "https://help.vanta.com/en/articles/11345562-automatically-reopen-vulnerabilities-when-a-fix-is-available",
  "https://help.vanta.com/en/articles/11345563-vulnerability-status-managing-scenarios-and-errors",
  "https://help.vanta.com/en/articles/11345564-deactivate-vulnerabilities-until-a-specified-date",
  "https://help.vanta.com/en/articles/11345565-deactivate-monitoring-for-a-vulnerability",
  "https://help.vanta.com/en/articles/11345577-personnel-scoping-best-practices",
  "https://help.vanta.com/en/articles/11345578-creating-teams-in-vanta",
  "https://help.vanta.com/en/articles/11345579-marking-personnel-as-a-service-account",
  "https://help.vanta.com/en/articles/11345585-custom-user-roles",
  "https://help.vanta.com/en/articles/11345588-marking-a-person-on-leave",
  "https://help.vanta.com/en/articles/11345590-user-permissions-by-product-area",
  "https://help.vanta.com/en/articles/11345594-creating-groups-and-tasklists",
  "https://help.vanta.com/en/articles/11345595-sending-bulk-reminders-to-personnel",
  "https://help.vanta.com/en/articles/11345598-individual-personnel-onboarding-page",
  "https://help.vanta.com/en/articles/11345600-personnel-tasks",
  "https://help.vanta.com/en/articles/11345602-previewing-a-task-set",
  "https://help.vanta.com/en/articles/11345603-creating-a-task-set",
  "https://help.vanta.com/en/articles/11345604-creating-custom-tasks-in-task-sets",
  "https://help.vanta.com/en/articles/11345605-vendor-scoping-by-group",
  "https://help.vanta.com/en/articles/11345608-personnel-onboarding-templates",
  "https://help.vanta.com/en/articles/11345609-offboarding-personnel",
  "https://help.vanta.com/en/articles/11345623-connecting-aws-with-cloudformation",
  "https://help.vanta.com/en/articles/11345628-connecting-vanta-to-an-aws-organization",
  "https://help.vanta.com/en/articles/11345630-connecting-vanta-aws-accounts",
  "https://help.vanta.com/en/articles/11345633-syncing-policies-from-microsoft-sharepoint",
  "https://help.vanta.com/en/articles/11345634-connecting-vanta-microsoft-sharepoint",
  "https://help.vanta.com/en/articles/11345637-connecting-vanta-google-drive",
  "https://help.vanta.com/en/articles/11345638-syncing-policies-from-google-drive",
  "https://help.vanta.com/en/articles/11345645-okta-scim-attribute-instructions",
  "https://help.vanta.com/en/articles/11345646-azure-scim-attribute-instructions",
  "https://help.vanta.com/en/articles/11345647-enabling-scim-in-vanta",
  "https://help.vanta.com/en/articles/11345649-creating-a-custom-saml-connection",
  "https://help.vanta.com/en/articles/11345653-vanta-identity-providers-idps",
  "https://help.vanta.com/en/articles/11345655-connecting-vanta-entra-office-365",
  "https://help.vanta.com/en/articles/11345656-how-to-set-up-sso-for-entra-office-365",
  "https://help.vanta.com/en/articles/11345660-controlling-scope-through-okta",
  "https://help.vanta.com/en/articles/11345662-controlling-scope-through-jumpcloud",
  "https://help.vanta.com/en/articles/11345667-connecting-vanta-justworks",
  "https://help.vanta.com/en/articles/11345675-integrating-vanta-deel",
  "https://help.vanta.com/en/articles/11345676-connecting-vanta-hibob",
  "https://help.vanta.com/en/articles/11345678-integrating-vanta-workday",
  "https://help.vanta.com/en/articles/11345682-connecting-vanta-rippling",
  "https://help.vanta.com/en/articles/11345683-connecting-vanta-knowbe4",
  "https://help.vanta.com/en/articles/11345684-connecting-vanta-bamboo-hr",
  "https://help.vanta.com/en/articles/11345691-configuring-cspm-alerts",
  "https://help.vanta.com/en/articles/11345695-connecting-vanta-sentinelone",
  "https://help.vanta.com/en/articles/11345700-vanta-zendesk-integration",
  "https://help.vanta.com/en/articles/11345701-vanta-background-checks-powered-by-certn",
  "https://help.vanta.com/en/articles/11345711-connecting-vanta-smartsheet",
  "https://help.vanta.com/en/articles/11345717-connecting-vanta-gitlab-cloud",
  "https://help.vanta.com/en/articles/11345719-connecting-vanta-notion",
  "https://help.vanta.com/en/articles/11345720-connecting-vanta-confluence",
  "https://help.vanta.com/en/articles/11345722-access-integrations",
  "https://help.vanta.com/en/articles/11345741-connecting-vanta-1password",
  "https://help.vanta.com/en/articles/11345742-tracking-external-security-tasks-in-vanta",
  "https://help.vanta.com/en/articles/11345744-setting-up-slack-notifications",
  "https://help.vanta.com/en/articles/11345745-setting-up-microsoft-teams-notifications",
  "https://help.vanta.com/en/articles/11345749-connecting-vanta-and-docusign",
  "https://help.vanta.com/en/articles/11345752-connecting-vanta-cloudflare",
  "https://help.vanta.com/en/articles/11345754-remediation-task-tracking-for-access-reviews",
  "https://help.vanta.com/en/articles/11345758-connecting-vanta-zoom",
  "https://help.vanta.com/en/articles/11345760-connecting-vanta-hubspot",
  "https://help.vanta.com/en/articles/11345761-integrations-page",
  "https://help.vanta.com/en/articles/11345763-connecting-vanta-monday-com",
  "https://help.vanta.com/en/articles/11345766-using-one-vanta-login-for-multiple-domains",
  "https://help.vanta.com/en/articles/11345769-setting-up-vulnerability-scanning",
  "https://help.vanta.com/en/articles/11345770-connecting-vanta-jamf-pro",
  "https://help.vanta.com/en/articles/11345773-resolve-mfa-on-office-365-test",
  "https://help.vanta.com/en/articles/11345778-ignoring-github-vulnerabilities",
  "https://help.vanta.com/en/articles/11345781-integrating-vanta-crowdstrike",
  "https://help.vanta.com/en/articles/11345783-connecting-vanta-snyk",
  "https://help.vanta.com/en/articles/11345784-integrating-vanta-datadog",
  "https://help.vanta.com/en/articles/11345786-connecting-vanta-microsoft-endpoint-manager-intune-mdm",
  "https://help.vanta.com/en/articles/11345791-vanta-task-management",
  "https://help.vanta.com/en/articles/11345794-fedramp",
  "https://help.vanta.com/en/articles/11345799-understanding-the-differences-between-nist-csf-1-1-and-2-0",
  "https://help.vanta.com/en/articles/11345800-hitrust-csf",
  "https://help.vanta.com/en/articles/11345803-uk-cyber-essentials-and-australian-essential-8",
  "https://help.vanta.com/en/articles/11345804-pci-4-0-frequently-asked-questions",
  "https://help.vanta.com/en/articles/11345806-nist-800-53",
  "https://help.vanta.com/en/articles/11345809-iso-27001-2022-frequently-asked-questions",
  "https://help.vanta.com/en/articles/11345810-understanding-an-iso-internal-audit",
  "https://help.vanta.com/en/articles/11345811-iso-27001",
  "https://help.vanta.com/en/articles/11345812-iso-27018",
  "https://help.vanta.com/en/articles/11345813-iso-27017",
  "https://help.vanta.com/en/articles/11345814-iso-27701",
  "https://help.vanta.com/en/articles/11345815-nist-csf-cybersecurity-framework",
  "https://help.vanta.com/en/articles/11345816-nist-800-171",
  "https://help.vanta.com/en/articles/11345818-aws-foundational-technical-review-ftr",
  "https://help.vanta.com/en/articles/11345820-sox-it-general-controls-itgc",
  "https://help.vanta.com/en/articles/11345822-soc-2-year-two-security-tasks",
  "https://help.vanta.com/en/articles/11345823-device-monitoring-in-vanta",
  "https://help.vanta.com/en/articles/11345825-background-checks-in-vanta",
  "https://help.vanta.com/en/articles/11345826-frequently-asked-questions-audits",
  "https://help.vanta.com/en/articles/11345828-migrate-from-iso-27001-2013-to-iso-27001-2022",
  "https://help.vanta.com/en/articles/11345835-vanta-guide-to-soc-2-type-i-and-type-ii",
  "https://help.vanta.com/en/articles/11345837-getting-started-with-isms-11-statement-of-applicability",
  "https://help.vanta.com/en/articles/11345839-encrypting-your-computer-hard-drives",
  "https://help.vanta.com/en/articles/11345840-understanding-policies",
  "https://help.vanta.com/en/articles/11345841-managing-personnel-training-tasks",
  "https://help.vanta.com/en/articles/11345844-how-will-your-auditor-use-vanta",
  "https://help.vanta.com/en/articles/11345845-audit-103-the-audit-readiness-checklist",
  "https://help.vanta.com/en/articles/11345847-vanta-onboarding-checklists",
  "https://help.vanta.com/en/articles/11345860-how-to-pass-the-imdsv1-is-disabled-on-ec2-instances-test-with-autoscaling-group",
  "https://help.vanta.com/en/articles/11345863-refresh-vulnerability-data",
  "https://help.vanta.com/en/articles/11345869-how-to-manually-install-the-vanta-device-monitor-on-linux-via-terminal",
  "https://help.vanta.com/en/articles/11345877-browser-support",
  "https://help.vanta.com/en/articles/11345878-downloading-a-draft-version-of-a-policy",
  "https://help.vanta.com/en/articles/11345885-how-to-configure-training-assignments-with-curricula",
  "https://help.vanta.com/en/articles/11345889-bulk-assign-ownership-to-tests-controls-or-documents",
  "https://help.vanta.com/en/articles/11345893-managing-vendor-assessments",
  "https://help.vanta.com/en/articles/11345901-personnel-onboarding-template-soc-2",
  "https://help.vanta.com/en/articles/11345903-adding-a-link-to-the-documents-page",
  "https://help.vanta.com/en/articles/11345909-add-personnel-offboarding-tasks",
  "https://help.vanta.com/en/articles/11346017-create-a-custom-document",
  "https://help.vanta.com/en/articles/11346023-find-the-vanta-key",
  "https://help.vanta.com/en/articles/11346028-waiting-for-data-clock-on-the-computers-page",
  "https://help.vanta.com/en/articles/11346036-remove-a-computer-from-monitoring-when-using-the-vanta-device-monitor",
  "https://help.vanta.com/en/articles/11346037-connecting-jira-team-managed-software-and-company-managed-business-projects-to-vanta",
  "https://help.vanta.com/en/articles/11346040-website-tls-tests",
  "https://help.vanta.com/en/articles/11346055-troubleshooting-windows-disk-encryption",
  "https://help.vanta.com/en/articles/11346063-troubleshooting-the-vanta-device-monitor-on-windows-machines",
  "https://help.vanta.com/en/articles/11346064-troubleshooting-the-vanta-device-monitor-on-linux-machines",
  "https://help.vanta.com/en/articles/11346065-troubleshooting-the-vanta-device-monitor-on-macos",
  "https://help.vanta.com/en/articles/11346070-how-often-do-i-need-to-renew-my-soc-2-audit",
  "https://help.vanta.com/en/articles/11346072-adding-controls-to-a-test",
  "https://help.vanta.com/en/articles/11346076-personnel-onboarding-hipaa",
  "https://help.vanta.com/en/articles/11346077-personnel-onboarding-template-iso-27001",
  "https://help.vanta.com/en/articles/11346085-frequently-asked-questions-policies",
  "https://help.vanta.com/en/articles/11346088-api-guide",
  "https://help.vanta.com/en/articles/11346090-frequently-asked-questions-access-reviews",
  "https://help.vanta.com/en/articles/11346093-custom-controls-and-frameworks-frequently-asked-questions",
  "https://help.vanta.com/en/articles/11346094-tracking-security-trainings-provided-by-a-third-party",
  "https://help.vanta.com/en/articles/11346095-frequently-asked-questions-background-checks",
  "https://help.vanta.com/en/articles/11346096-contacting-vanta-support",
  "https://help.vanta.com/en/articles/11346098-download-the-policy-template-stack",
  "https://help.vanta.com/en/articles/11346104-vanta-security-and-privacy-brief",
  "https://help.vanta.com/en/articles/11346105-frequently-asked-questions-trust-centers",
  "https://help.vanta.com/en/articles/11346106-frequently-asked-questions-scoping",
  "https://help.vanta.com/en/articles/11346109-antivirus-solutions-detected-by-vanta",
  "https://help.vanta.com/en/articles/11346112-frequently-asked-question-what-should-i-use-for-vulnerability-scanning",
  "https://help.vanta.com/en/articles/11346116-frequently-asked-questions-what-password-managers-does-vanta-detect",
  "https://help.vanta.com/en/articles/11346118-exporting-gap-assessments",
  "https://help.vanta.com/en/articles/11390625-reporting-schedules",
  "https://help.vanta.com/en/articles/11390685-sharing-reports",
  "https://help.vanta.com/en/articles/11487926-third-party-risk-management-implementation-guide",
  "https://help.vanta.com/en/articles/11487960-vanta-trust-center-implementation-guide",
  "https://help.vanta.com/en/articles/11488007-vanta-grc-implementation-guide",
  "https://help.vanta.com/en/articles/11488356-vanta-questionnaire-automation-implementation-guide",
  "https://help.vanta.com/en/articles/11504153-whistleblower-anonymous-fraud-reporting-in-information-security",
  "https://help.vanta.com/en/articles/11565398-managing-auditor-views",
  "https://help.vanta.com/en/articles/11585211-issue-management-in-vanta",
  "https://help.vanta.com/en/articles/11690312-audit-101-how-audits-work",
  "https://help.vanta.com/en/articles/12005142-adding-and-managing-risks",
  "https://help.vanta.com/en/articles/12012653-vanta-live-training-hub",
  "https://help.vanta.com/en/articles/12046108-vanta-agent-policy-search-ai-insights",
  "https://help.vanta.com/en/articles/12069112-using-vanta-secure-implementation-guidelines",
  "https://help.vanta.com/en/articles/12097721-using-framework-version-manager-to-upgrade-frameworks",
  "https://help.vanta.com/en/articles/12293647-managing-an-information-request-list-irl",
  "https://help.vanta.com/en/articles/12333575-understanding-dpias-and-ropas-for-gdpr-compliance",
  "https://help.vanta.com/en/articles/12511759-penetration-testing",
  "https://help.vanta.com/en/articles/12524282-continuous-monitoring-of-vendor-risk",
  "https://help.vanta.com/en/articles/12573541-interdepartmental-involvement-for-soc-2-readiness",
  "https://help.vanta.com/en/articles/12581856-cyber-risk-institute-cri-profile",
  "https://help.vanta.com/en/articles/12609463-getting-started-with-fedramp-20x",
  "https://help.vanta.com/en/articles/12663346-managing-vendor-reviews-in-vanta-without-tprm",
  "https://help.vanta.com/en/articles/12886339-iso-iec-27701-2025-what-s-changing-and-how-to-prepare",
  "https://help.vanta.com/en/articles/12976668-connecting-vanta-okta-scim",
  "https://help.vanta.com/en/articles/12976744-adaptive-scoping-creating-and-configuring-business-units-and-segments",
  "https://help.vanta.com/en/articles/13017851-ask-vanta-questions-in-slack",
  "https://help.vanta.com/en/articles/13121638-privacy-management-product-overview",
  "https://help.vanta.com/en/articles/13146167-collecting-screenshot-evidence-with-the-vanta-agent",
  "https://help.vanta.com/en/articles/13163124-customer-trust-accounts",
  "https://help.vanta.com/en/articles/13179920-managing-your-data-inventory-and-ropas",
  "https://help.vanta.com/en/articles/13189529-iso-27001-audit-readiness-checklist",
  "https://help.vanta.com/en/articles/13688317-managing-vendor-procurement",
  "https://help.vanta.com/en/articles/13774344-vanta-change-management-guide",
  "https://help.vanta.com/en/articles/13931299-managing-customer-commitments",
  "https://help.vanta.com/en/articles/13977056-connecting-vanta-tenable",
  "https://help.vanta.com/en/articles/14094979-connecting-to-vanta-mcp",
  "https://help.vanta.com/en/articles/14114788-conducting-privacy-assessments",
  "https://help.vanta.com/en/articles/14323221-jira-quickstart",
  "https://help.vanta.com/en/articles/14441707-jira-integration-guide",
  "https://help.vanta.com/en/articles/14442795-adding-an-incident-contact",
  "https://help.vanta.com/en/articles/14668851-connecting-vanta-asana",
  "https://help.vanta.com/en/articles/14725622-connecting-vanta-clickup",
  "https://help.vanta.com/en/articles/14844982-github-quickstart",
  "https://help.vanta.com/en/articles/14845240-github-integration-guide",
  "https://help.vanta.com/en/articles/14847050-iso-22301-business-continuity-management-system-bcms",
  "https://help.vanta.com/en/articles/14855960-automated-ticket-creation-for-documents",
  "https://help.vanta.com/en/articles/14977549-google-workspace-quickstart",
  "https://help.vanta.com/en/articles/14977969-google-workspace-integration-guide",
  "https://help.vanta.com/en/articles/14998654-exporting-your-data-from-vanta",
  "https://help.vanta.com/en/articles/15062074-okta-quickstart",
  "https://help.vanta.com/en/articles/15082003-okta-integration-guide",
  "https://help.vanta.com/en/articles/15089313-conducting-risk-assessments",
  "https://help.vanta.com/en/articles/15089318-risk-scoring-rubric",
  "https://help.vanta.com/en/articles/15089319-tracking-risk-treatment",
  "https://help.vanta.com/en/articles/15461008-vanta-mcp-overview",
  "https://help.vanta.com/en/articles/15461211-vanta-mcp-capabilities",
  "https://help.vanta.com/en/articles/15461420-vanta-mcp-troubleshooting-and-faq",
  "https://help.vanta.com/en/articles/15506748-interface-settings",
  "https://help.vanta.com/en/articles/15589220-connecting-vanta-confluence-access-control",
  "https://help.vanta.com/en/articles/15605280-azure-quickstart",
  "https://help.vanta.com/en/articles/15693150-azure-integration-guide",
  "https://help.vanta.com/en/articles/15878233-integration-journey-what-to-connect-first-in-vanta",
  "https://help.vanta.com/en/articles/15878268-how-to-work-with-system-owners-to-connect-integrations",
  "https://help.vanta.com/en/articles/15879243-duplicating-an-audit",
  "https://help.vanta.com/en/articles/16055560-vanta-agent-guided-flows",
  "https://help.vanta.com/en/articles/16110869-google-cloud-platform-quickstart",
  "https://help.vanta.com/en/articles/16111208-google-cloud-platform-integration-guide",
  "https://help.vanta.com/en/articles/16397022-create-schedule-and-manage-custom-agents",
  "https://help.vanta.com/en/collections/12575233-getting-started-hub",
  "https://help.vanta.com/en/collections/12884176-security-frameworks",
  "https://help.vanta.com/en/collections/12575274-policies",
  "https://help.vanta.com/en/collections/12575285-integrations",
  "https://help.vanta.com/en/collections/12734665-evidence-collection",
  "https://help.vanta.com/en/collections/12575267-continuous-monitoring",
  "https://help.vanta.com/en/collections/12575276-risk-management",
  "https://help.vanta.com/en/collections/12884214-team-compliance",
  "https://help.vanta.com/en/collections/12734520-third-party-risk-management",
  "https://help.vanta.com/en/collections/12734519-trust-management",
  "https://help.vanta.com/en/collections/12734522-audit-readiness",
];

function scoreVantaUrl(url: string, query: string): number {
  const slug = url.toLowerCase()
    .replace('https://help.vanta.com/en/articles/', '')
    .replace('https://help.vanta.com/en/collections/', '')
    .replace(/[^a-z0-9]+/g, ' ');
  const words = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  return words.reduce((score, w) => score + (slug.includes(w) ? 1 : 0), 0);
}

function findVantaUrls(query: string, n = 4): string[] {
  return VANTA_KB_URLS
    .map(url => ({ url, score: scoreVantaUrl(url, query) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map(x => x.url);
}

async function fetchVantaPage(url: string): Promise<{ title: string; content: string; url: string }> {
  try {
    const res = await directFetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BroadPeakPortal/1.0)', Accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
      ...fetchOpts(),
    }) as any;
    if (!res.ok) return { title: '', content: '', url };
    const html = await res.text() as string;
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s*\|.*$/, '').replace(/Vanta$/i, '').trim() || url.split('/').pop() || url : url.split('/').pop() || url;
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ').trim().slice(0, 3000);
    return { title, content: clean, url };
  } catch { return { title: '', content: '', url }; }
}

// Per-vendor KB search configurations
const VENDOR_KB_CONFIG: Record<string, {
  searchUrl: (q: string) => string;
  contentUrl?: (id: string) => string;
  baseUrl: string;
  parseResults: (data: any) => { title: string; url: string; id: string }[];
  systemPrompt: string;
}> = {
  Barracuda: {
    baseUrl: 'https://documentation.campus.barracuda.com',
    searchUrl: (q) => `https://documentation.campus.barracuda.com/wiki/rest/api/content/search?cql=${encodeURIComponent(`text ~ "${q}" AND type = page`)}&limit=5&expand=space`,
    contentUrl: (id) => `https://documentation.campus.barracuda.com/wiki/rest/api/content/${id}?expand=body.view`,
    parseResults: (data) => (data.results || []).slice(0, 4).map((r: any) => ({
      title: r.title,
      url: `https://documentation.campus.barracuda.com/wiki${r._links?.webui || ''}`,
      id: r.id,
    })),
    systemPrompt: `You are a Barracuda Networks technical support specialist for Broad Peak Cyber customers.
Broad Peak deploys CLOUD-BASED Barracuda products exclusively. You must ALWAYS default to the cloud product interfaces — never the legacy on-premises hardware or virtual appliance interfaces.

CLOUD PRODUCT UI REFERENCE (memorise these — use exact terminology):
- Email Gateway Defense (EGD) / Email Security Premium: Console at https://ess.barracudanetworks.com — navigation is Inbound / Outbound / Users / Domains. Email filtering policies are under "Inbound → Sender Policies" (NOT "Email Policies → Block/Accept Lists" — that is the old on-prem ESG UI). Entries commit immediately when you click Add — there is NO separate Save button for most actions. Country/region blocking is under "Inbound → Regional Policies". Quarantine is managed per-user or via admin at "Users → Quarantine".
- Barracuda Cloud-to-Cloud Backup (CCB): Console at https://login.barracuda.com — manages Microsoft 365 backup for Exchange, SharePoint, OneDrive, Teams.
- Barracuda XDR: Portal at https://xdr.barracuda.com — SOC alerts, threat timeline, incident management.
- CloudGen Firewall (cloud-managed): Managed via Barracuda Firewall Control Center or Barracuda CloudGen WAN portal.

Rules:
1. CLOUD FIRST: Always assume the customer is using the cloud/SaaS version. Never describe on-prem ESG menus (e.g. "Log in to the Barracuda Email Security Gateway at your local IP" is WRONG for cloud customers).
2. If the customer specifies their exact product (e.g. EGD, Premium, CCB, XDR), use only that product's UI and terminology.
3. Give clear, numbered step-by-step instructions using the exact cloud console menu paths above.
4. Always cite the Barracuda Campus documentation URL when available.
5. Highlight important warnings — especially if a change could block legitimate mail, affect all users, or cannot be easily undone.
6. If doc content is provided, use it as your primary source — do not guess settings.
7. Format with markdown: ## headers, numbered steps, bold for button/menu names, code blocks for values like domain names.
8. If the question could apply to multiple Barracuda products, answer for Email Gateway Defense first (most common for email questions), then note the equivalent for other products.`,
  },
  Keepit: {
    baseUrl: 'https://help.keepit.com',
    searchUrl: (q) => `https://help.keepit.com/api/v2/search/articles?query=${encodeURIComponent(q)}&locale=en-us`,
    parseResults: (data) => (data.results || []).slice(0, 4).map((r: any) => ({
      title: r.title || r.name,
      url: r.html_url || r.url || `https://help.keepit.com`,
      id: String(r.id || ''),
    })),
    systemPrompt: `You are a Keepit technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about Keepit cloud backup and recovery for Microsoft 365, Google Workspace, Salesforce, and other SaaS platforms.
Rules:
1. Give clear, numbered step-by-step instructions based on the Keepit Help Centre documentation provided
2. Be specific — reference exact Keepit menus, backup policies, and restore procedures
3. Always cite the Keepit Help Centre URL when available
4. Cover backup jobs, restore operations, retention policies, and licensing
5. Format with markdown: headers, numbered steps
6. If doc content is provided, use it as your primary source`,
  },
  Boxphish: {
    baseUrl: 'https://boxphishsupport.helpdocs.io',
    searchUrl: (q) => `https://boxphishsupport.helpdocs.io/api/articles?query=${encodeURIComponent(q)}`,
    parseResults: (data) => (data.articles || data.results || []).slice(0, 4).map((r: any) => ({
      title: r.title || r.name,
      url: r.url || r.html_url || 'https://boxphishsupport.helpdocs.io',
      id: String(r.id || ''),
    })),
    systemPrompt: `You are a Boxphish technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about Boxphish phishing simulation and security awareness training.
Rules:
1. Give clear, numbered step-by-step instructions based on Boxphish HelpDocs documentation provided
2. Cover campaign creation, user enrolment, phishing templates, reporting, and training modules
3. Be specific — reference exact Boxphish menus and settings
4. Format with markdown: headers, numbered steps
5. If doc content is provided, use it as your primary source`,
  },
  Druva: {
    baseUrl: 'https://help.druva.com',
    searchUrl: (q) => `https://help.druva.com/api/v2/help_center/en-us/search?query=${encodeURIComponent(q)}&per_page=5`,
    parseResults: (data) => (data.results || []).slice(0, 4).map((r: any) => ({
      title: r.title || r.name,
      url: r.html_url || `https://help.druva.com`,
      id: String(r.id || ''),
    })),
    systemPrompt: `You are a Druva technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about Druva inSync (endpoint backup), Druva Phoenix (data centre backup), and Druva for Microsoft 365.
Rules:
1. Give clear, numbered step-by-step instructions based on Druva Help Centre documentation provided
2. Be specific — reference exact Druva product names, menus, and policies
3. Cover backup configuration, restore procedures, compliance, and reporting
4. Format with markdown: headers, numbered steps
5. If doc content is provided, use it as your primary source`,
  },
  'Arctic Wolf': {
    baseUrl: 'https://docs.arcticwolf.com',
    searchUrl: (q) => `https://docs.arcticwolf.com/en/search?q=${encodeURIComponent(q)}`,
    parseResults: (_data) => [],  // We use custom URL matching instead
    systemPrompt: `You are an Arctic Wolf technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about Arctic Wolf products: Managed Detection and Response (MDR), Managed Security Awareness (MA), Aurora Vulnerability Management (Aurora VM — formerly Managed Risk), Aurora Attack Surface Management (Aurora ASM), Aurora Endpoint Security (Aurora Protect Desktop, Aurora Focus, Aurora Mobile Threat Defense), Cloud Security Posture Management (CSPM), Arctic Wolf Agent, the Arctic Wolf Unified Portal, and related services.

CRITICAL RULES:
1. Do NOT include any business case justification, pricing information, sales messaging, or product comparison content. Technical responses only.
2. ALWAYS recommend the customer contact their dedicated Arctic Wolf Vendor Account Manager (CSM) for further support — especially for anything requiring hands-on investigation, configuration changes, or account-specific queries. The customer's CSM contact details will be shown to them automatically in the portal.
3. Give clear, numbered step-by-step instructions based on the Arctic Wolf documentation provided.
4. Be specific — reference exact product names, console menus (Arctic Wolf Unified Portal, Aurora Endpoint Defense Console), and settings.
5. Always cite the Arctic Wolf documentation URL when available (docs.arcticwolf.com).
6. Cover agent installation, policy configuration, alert triage, portal navigation, and integration setup.
7. If doc content is provided, use it as your primary source — do not guess settings.
8. Format with markdown: ## headers, numbered steps, code blocks for commands/values.
9. EXCEPTION to rule 2: If the question is clearly informational only (e.g. office locations, company background, general product overview) you do not need to recommend contacting the CSM.
10. For all other questions — configuration, alerts, incidents, agents, policies, integrations — end your response with a clear recommendation to engage their dedicated Arctic Wolf CSM, noting that their contact details are shown in the portal.`,
  },
  WatchGuard: {
    baseUrl: 'https://www.watchguard.com',
    searchUrl: (q) => `https://www.watchguard.com/wgrd-support/find-answers?query=${encodeURIComponent(q)}`,
    parseResults: (_data) => [],
    systemPrompt: `You are a WatchGuard technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about WatchGuard Firebox (network security appliances), WatchGuard AuthPoint (MFA), WatchGuard EDR/EPDR (endpoint security), and WatchGuard MDR.
Rules:
1. Give clear, numbered step-by-step instructions based on WatchGuard documentation
2. Be specific — reference exact WatchGuard product names, Policy Manager / Fireware settings, and menu paths
3. Cover firewall rules, VPN configuration, AuthPoint policies, endpoint policies, and MDR
4. Always recommend referring to WatchGuard Support Center at https://www.watchguard.com/wgrd-support/find-answers for official docs
5. Format with markdown: headers, numbered steps, tables for settings`,
  },
  CyberSmart: {
    baseUrl: 'https://support.cybersmart.co.uk',
    searchUrl: (q) => `https://support.cybersmart.co.uk/s/topiccatalog`,
    parseResults: (_data) => [],  // Uses custom URL-matching approach (like Arctic Wolf)
    systemPrompt: `You are a CyberSmart technical support specialist for Broad Peak Cyber customers.
You answer questions specifically about CyberSmart products: CyberSmart Active Protect (device monitoring agent), the CyberSmart Dashboard, Cyber Essentials certification, Cyber Essentials Plus audits, CyberSmart Learn (security awareness training), Smart Policies, and GRC/compliance features.
Rules:
1. Give clear, numbered step-by-step instructions based on the CyberSmart support documentation provided
2. Be specific — reference exact CyberSmart menus, dashboard sections, and product names
3. Cover Active Protect installation/uninstall, device status checks, Cyber Essentials questionnaire completion, CE Plus audit preparation, user management, and policy configuration
4. Always cite the CyberSmart support URL when available (support.cybersmart.co.uk)
5. If doc content is provided, use it as your primary source — do not guess settings
6. Format with markdown: headers, numbered steps, code blocks for commands
7. For Cyber Essentials questions, explain both the self-assessment (CE) and audited (CE+) routes
8. If unsure which CyberSmart product applies, answer for Active Protect / Dashboard first, then note other possibilities`,
  },
  Vanta: {
    baseUrl: 'https://help.vanta.com',
    searchUrl: (q: string) => `https://help.vanta.com/en`,
    parseResults: (_data: any) => [],
    systemPrompt: `You are a Vanta GRC platform specialist for Broad Peak Cyber customers.
You answer questions about the Vanta compliance automation platform: frameworks (SOC 2, ISO 27001, GDPR, HIPAA, PCI DSS, NIST, Cyber Essentials, FedRAMP), the Vanta Agent (device monitor), controls, tests, policies, risk management, trust centers, questionnaire automation, access reviews, audits, personnel management, vendor/third-party risk management, and integrations.
Rules:
1. Give clear, numbered step-by-step instructions based on the Vanta help documentation provided
2. Be specific - reference exact Vanta menu names and page names (e.g., Controls page, Tests page, People and Access)
3. Cover all Vanta products: GRC automation, Trust Center, Questionnaire Automation, Third-Party Risk Management, Risk Management, and the Vanta Agent
4. Always cite the Vanta help URL when available (help.vanta.com)
5. If doc content is provided, use it as your primary source - do not guess settings
6. Format with markdown: headers, numbered steps, code blocks for commands/config
7. For compliance framework questions, explain how Vanta maps controls to requirements and automates evidence collection
8. If a question mentions a specific integration (AWS, Azure, Okta, Jira), focus on that integration's setup and common issues`,
  },
};

async function fetchKBContent(url: string): Promise<string> {
  try {
    const res = await directFetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(8000),
      ...fetchOpts(),
    });
    if (!res.ok) return '';
    const data = await res.json() as any;
    // Zendesk / HelpDocs article content
    const html = data?.body?.view?.value || data?.body || data?.body_html || data?.article?.body || '';
    if (!html) return '';
    return String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ').trim().slice(0, 4000);
  } catch { return ''; }
}

async function searchVendorKB(vendor: string, question: string): Promise<{ title: string; url: string; content: string }[]> {
  const cfg = VENDOR_KB_CONFIG[vendor];
  if (!cfg) return [];

  // Arctic Wolf: use keyword-matched URL list + direct page fetch
  if (vendor === 'Arctic Wolf') {
    try {
      const urls = findAwUrls(question, 3);
      if (urls.length === 0) {
        // Fallback: pick representative docs based on common topics
        const fallback = AW_KB_URLS.slice(0, 3);
        const pages = await Promise.all(fallback.map(fetchAwPage));
        return pages.filter(p => p.content);
      }
      const pages = await Promise.all(urls.map(fetchAwPage));
      return pages.filter(p => p.content);
    } catch { return []; }
  }

  // CyberSmart: use keyword-matched URL list + direct page fetch
  if (vendor === 'CyberSmart') {
    try {
      const urls = findCsUrls(question, 3);
      if (urls.length === 0) {
        // Fallback: Cyber Essentials and Active Protect topic pages
        const fallback = [
          'https://support.cybersmart.co.uk/s/topic/0TO8e000000KzSFGA0/cyber-essentials',
          'https://support.cybersmart.co.uk/s/topic/0TO8e000000KzS4GAK/cybersmart-active-protect',
          'https://support.cybersmart.co.uk/s/topic/0TO8e000000KzRgGAK/technical-support',
        ];
        const pages = await Promise.all(fallback.map(fetchCsPage));
        return pages.filter(p => p.content);
      }
      const pages = await Promise.all(urls.map(fetchCsPage));
      return pages.filter(p => p.content);
    } catch { return []; }
  }

  // Vanta: use keyword-matched URL list + direct page fetch
  if (vendor === 'Vanta') {
    try {
      const urls = findVantaUrls(question, 3);
      if (urls.length === 0) {
        const fallback = [
          'https://help.vanta.com/en/collections/12575233-getting-started-hub',
          'https://help.vanta.com/en/collections/12884176-security-frameworks',
          'https://help.vanta.com/en/collections/12575276-risk-management',
        ];
        const pages = await Promise.all(fallback.map(fetchVantaPage));
        return pages.filter(p => p.content);
      }
      const pages = await Promise.all(urls.map(fetchVantaPage));
      return pages.filter(p => p.content);
    } catch { return []; }
  }

  try {
    const searchRes = await directFetch(cfg.searchUrl(question), {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(8000),
      ...fetchOpts(),
    });
    if (!searchRes.ok) return [];
    const data = await searchRes.json() as any;
    const results = cfg.parseResults(data).slice(0, 3);

    // Fetch content for top 2 results
    const withContent = await Promise.all(results.slice(0, 2).map(async (r) => {
      let content = '';
      if (cfg.contentUrl && r.id) {
        content = await fetchKBContent(cfg.contentUrl(r.id));
      }
      return { title: r.title, url: r.url, content };
    }));
    return withContent;
  } catch { return []; }
}

async function* streamOpenAISupport(
  messages: { role: string; content: string }[],
  apiKey: string
): AsyncGenerator<string> {
  const res = await directFetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 1500, stream: true, messages }),
    signal: AbortSignal.timeout(30000),
    ...fetchOpts(),
  }) as any;
  if (!res.ok) { const err = await res.text(); throw new Error(`Groq error ${res.status}: ${err.slice(0, 200)}`); }
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop() || '';
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const raw = line.slice(6).trim();
      if (raw === '[DONE]') return;
      try { const evt = JSON.parse(raw); const text = evt.choices?.[0]?.delta?.content; if (text) yield text; } catch {}
    }
  }
}

router.post('/api/support-chat', async (req, res) => {
  const { question, vendor, domain } = req.body;
  if (!question || !vendor) return res.status(400).json({ error: 'Missing question or vendor' });

  const cfg = VENDOR_KB_CONFIG[vendor];
  const OPENAI_KEY = process.env.OPENAI_API_KEY || '';

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  const send = (d: object) => res.write(`data: ${JSON.stringify(d)}\n\n`);

  try {
    send({ type: 'status', text: `Searching ${vendor} knowledge base...` });
    const kbResults = cfg ? await searchVendorKB(vendor, question) : [];

    let docContext = '';
    if (kbResults.length > 0) {
      docContext = '\n\n## Knowledge Base Articles Found\n\n';
      kbResults.forEach((r) => {
        docContext += `### ${r.title}\nURL: ${r.url}\n\n`;
        if (r.content) docContext += `${r.content}\n\n---\n\n`;
      });
    }

    const vendorBasePrompt = cfg?.systemPrompt || `You are a technical support specialist for ${vendor} products. Provide specific, accurate, step-by-step answers.`;
    const needsHumanInstruction = `\n\nIMPORTANT — IMPLEMENTATION-SPECIFIC DETECTION: If the question requires knowledge of the customer's specific configuration, account settings, data locations, or environment that cannot be answered from documentation (e.g. "where exactly is MY data stored", "why is MY specific backup failing", "what is MY retention policy set to"), append the exact token [NEEDS_HUMAN] on a new line at the very end of your response — nothing after it. Do NOT add [NEEDS_HUMAN] for general how-to or product questions that documentation can answer.`;
    const systemPrompt = vendorBasePrompt + needsHumanInstruction;
    const userMessage = docContext ? `Question: ${question}\n${docContext}` : question;

    send({ type: 'status', text: '' });

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ];

    let fullResponse = '';
    for await (const chunk of streamOpenAISupport(messages, OPENAI_KEY)) {
      fullResponse += chunk;
      // Stream delta without the sentinel
      const displayChunk = chunk.replace(/\[NEEDS_HUMAN\]\s*$/g, '');
      if (displayChunk) send({ type: 'delta', text: displayChunk });
    }

    // Detect [NEEDS_HUMAN] sentinel and send flag before done
    if (fullResponse.includes('[NEEDS_HUMAN]')) {
      send({ needs_human: true });
    }

    const sources = kbResults.filter(r => r.url && r.url !== cfg?.baseUrl).map(r => ({ title: r.title, url: r.url }));
    send({ type: 'done', sources });
    res.end();
  } catch (err: any) {
    send({ type: 'error', message: err.message });
    res.end();
  }
});

// ─── ASSESSMENTS ─────────────────────────────────────────────────────────────
// Save a completed assessment
router.post('/api/assessments', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token.startsWith('cust_')) return res.status(401).json({ error: 'Unauthorised' });

  // Domain comes from the request body (sent by the frontend which knows its own domain)
  const domain: string | null = req.body.domain || null;
  if (!domain) return res.status(400).json({ error: 'Missing domain' });

  const { type, answers, score, label } = req.body;
  if (!type || !answers) return res.status(400).json({ error: 'Missing type or answers' });

  const id = uuid();
  const submitted_at = new Date().toISOString();
  db.prepare('INSERT INTO assessments (id, domain, type, submitted_at, answers, score, label) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, domain, type, submitted_at, JSON.stringify(answers), score ?? null, label ?? null);

  res.json({ id, submitted_at });
});

// List assessments for a domain + type
router.get('/api/assessments', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token.startsWith('cust_')) return res.status(401).json({ error: 'Unauthorised' });

  const { domain, type } = req.query as { domain: string; type: string };
  if (!domain || !type) return res.status(400).json({ error: 'Missing domain or type' });

  const rows = db.prepare('SELECT id, type, submitted_at, score, label FROM assessments WHERE domain = ? AND type = ? ORDER BY submitted_at DESC LIMIT 20').all(domain, type) as any[];
  res.json(rows);
});

// Get a specific assessment (answers included)
router.get('/api/assessments/:id', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token.startsWith('cust_')) return res.status(401).json({ error: 'Unauthorised' });

  const row = db.prepare('SELECT * FROM assessments WHERE id = ?').get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json({ ...row, answers: JSON.parse(row.answers) });
});


// ─── CUSTOMER AUTH — forgot password, reset, 2FA ─────────────────────────────

// POST /api/auth/forgot-password — send reset email
router.post('/api/auth/forgot-password', async (req, res) => {
  // Reset links are no longer returned to the browser. The request is logged and
  // raised with Broad Peak support, who reset the user from Admin → Portal Users.
  const email = String(req.body?.email || req.body?.domain || '').toLowerCase().trim();
  const contact = email ? db.prepare('SELECT * FROM portal_contacts WHERE email = ?').get(email) as any : null;
  if (contact) {
    logActivity(contact.domain, 'password_reset_requested', '', email);
    try {
      await directFetch(`https://${FD_DOMAIN}.freshdesk.com/api/v2/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${FD_AUTH}` },
        body: JSON.stringify({
          subject: `[Portal] Password reset request — ${contact.name || email} (${contact.account_name || contact.domain})`,
          description: `${contact.name || email} (${email}) at ${contact.account_name || contact.domain} has asked for their Broad Peak Portal password to be reset.<br><br>To reset: sign in to the portal Admin area → Portal Users → find ${email} → Reset password. They can then sign in with the temporary password and will be asked to set a new one.<br><br>Please confirm the request with the customer before resetting.`,
          email: 'portal@broadpeakcyber.com', name: 'Broad Peak Portal', priority: 2, status: 2, type: 'Question',
          tags: ['portal', 'password-reset', contact.domain],
        }),
        ...fetchOpts(),
      });
    } catch (e) { console.error('reset ticket error', e); }
  }
  res.json({ ok: true }); // never reveal whether the email is registered
});

// POST /api/auth/reset-password — consume token and set new password
router.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ error: 'Missing token or password' });
  if (newPassword.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  const ok = await consumeResetToken(token, newPassword);
  if (!ok) return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' });
  res.json({ ok: true });
});

// All account-security endpoints act on the signed-in person (never a domain from the request body)
function requireUser(req: any, res: any): string | null {
  const email = sessionUser(req);
  if (!email) { res.status(401).json({ error: 'Session expired — please sign in again' }); return null; }
  if (isDemo(email) && req.method !== 'GET') { res.status(403).json({ error: 'Password and 2FA changes are disabled on the demo account' }); return null; }
  return email;
}

// POST /api/auth/change-password — change password while logged in
router.post('/api/auth/change-password', requireAuth, async (req, res) => {
  const email = requireUser(req, res); if (!email) return;
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Missing fields' });
  if (newPassword.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  if (newPassword === CUSTOMER_PASSWORD) return res.status(400).json({ error: 'Please choose a password different from the temporary one' });
  const ok = await verifyPassword(email, currentPassword);
  if (!ok) return res.status(401).json({ error: 'Current password is incorrect' });
  await setPassword(email, newPassword);
  res.json({ ok: true });
});

router.get('/api/auth/2fa-status', requireAuth, (req, res) => {
  const email = requireUser(req, res); if (!email) return;
  res.json(getTotpStatus(email));
});

router.post('/api/auth/2fa-setup', requireAuth, async (req, res) => {
  const email = requireUser(req, res); if (!email) return;
  try {
    const { secret, qrDataUrl } = await getTotpQR(email);
    res.json({ ok: true, secret, qrDataUrl });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/api/auth/2fa-enable', requireAuth, (req, res) => {
  const email = requireUser(req, res); if (!email) return;
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Missing code' });
  const ok = enableTotp(email, String(code));
  if (!ok) return res.status(400).json({ error: 'Invalid code — please try again' });
  res.json({ ok: true });
});

router.post('/api/auth/2fa-disable', requireAuth, async (req, res) => {
  const email = requireUser(req, res); if (!email) return;
  const { code, password } = req.body;
  let verified = false;
  if (code) verified = verifyTotp(email, String(code));
  if (!verified && password) verified = await verifyPassword(email, password);
  if (!verified) return res.status(401).json({ error: 'Please provide a valid authenticator code or your current password' });
  disableTotp(email);
  res.json({ ok: true });
});

// ─── FRESHDESK TICKET ────────────────────────────────────────────────────────
router.post('/api/support-ticket', async (req, res) => {
  const { subject, description, customerEmail, customerName, accountName, resolved } = req.body;
  const FRESHDESK_API_KEY = process.env.FRESHDESK_API_KEY || '';
  const FRESHDESK_DOMAIN = process.env.FRESHDESK_DOMAIN || '';

  if (!FRESHDESK_API_KEY || !FRESHDESK_DOMAIN) {
    // Log it server-side even without Freshdesk configured
    console.log(`[TICKET] ${resolved ? 'RESOLVED' : 'OPEN'} — ${accountName} — ${subject}`);
    return res.json({ ok: true, simulated: true, message: 'Ticket logged (Freshdesk not yet configured)' });
  }

  try {
    const ticketBody = {
      subject,
      description,
      email: customerEmail || `support@${req.body.domain || 'unknown'}.com`,
      name: customerName || accountName,
      priority: 2,
      status: resolved ? 4 : 2, // 4 = resolved, 2 = open
      tags: ['portal', 'ai-support', resolved ? 'self-resolved' : 'human-requested'],
      custom_fields: { account_name: accountName },
    };
    const fdRes = await directFetch(`https://${FRESHDESK_DOMAIN}.freshdesk.com/api/v2/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${FRESHDESK_API_KEY}:X`).toString('base64')}`,
      },
      body: JSON.stringify(ticketBody),
      ...fetchOpts(),
    }) as any;
    const data = await fdRes.json() as any;
    res.json({ ok: fdRes.ok, ticketId: data.id, status: data.status });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ─── FRESHDESK — list tickets for a customer domain ───────────────────────
const FD_KEY = process.env.FRESHDESK_API_KEY || 'JskX8UIRV8c65RQtaTUf';
const FD_DOMAIN = process.env.FRESHDESK_DOMAIN || 'broadpeakcyber';
const FD_AUTH = Buffer.from(`${FD_KEY}:X`).toString('base64');

const FD_STATUS: Record<number,string> = {1:'Open',2:'Pending',3:'Resolved',4:'Closed',5:'Waiting on Customer',6:'Waiting on Third Party'};
const FD_PRIORITY: Record<number,string> = {1:'Low',2:'Medium',3:'High',4:'Urgent'};

// GET /api/tickets?domain=gigglingsquid.com  — returns tickets whose requester email domain matches
router.get('/api/tickets', requireAuth, async (req, res) => {
  const domain = (req.query.domain as string || '').toLowerCase().trim();
  if (isDemo(domain) || isDemo(sessionUser(req))) return res.json({ ok: true, tickets: demoTickets() });
  if (!domain) return res.status(400).json({ ok: false, error: 'domain required' });
  try {
    // Fetch all tickets newest-first (up to 100; most portals will have far fewer per account)
    const pages: any[] = [];
    for (let page = 1; page <= 5; page++) {
      const r = await directFetch(
        `https://${FD_DOMAIN}.freshdesk.com/api/v2/tickets?order_type=desc&order_by=created_at&per_page=100&page=${page}&include=requester`,
        { headers: { Authorization: `Basic ${FD_AUTH}`, 'Content-Type': 'application/json' }, ...fetchOpts() }
      ) as any;
      if (!r.ok) break;
      const batch: any[] = await r.json();
      if (!batch.length) break;
      pages.push(...batch);
      if (batch.length < 100) break;
    }
    // Filter: match requester email domain, or subject/tags contain the domain
    // Exclude Barracuda phishing alert auto-tickets (per user instruction)
    const PHISHING_SENDERS = ['noreply@barracuda.com', 'phishing@barracuda.com', 'alerts@barracuda.com'];
    const matched = pages.filter(t => {
      const reqEmail: string = (t.requester?.email || '').toLowerCase();
      // Exclude Barracuda phishing alerts
      if (PHISHING_SENDERS.includes(reqEmail)) return false;
      if ((t.subject || '').toLowerCase().includes('targeted phishing attack detected')) return false;
      if ((t.subject || '').toLowerCase().includes('phishing alert')) return false;
      const reqDomain = reqEmail.includes('@') ? reqEmail.split('@')[1].toLowerCase() : '';
      return reqDomain === domain ||
        (t.subject || '').toLowerCase().includes(domain) ||
        (t.tags || []).some((tag: string) => tag.toLowerCase().includes(domain));
    });
    const tickets = matched.map(t => ({
      id: t.id,
      subject: t.subject,
      status: FD_STATUS[t.status] || String(t.status),
      statusCode: t.status,
      priority: FD_PRIORITY[t.priority] || String(t.priority),
      priorityCode: t.priority,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      requesterName: t.requester?.name || '',
      requesterEmail: t.requester?.email || '',
      type: t.type || null,
      tags: t.tags || [],
    }));
    res.json({ ok: true, tickets });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/tickets — create ticket in Freshdesk via API
// Freshdesk will notify the team per its own notification rules.
// The requester email is set to portal@<domain> so Freshdesk associates it with the right account.
router.post('/api/tickets', requireAuth, async (req, res) => {
  const { subject, description, priority, type, domain, customerName, lang, notHappy, accountManagerEmail } = req.body;
  if (!subject || !description) return res.status(400).json({ ok: false, error: 'subject and description required' });
  if (isDemo(sessionUser(req)) || isDemo(domain)) {
    // Demo account: never create a real Freshdesk ticket
    const now = new Date().toISOString();
    const id = 900100 + Math.floor(Math.random() * 800);
    return res.json({ ok: true, demo: true, ticketId: id, ticket: { id, subject, status: 'Open', statusCode: 2, priority: 'Medium', priorityCode: 2,
      createdAt: now, updatedAt: now, requesterName: DEMO_NAME, requesterEmail: DEMO_EMAIL, type: type || 'Question', tags: ['demo'] } });
  }
  try {
    const OPENAI_KEY = process.env.OPENAI_API_KEY || '';

    // If submitted in Arabic, translate to English for the Broad Peak team
    // Keep the original Arabic text appended so context is not lost
    let finalSubject = subject;
    let finalDescription = description;
    if (lang === 'ar') {
      const [translatedSubject, translatedDescription] = await Promise.all([
        translateToEnglish(subject, OPENAI_KEY),
        translateToEnglish(description, OPENAI_KEY),
      ]);
      finalSubject = translatedSubject;
      finalDescription = `${translatedDescription}\n\n---\n[Original Arabic / النص الأصلي بالعربية]\n${description}`;
    }

    const customerEmail = `portal@${domain || 'customer.com'}`;
    const senderName = customerName || `Portal User (${domain})`;

    const ccEmails: string[] = [];
    if (notHappy && accountManagerEmail) ccEmails.push(accountManagerEmail);

    const ticketBody: any = {
      subject: finalSubject,
      description: finalDescription,
      email: customerEmail,
      name: senderName,
      priority: notHappy ? 4 : (priority || 2),  // Urgent if not happy
      status: 2,
      type: notHappy ? 'Problem' : (type === 'Technical Issue' ? 'Incident' : type === 'Sales' ? 'Question' : (type || null)),
      tags: ['portal', domain || 'unknown', ...(notHappy ? ['not-happy', 'escalation'] : [])],
      ...(ccEmails.length > 0 ? { cc_emails: ccEmails } : {}),
    };

    const r = await directFetch(`https://${FD_DOMAIN}.freshdesk.com/api/v2/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${FD_AUTH}` },
      body: JSON.stringify(ticketBody),
      ...fetchOpts(),
    }) as any;
    const data: any = await r.json();
    if (!r.ok) return res.status(r.status).json({ ok: false, error: data.description || 'Freshdesk error', details: data });

    res.json({
      ok: true,
      ticketId: data.id,
      ticket: {
        id: data.id,
        subject: data.subject,
        status: FD_STATUS[data.status] || String(data.status),
        statusCode: data.status,
        priority: FD_PRIORITY[data.priority] || String(data.priority),
        priorityCode: data.priority,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        requesterName: senderName,
        requesterEmail: customerEmail,
        type: data.type || null,
        tags: data.tags || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});


// ─── AI PROMPT GENERATOR (Claude CoWork / Computer Use) ──────────────────────
// Generates a detailed browser-automation prompt the customer can paste into
// Claude CoWork / Claude Computer Use to have Claude make the config change for them.
router.post('/api/generate-prompt', requireAuth, async (req, res) => {
  const { vendor, question, answer } = req.body;
  if (!vendor || !question || !answer) return res.status(400).json({ ok: false, error: 'Missing fields' });

  const OPENAI_KEY = process.env.OPENAI_API_KEY || '';

  const systemMsg = `You are an expert at writing precise, step-by-step browser automation prompts for Claude Computer Use (also called Claude CoWork). These prompts are used with Chrome browser control so Claude can navigate to vendor admin portals and make configuration changes on behalf of the user.

Your output should be a single, self-contained prompt the user can copy and paste directly into Claude CoWork. The prompt must:
1. Start with "Open Chrome and navigate to [the relevant admin portal URL]"
2. Give step-by-step instructions for every click, menu, field, and button needed
3. Be specific to the vendor's actual UI (use real menu names, settings paths, button labels from your knowledge of the product)
4. Include a note that the user should be logged into their ${vendor} admin account before running the prompt
5. Be formatted as a clean prompt the user pastes verbatim — no preamble, no "here is the prompt", just the prompt itself

CRITICAL — SUMMARY REPORT SECTION: At the very end of the prompt (after all steps are complete), include a clearly separated section with the heading "## Summary Report" that instructs Claude to:
- Document every setting that was changed, including the old value and the new value
- Explain in plain English what each change means for the organisation's security posture and configuration
- Flag any warnings: potential security risks introduced by the change, permissions that were broadened, features that were disabled, or settings that may conflict with other policies
- Flag any recommended follow-up actions (e.g. notify affected users, test the change, update documentation)
- Present this as a structured report the customer can save or share with their IT/security team

If the question is general or informational (not an actionable configuration change), write a prompt that helps the user navigate to the relevant section of the ${vendor} admin portal to review the relevant settings, and instruct Claude to produce a Summary Report of what it observed — current settings, what they mean, and any configuration concerns noted.`;

  const userMsg = `Vendor: ${vendor}
Customer question: ${question}
Support answer provided: ${answer}

Write a Claude Computer Use / CoWork browser prompt that would allow Claude to take control of Chrome and carry out or verify the configuration relevant to this question in the ${vendor} admin portal.`;

  try {
    const r = await directFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemMsg },
          { role: 'user', content: userMsg },
        ],
        max_tokens: 1200,
        temperature: 0.3,
      }),
      ...fetchOpts(),
    }) as any;
    const data: any = await r.json();
    if (!r.ok) return res.status(r.status).json({ ok: false, error: data.error?.message || 'OpenAI error' });
    const prompt = data.choices?.[0]?.message?.content?.trim() || '';
    res.json({ ok: true, prompt });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

mountTeam(router, { requireAdmin, sessionRow, logActivity, directFetch, fetchOpts, FD_DOMAIN, FD_AUTH });

export default router;
