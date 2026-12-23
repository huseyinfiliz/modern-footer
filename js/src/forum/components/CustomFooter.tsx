import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import type Mithril from 'mithril';
import BottomBar from './BottomBar';
import CustomHtml from './CustomHtml';
import InfoBlock from './InfoBlock';
import LinksBlock from './LinksBlock';

const DISPLAY_MODE_MAP: Record<number, (mainRoute: string) => boolean> = {
  0: () => true,
  1: () => false,
  2: (mainRoute) => mainRoute !== 'discussion',
  3: (mainRoute) => mainRoute === 'index',
  4: () => true,
};

export default class CustomFooter extends Component {
  displayMode = 0;
  visibility = 'both';
  styleElement: HTMLStyleElement | null = null;

  oninit(vnode: Mithril.Vnode<{}, this>): void {
    super.oninit(vnode);

    const rawDisplayMode = app.forum.attribute('modern-footer.display-mode');
    const parsed = Number.parseInt(String(rawDisplayMode ?? 0), 10);
    this.displayMode = Number.isNaN(parsed) ? 0 : parsed;
    this.visibility = String(app.forum.attribute('modern-footer.visibility') || 'both');
  }

  oncreate(): void {
    const customJS = app.forum.attribute('modern-footer.js') as string | undefined;
    if (customJS) {
      const scriptElement = document.createRange().createContextualFragment(customJS);
      document.body.appendChild(scriptElement);
    }

    const rawMobileTabHeight = String(app.forum.attribute('modern-footer.mobile-tab') || '0px');
    // Allow only valid CSS length values and simple var(--...) expressions to prevent CSS/HTML injection.
    const isValidCssLength = /^\d+(\.\d+)?(px|rem|em|vh|vw|%)$/.test(rawMobileTabHeight);
    const isValidCssVar = /^var\(--[a-zA-Z0-9-]+(\s*,\s*\d+(\.\d+)?(px|rem|em|vh|vw|%)?)?\)$/.test(rawMobileTabHeight);
    const mobileTabHeight = isValidCssLength || isValidCssVar ? rawMobileTabHeight : '0px';

    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        #modern-footer > div {
          margin-bottom: ${mobileTabHeight};
        }
      }
    `;
    this.styleElement = style;
    document.head.appendChild(style);
  }

  onremove(): void {
    this.styleElement?.remove();
    this.styleElement = null;
  }

  view(): Mithril.Children {
    // Evaluate route display rules before user visibility rules.
    if (!this.shouldShowFooter(this.displayMode)) {
      return null;
    }

    if (!this.checkVisibility()) {
      return null;
    }

    return (
      <div>
        <div className="row">
          {Boolean(app.forum.attribute('modern-footer.info-enabled')) && <InfoBlock />}
          {Boolean(app.forum.attribute('modern-footer.links-1-enabled')) && (
            <LinksBlock
              title={app.forum.attribute('modern-footer.title-2') as string | undefined}
              start={1}
              end={6}
              iconClass={app.forum.attribute('modern-footer.title-fa-2') as string | undefined}
            />
          )}
          {Boolean(app.forum.attribute('modern-footer.links-2-enabled')) && (
            <LinksBlock
              title={app.forum.attribute('modern-footer.title-3') as string | undefined}
              start={7}
              end={12}
              iconClass={app.forum.attribute('modern-footer.title-fa-3') as string | undefined}
            />
          )}
          {Boolean(app.forum.attribute('modern-footer.links-3-enabled')) && (
            <LinksBlock
              title={app.forum.attribute('modern-footer.title-4') as string | undefined}
              start={13}
              end={18}
              iconClass={app.forum.attribute('modern-footer.title-fa-4') as string | undefined}
            />
          )}
          {Boolean(app.forum.attribute('modern-footer.links-4-enabled')) && (
            <LinksBlock
              title={app.forum.attribute('modern-footer.title-5') as string | undefined}
              start={19}
              end={24}
              iconClass={app.forum.attribute('modern-footer.title-fa-5') as string | undefined}
            />
          )}
        </div>

        <CustomHtml />
        <BottomBar />
      </div>
    );
  }

  shouldShowFooter(displayMode: number): boolean {
    const routeName = app.current.get('routeName') as string | undefined;
    const mainRoute = routeName ? routeName.split('.')[0] : '';

    if (routeName === 'notifications' || routeName === 'flags' || routeName === 'drafts') {
      return false;
    }

    const resolver = DISPLAY_MODE_MAP[displayMode];
    return resolver ? resolver(mainRoute) : true;
  }

  checkVisibility(): boolean {
    const isLoggedIn = Boolean(app.session.user);

    switch (this.visibility) {
      case 'members':
        return isLoggedIn;
      case 'guests':
        return !isLoggedIn;
      case 'both':
      default:
        return true;
    }
  }
}
