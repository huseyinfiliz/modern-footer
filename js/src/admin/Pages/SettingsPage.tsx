import app from 'flarum/admin/app';
import ExtensionPage, { type ExtensionPageAttrs } from 'flarum/admin/components/ExtensionPage';
import type { TabItem } from 'flarum/common/components/Tabs';
import type ItemList from 'flarum/common/utils/ItemList';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import BlockTitlesPage from './BlockTitlesPage';
import BottomPage from './BottomPage';
import CustomJSPage from './CustomJSPage';
import GeneralSettingsPage from './GeneralSettingsPage';
import InformationPage from './InformationPage';
import LinksPage from './LinksPage';

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';

export default class SettingsPage extends ExtensionPage {
  settingsStream!: Stream<Record<string, string>>;

  oninit(vnode: Mithril.Vnode<ExtensionPageAttrs, this>): void {
    super.oninit(vnode);

    // Clone settings so live tab label previews never mutate app.data.settings before save.
    this.settingsStream = Stream<Record<string, string>>({
      ...(app.data.settings as Record<string, string>),
    });

    // Preserve compatibility with legacy ?page= URLs from Flarum 2.0.
    if (!this.activePageTab) {
      const legacyPage = m.route.param('page');
      if (typeof legacyPage === 'string' && legacyPage) {
        this.activePageTab = legacyPage;
      }
    }
  }

  pageTabItems(): ItemList<TabItem> {
    const items = super.pageTabItems();
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);
    const settings = this.settingsStream();

    items.add('general', { id: 'general', icon: 'fas fa-cogs', label: t('general') }, 90);
    items.add('titles', { id: 'titles', icon: 'fas fa-th-large', label: t('blocks') }, 80);
    items.add('info', { id: 'info', icon: 'fas fa-info-circle', label: t('about') }, 70);

    const usedTitles: Record<string, boolean> = {};
    ['2', '3', '4', '5'].forEach((blockNumber, index) => {
      const titleKey = `modern-footer.title-${blockNumber}`;
      const iconKey = `modern-footer.title-fa-${blockNumber}`;
      const tabId = `links-${index + 1}`;

      let blockTitle = settings[titleKey] || `${t('block')} #${blockNumber}`;
      const blockIcon = settings[iconKey] || 'fas fa-link';

      if (usedTitles[blockTitle]) {
        blockTitle += ` #${blockNumber}`;
      }
      usedTitles[blockTitle] = true;

      items.add(tabId, { id: tabId, icon: blockIcon, label: blockTitle }, 60 - index * 10);
    });

    items.add('bottom', { id: 'bottom', icon: 'fas fa-arrow-down', label: t('bottom') }, 20);
    items.add('js', { id: 'js', icon: 'fas fa-code', label: t('custom_js') }, 10);

    return items;
  }

  pageTabContent(tab: string, vnode: Mithril.VnodeDOM<ExtensionPageAttrs, this>): Mithril.Children {
    let content: Mithril.Children;

    switch (tab) {
      case 'general':
        content = <GeneralSettingsPage />;
        break;
      case 'titles':
        content = <BlockTitlesPage settingsStream={this.settingsStream} />;
        break;
      case 'info':
        content = <InformationPage />;
        break;
      case 'links-1':
        content = <LinksPage key="links-1" startIndex={1} />;
        break;
      case 'links-2':
        content = <LinksPage key="links-2" startIndex={7} />;
        break;
      case 'links-3':
        content = <LinksPage key="links-3" startIndex={13} />;
        break;
      case 'links-4':
        content = <LinksPage key="links-4" startIndex={19} />;
        break;
      case 'bottom':
        content = <BottomPage />;
        break;
      case 'js':
        content = <CustomJSPage />;
        break;
      default:
        return super.pageTabContent(tab, vnode);
    }

    return <div className="ModernFooter-tabContent">{content}</div>;
  }
}
