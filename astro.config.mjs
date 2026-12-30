import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import code from './src/styles/code.json' with { type: 'json' };

export default defineConfig({
  site: 'https://ay.sergentanguc.com',
  base: '/docs',
  trailingSlash: 'always',
  telemetry: false,
  integrations: [
    starlight({
      title: 'ay docs',
      description: 'How to use ay and its gateway: accounts, keys, limits and the back office.',
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/tanguc/ay' }],
      customCss: ['./src/styles/ay.css'],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeProvider: './src/components/DarkOnly.astro',
        ThemeSelect: './src/components/Nothing.astro',
        SocialIcons: './src/components/SocialIcons.astro',
      },
      expressiveCode: { themes: [code], styleOverrides: { borderRadius: '14px', borderColor: '#4d3e37', codeBackground: '#120d0b', codeFontFamily: "'JetBrains Mono', Menlo, monospace", frames: { terminalBackground: '#120d0b', terminalTitlebarBackground: '#211815', terminalTitlebarBorderBottomColor: '#4d3e37', editorTabBarBackground: '#211815', editorActiveTabBackground: '#120d0b', frameBoxShadowCssValue: 'none' } } },
      head: [{ tag: 'meta', attrs: { property: 'og:image', content: 'https://ay.sergentanguc.com/docs/social.png' } }],
      sidebar: [
        { label: 'Start', items: ['index', 'install', 'two-accounts', 'providers', 'models', 'local-model'] },
        { label: 'Every day', items: ['who-answers', 'usage', 'status-line', 'ay-bar', 'back-office', 'ask-ai', 'mcp'] },
        { label: 'Share it', items: ['keys', 'apps', 'another-computer', 'remote', 'people'] },
        { label: 'Look it up', items: ['commands', 'settings', 'gateway-settings', 'logbook', 'updates', 'troubleshooting'] },
      ],
    }),
  ],
});
