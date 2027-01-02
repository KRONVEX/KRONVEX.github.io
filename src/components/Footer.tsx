import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { ORG_META } from '../data/catalog';
import liveGithub from '../data/live-github.json';
import { ScrollReveal } from './KineticScrollText';
import { useI18n } from '../i18n/I18nContext';

interface FooterLinkItem {
  label: string;
  to?: string;
  href?: string;
}

interface FooterGroup {
  heading: string;
  items: FooterLinkItem[];
}

export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const footerColumns: FooterGroup[][] = [
    // Column 1: Products & Capabilities
    [
      {
        heading: t.footer.groups.products,
        items: [
          { label: 'KRONVEX Markets', to: '/markets' },
          { label: t.footer.links.pulseDesktop, to: '/apps' },
          { label: t.footer.links.sentinelMobile, to: '/apps' },
          { label: t.footer.links.aiRunner, to: '/apps' },
          { label: t.footer.links.browserAiStudio, to: '/models?tab=chat' },
          { label: t.footer.links.skillsBundler, to: '/skills' },
          { label: t.footer.links.top21Radar, to: '/top-21' },
          { label: t.footer.links.researchPapers, to: '/research' },
        ],
      },
      {
        heading: t.footer.groups.capabilities,
        items: [
          { label: t.footer.links.crossPlatform, to: '/apps' },
          { label: t.footer.links.marketIntel, to: '/markets' },
          { label: t.footer.links.localWebGpu, to: '/models' },
          { label: t.footer.links.agentSkills, to: '/skills' },
          { label: t.footer.links.interactiveArcade, to: '/arcade' },
        ],
      },
    ],
    // Column 2: Enterprise & Industries
    [
      {
        heading: t.footer.groups.enterprise,
        items: [
          { label: t.footer.links.servicesEngagement, to: '/services' },
          { label: t.footer.links.workCaseStudies, to: '/work' },
          { label: t.footer.links.enterpriseOverview, to: '/enterprise' },
          { label: t.footer.links.customApps, to: '/enterprise#custom-apps' },
          { label: t.footer.links.privateAiRag, to: '/enterprise#private-ai' },
          { label: t.footer.links.marketDataPipelines, to: '/enterprise#quant-intel' },
          { label: t.footer.links.perfSecurityAudits, to: '/enterprise#audit' },
          { label: t.footer.links.scopeProject, to: '/enterprise#scope-builder' },
        ],
      },
      {
        heading: t.footer.groups.industries,
        items: [
          { label: t.footer.links.fintechQuant, to: '/enterprise#industries' },
          { label: t.footer.links.startupsSaas, to: '/enterprise#industries' },
          { label: t.footer.links.ecommerceOps, to: '/enterprise#industries' },
          { label: t.footer.links.researchEdu, to: '/enterprise#industries' },
          { label: t.footer.links.smbBusiness, to: '/enterprise#industries' },
        ],
      },
    ],
    // Column 3: Developers & Interactive Lab
    [
      {
        heading: t.footer.groups.developers,
        items: [
          { label: t.footer.links.publicApi, to: '/api-docs' },
          { label: t.footer.links.officialCli, to: '/cli' },
          { label: t.footer.links.mcpServer, to: '/mcp' },
          { label: t.footer.links.engineeringPlaybook, to: '/playbook' },
          { label: t.footer.links.githubOrg, href: ORG_META.githubUrl },
          { label: t.footer.links.platformReleases, href: 'https://github.com/KRONVEX/KRONVEX.github.io/releases' },
          { label: t.footer.links.platformDocs, href: 'https://github.com/KRONVEX/KRONVEX.github.io#readme' },
          { label: t.footer.links.controlPlane, href: ORG_META.orgProfileRepoUrl },
          { label: t.footer.links.constellation, to: '/constellation' },
          { label: 'RSS Feed (/rss.xml)', href: '/rss.xml' },
          { label: t.footer.links.agentDiscovery, href: '/llms.txt' },
        ],
      },
      {
        heading: t.footer.groups.interactiveLab,
        items: [
          { label: t.footer.links.techAiQuiz, to: '/arcade' },
          { label: t.footer.links.neuralChess, to: '/arcade?game=chess' },
          { label: t.footer.links.orbitalDefender, to: '/arcade?game=orbital' },
        ],
      },
    ],
    // Column 4: Organization & Governance / Trust
    [
      {
        heading: t.footer.groups.organization,
        items: [
          { label: t.footer.links.blog, to: '/blog' },
          { label: t.footer.links.visionManifesto, to: '/vision' },
          { label: t.footer.links.strategicRoadmap, to: '/vision#roadmap' },
          { label: t.footer.links.leadership, to: '/vision#leadership' },
          { label: t.footer.links.contactInquiries, to: '/contact' },
          { label: t.footer.links.researchWeb, href: ORG_META.founderSite },
        ],
      },
      {
        heading: t.footer.groups.governance,
        items: [
          { label: t.footer.links.securityPolicy, href: `${ORG_META.orgProfileRepoUrl}/blob/main/SECURITY.md` },
          { label: t.footer.links.responsibleDisclosure, href: `${ORG_META.orgProfileRepoUrl}/blob/main/SECURITY.md` },
          { label: t.footer.links.contributing, href: `${ORG_META.orgProfileRepoUrl}/blob/main/CONTRIBUTING.md` },
          { label: t.footer.links.codeOfConduct, href: `${ORG_META.orgProfileRepoUrl}/blob/main/CODE_OF_CONDUCT.md` },
          { label: t.footer.links.zeroTracking, to: '/enterprise#trust' },
        ],
      },
    ],
  ];

  return (
    <footer className="relative border-t border-slate-300/70 dark:border-emerald-500/20 bg-transparent mt-24">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pt-14 pb-10">
        {/* Top Brand + Enterprise Callout Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 mb-10 border-b border-slate-300/70 dark:border-white/15">
          <div className="flex items-center gap-3.5">
            <img
              src={`${import.meta.env.BASE_URL}kronvex-logo-96.webp`}
              alt="KRONVEX Logo"
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="w-10 h-10 rounded-xl ring-1 ring-sky-400/40 shrink-0"
            />
            <div>
              <div className="font-brand font-bold tracking-[0.2em] text-base text-black dark:text-white">
                KRONVEX
              </div>
              <div className="font-mono text-[11px] font-medium text-slate-900 dark:text-slate-100">
                {t.footer.tagline}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border border-emerald-600/30 dark:border-emerald-400/30">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {t.footer.syncedBadge} {liveGithub.syncedAt.slice(0, 10)}
            </span>
            <Link
              to="/enterprise#scope-builder"
              className="px-4 py-1.5 rounded-full text-xs font-mono font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition"
            >
              {t.footer.partnerCta}
            </Link>
          </div>
        </div>

        {/* 4-Column Executive Mega-Footer Directory */}
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-10">
          {footerColumns.map((column, colIdx) => (
            <div key={colIdx} className="space-y-8">
              {column.map((group) => (
                <div key={group.heading} className="space-y-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-black dark:text-white">
                    {group.heading}
                  </h3>
                  <ul className="space-y-2.5 text-[13.5px]">
                    {group.items.map((item) => (
                      <li key={item.label}>
                        {item.to ? (
                          <Link
                            to={item.to}
                            className="text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            target={item.href?.startsWith('http') ? '_blank' : undefined}
                            rel={item.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-center gap-1 text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition"
                          >
                            <span>{item.label}</span>
                            {item.href?.startsWith('http') && (
                              <ExternalLink className="w-3 h-3 opacity-75 shrink-0" />
                            )}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
          </div>
        </ScrollReveal>

        {/* Stay in Touch Strip — Heading + GitHub, Hugging Face, LinkedIn & Orange RSS Icons */}
        <div className="mt-12 pt-8 border-t border-slate-300/70 dark:border-white/15 flex flex-col items-center text-center gap-3.5">
          <p className="font-display font-semibold text-base sm:text-lg tracking-tight text-black dark:text-white">
            Let&apos;s stay in touch.
          </p>
          <div className="flex items-center justify-center gap-5">
            <a
              href={ORG_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KRONVEX on GitHub"
              title="GitHub — github.com/KRONVEX"
              className="inline-flex items-center justify-center p-2 rounded-full text-black dark:text-white hover:opacity-75 hover:scale-105 transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>

            <a
              href={ORG_META.huggingfaceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KRONVEX on Hugging Face"
              title="Hugging Face — huggingface.co/Kronvex"
              className="inline-flex items-center justify-center p-2 rounded-full hover:opacity-90 hover:scale-105 transition-all"
            >
              <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
                <circle cx="18" cy="17.5" r="13.5" fill="#FFD21E" stroke="#E69500" strokeWidth="1.2" />
                <ellipse cx="10.2" cy="18.2" rx="2.2" ry="1.3" fill="#FF7A7A" opacity="0.8" />
                <ellipse cx="25.8" cy="18.2" rx="2.2" ry="1.3" fill="#FF7A7A" opacity="0.8" />
                <path
                  d="M11.2 14.8c.7-1.7 2.9-1.7 3.6 0M21.2 14.8c.7-1.7 2.9-1.7 3.6 0"
                  fill="none"
                  stroke="#2D2218"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path d="M13 19.2h10c-.3 3.4-2.3 5.3-5 5.3s-4.7-1.9-5-5.3z" fill="#2D2218" />
                <path
                  d="M15.2 22.8c.8-.9 1.7-1.2 2.8-1.2s2 .3 2.8 1.2c-.8 1.1-1.7 1.7-2.8 1.7s-2-.6-2.8-1.7z"
                  fill="#FF323D"
                />
                <path
                  d="M4.2 23.2c-.8.4-1.1 1.4-.7 2.2l1.6 3.5c1 2.2 3.3 3.5 5.8 3.1 2.2-.4 3.8-2.3 3.8-4.6 0-.9-.7-1.6-1.5-1.6-.7 0-1.3.5-1.4 1.2v-2.8c0-.9-.7-1.6-1.5-1.6s-1.5.7-1.5 1.6v-.9c0-.9-.7-1.6-1.5-1.6s-1.5.7-1.5 1.6l-.3-1.1c-.3-.8-1.1-1.1-1.8-.8z"
                  fill="#FFD21E"
                  stroke="#E69500"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <g transform="translate(36 0) scale(-1 1)">
                  <path
                    d="M4.2 23.2c-.8.4-1.1 1.4-.7 2.2l1.6 3.5c1 2.2 3.3 3.5 5.8 3.1 2.2-.4 3.8-2.3 3.8-4.6 0-.9-.7-1.6-1.5-1.6-.7 0-1.3.5-1.4 1.2v-2.8c0-.9-.7-1.6-1.5-1.6s-1.5.7-1.5 1.6v-.9c0-.9-.7-1.6-1.5-1.6s-1.5.7-1.5 1.6l-.3-1.1c-.3-.8-1.1-1.1-1.8-.8z"
                    fill="#FFD21E"
                    stroke="#E69500"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
            </a>

            <a
              href={ORG_META.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KRONVEX on LinkedIn"
              title="LinkedIn — linkedin.com/company/kronvex-org"
              className="inline-flex items-center justify-center p-2 rounded-full hover:opacity-90 hover:scale-105 transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
                <path
                  fill="#0A66C2"
                  d="M22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                />
                <path
                  fill="#FFFFFF"
                  d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"
                />
              </svg>
            </a>

            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KRONVEX RSS Feed"
              title="RSS Feed — /rss.xml"
              className="inline-flex items-center justify-center p-2 rounded-full text-[#F97316] hover:text-[#FB923C] hover:scale-105 transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                <circle cx="6.18" cy="17.82" r="2.18" />
                <path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 pt-6 border-t border-slate-300/70 dark:border-white/15 flex items-center justify-center text-center text-xs text-slate-900 dark:text-white font-mono">
          <span>
            © {year} {t.footer.copyright} {ORG_META.founderName}.
          </span>
        </div>
      </div>
    </footer>
  );
}
