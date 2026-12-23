import app from 'flarum/admin/app';
import type { GeneralIndexItem } from 'flarum/admin/states/GeneralSearchIndex';
import Extend from 'flarum/common/extenders';
import SettingsPage from './Pages/SettingsPage';

const EXTENSION_ID = 'huseyinfiliz-modern-footer';
const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';

export default [
  new Extend.Admin().page(SettingsPage).generalIndexItems('settings', (): GeneralIndexItem[] => {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);
    const tabLink = (tab: string): string => app.route('extension', { id: EXTENSION_ID, tab });
    const settings = (app.data.settings || {}) as Record<string, string | undefined>;

    const items: GeneralIndexItem[] = [
      {
        id: 'display-mode',
        tree: [t('general')],
        label: t('display_mode'),
        link: tabLink('general'),
      },
      {
        id: 'visibility',
        tree: [t('general')],
        label: t('visibility_control'),
        link: tabLink('general'),
      },
      {
        id: 'sections',
        tree: [t('general')],
        label: t('manage_footer_sections'),
        link: tabLink('general'),
      },
      {
        id: 'mobile-tab',
        tree: [t('general')],
        label: t('mobile_tab_height'),
        help: t('mobile_tab_height_help'),
        link: tabLink('general'),
      },
      {
        id: 'forum-logo',
        tree: [t('blocks')],
        label: t('forum_logo'),
        help: t('forum_logo_help'),
        link: tabLink('titles'),
      },
      {
        id: 'block-titles',
        tree: [t('blocks')],
        label: `${t('blocks')} (${t('title')})`,
        help: t('font_awesome_icon'),
        link: tabLink('titles'),
      },
      {
        id: 'about-us',
        tree: [t('about')],
        label: t('about_us'),
        help: t('about_us_help'),
        link: tabLink('info'),
      },
      {
        id: 'social-media',
        tree: [t('about')],
        label: t('social_media_button'),
        help: `${t('font_awesome_icon')} / ${t('social_link')}`,
        link: tabLink('info'),
      },
    ];

    // Match the tab title disambiguation used by SettingsPage.
    const usedTitles: Record<string, boolean> = {};
    ['2', '3', '4', '5'].forEach((blockNumber, index) => {
      const tabId = `links-${index + 1}`;
      let blockTitle = settings[`modern-footer.title-${blockNumber}`] || `${t('block')} #${blockNumber}`;

      if (usedTitles[blockTitle]) {
        blockTitle += ` #${blockNumber}`;
      }
      usedTitles[blockTitle] = true;

      items.push({
        id: tabId,
        tree: [blockTitle],
        label: `${blockTitle} (${t('link')})`,
        help: `${t('text')} / ${t('link')}`,
        link: tabLink(tabId),
      });
    });

    items.push(
      {
        id: 'custom-html',
        tree: [t('bottom')],
        label: t('custom_html'),
        help: t('custom_html_help'),
        link: tabLink('bottom'),
      },
      {
        id: 'bottom-section',
        tree: [t('bottom')],
        label: t('bottom_section'),
        help: t('bottom_help'),
        link: tabLink('bottom'),
      },
      {
        id: 'custom-js',
        tree: [t('custom_js')],
        label: t('custom_js_code'),
        help: t('custom_js_help'),
        link: tabLink('js'),
      }
    );

    return items;
  }),
];
