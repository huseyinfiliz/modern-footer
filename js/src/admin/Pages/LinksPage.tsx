import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

export interface LinksPageAttrs extends ComponentAttrs {
  startIndex: number;
  count?: number;
}

interface LinkSection {
  titleKey: string;
  urlKey: string;
}

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';
const DEFAULT_LINK_COUNT = 6;

export default class LinksPage extends Component<LinksPageAttrs> {
  saving = false;
  sections!: LinkSection[];
  values!: Record<string, Stream<string>>;

  oninit(vnode: Mithril.Vnode<LinksPageAttrs, this>): void {
    super.oninit(vnode);

    const { startIndex, count = DEFAULT_LINK_COUNT } = this.attrs;

    this.sections = Array.from({ length: count }, (_, i) => {
      const idx = startIndex + i;
      return {
        titleKey: `modern-footer.text-${idx}`,
        urlKey: `modern-footer.link-${idx}`,
      };
    });

    this.values = {};
    const settings = app.data.settings as Record<string, string | undefined>;
    this.sections.forEach(({ titleKey, urlKey }) => {
      this.values[titleKey] = Stream(settings[titleKey] || '');
      this.values[urlKey] = Stream(settings[urlKey] || '');
    });
  }

  view(): Mithril.Children {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);

    return (
      <form onsubmit={this.onsubmit.bind(this)}>
        <div className="container">
          {this.sections.map((section, index) => (
            <SectionCard key={section.titleKey} icon="fas fa-link" label={`${t('link')} #${index + 1}`}>
              <div className="LinkSection">
                <div className="Form-group">
                  <label htmlFor={`modern-footer-${section.titleKey}`}>{t('text')}</label>
                  <input
                    id={`modern-footer-${section.titleKey}`}
                    className="FormControl"
                    bidi={this.values[section.titleKey]}
                    placeholder={t('text')}
                  />
                </div>
                <div className="Form-group">
                  <label htmlFor={`modern-footer-${section.urlKey}`}>{t('link')}</label>
                  <input id={`modern-footer-${section.urlKey}`} className="FormControl" bidi={this.values[section.urlKey]} placeholder={t('link')} />
                </div>
              </div>
            </SectionCard>
          ))}

          <div className="Form-group">
            <Button type="submit" className="Button Button--primary" loading={this.saving} disabled={this.saving}>
              {app.translator.trans('core.admin.settings.submit_button')}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  onsubmit(e: SubmitEvent): void {
    e.preventDefault();

    if (this.saving) return;

    app.alerts.clear();
    this.saving = true;

    const settings: Record<string, string> = {};
    this.sections.forEach(({ titleKey, urlKey }) => {
      settings[titleKey] = this.values[titleKey]();
      settings[urlKey] = this.values[urlKey]();
    });

    saveSettings(settings)
      .then(() => {
        app.alerts.show({ type: 'success' }, app.translator.trans('core.admin.settings.saved_message'));
      })
      .catch(() => {
        // Core's request() error handler already displays a translated error alert.
      })
      .finally(() => {
        this.saving = false;
        m.redraw();
      });
  }
}
