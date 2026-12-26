// @ts-check
/** @type {import('@docusaurus/types').Config} */
export default {
  title: '이면철도',
  favicon: 'img/logo.svg',
  tagline: '철도 기반 리미널 스페이스 · 변칙현상 · 생존 및 탐사',
  url: 'https://interdimensional-railway.pages.dev',
  baseUrl: '/',
  organizationName: 'jwyoon1220',
  projectName: 'interdimensional-railway',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  // .md는 일반 Markdown, .mdx만 MDX로 처리한다.
  markdown: { format: 'detect', remarkRehypeOptions: { footnoteLabel: '각주', footnoteBackLabel: '본문으로 돌아가기' }, hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'ko', locales: ['ko'] },
  plugins: ['./plugins/net.js'],
  clientModules: ['./src/clientModules/footnotes.js'],
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          breadcrumbs: false,
          editUrl: 'https://github.com/jwyoon1220/interdimensional-railway/edit/main/',
        },
        blog: false,
        theme: {
          customCss: [
            './node_modules/pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css',
            './src/css/custom.css',
          ],
        },
      }),
    ],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      { hashed: true, language: ['en', 'ko'], docsRouteBasePath: '/', indexBlog: false, highlightSearchTermsOnTargetPage: false },
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { respectPrefersColorScheme: true },
      navbar: {
        title: '이면철도',
        logo: { alt: '', src: 'img/logo.svg' },
        items: [
          { type: 'search', position: 'left' },
          { to: '/world', activeBaseRegex: '^/(world|railway|stations|safety|bureau|danger|terms)(/|$)', position: 'right', label: '설정' },
          { to: '/levels', position: 'right', label: '레벨' },
          { to: '/wiki', position: 'right', label: '이면위키' },
          { href: 'https://github.com/jwyoon1220/interdimensional-railway', label: 'GitHub', position: 'right' },
        ],
      },
      footer: {
        copyright:
          'Copyright © 2026 Junwon Yoon. <a href="https://github.com/jwyoon1220/interdimensional-railway/blob/main/LICENSE">GNU FDL 1.3</a> 또는 그 이후 판에 따라 이용할 수 있습니다.',
      },
    }),
};
