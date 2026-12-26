// @ts-check
/** @type {import('@docusaurus/types').Config} */
export default {
  title: '이면철도 세계관 설정집',
  tagline: '철도 기반 리미널 스페이스 · 변칙현상 · 생존 및 탐사',
  url: 'https://jwyoon1220.github.io',
  baseUrl: '/interdimensional-railway/',
  organizationName: 'jwyoon1220',
  projectName: 'interdimensional-railway',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  // .md는 일반 Markdown, .mdx만 MDX로 처리한다.
  markdown: { format: 'detect', hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'ko', locales: ['ko'] },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          onInlineTags: 'throw',
          editUrl: 'https://github.com/jwyoon1220/interdimensional-railway/edit/main/',
        },
        blog: false,
        pages: false,
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { respectPrefersColorScheme: true },
      navbar: {
        title: '이면철도',
        items: [
          { type: 'docSidebar', sidebarId: 'docs', position: 'left', label: '설정집' },
          { type: 'doc', docId: 'levels/index', position: 'left', label: '레벨 목록' },
          { href: 'https://github.com/jwyoon1220/interdimensional-railway', label: 'GitHub', position: 'right' },
        ],
      },
      footer: {
        copyright:
          'Copyright © 2026 Junwon Yoon. <a href="https://github.com/jwyoon1220/interdimensional-railway/blob/main/LICENSE">GNU FDL 1.3</a> 또는 그 이후 판에 따라 이용할 수 있습니다.',
      },
    }),
};
