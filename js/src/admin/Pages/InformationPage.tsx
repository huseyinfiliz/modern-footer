import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import IconInput from 'flarum/common/components/IconInput';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

interface SocialFieldConfig {
  index: number;
  iconKey: string;
  linkKey: string;
}

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';
const ABOUT_KEY = 'modern-footer.right-text';

const SOCIAL_FIELDS: SocialFieldConfig[] = [
  { index: 1, iconKey: 'modern-footer.contact', linkKey: 'modern-footer.contact-link' },
  { index: 2, iconKey: 'modern-footer.contact-2', linkKey: 'modern-footer.contact-link-2' },
  { index: 3, iconKey: 'modern-footer.contact-3', linkKey: 'modern-footer.contact-link-3' },
  { index: 4, iconKey: 'modern-footer.contact-4', linkKey: 'modern-footer.contact-link-4' },
];

export default class InformationPage extends Component {
  saving = false;
  fields!: string[];
  values!: Record<string, Stream<string>>;

  oninit(vnode: Mithril.Vnode<{}, this>): void {
    super.oninit(vnode);

    this.fields = [ABOUT_KEY, ...SOCIAL_FIELDS.flatMap(({ iconKey, linkKey }) => [iconKey, linkKey])];
    this.values = {};

    const settings = app.data.settings as Record<string, string | undefined>;
    this.fields.forEach((key) => {
      this.values[key] = Stream(settings[key] || '');
    });
  }

  view(): Mithril.Children {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);

    return (
      <form onsubmit={this.onsubmit.bind(this)}>
        <div className="container">
          <SectionCard icon="fas fa-info-circle" label={t('about_us')}>
            <div className="Form-group">
              <label htmlFor="modern-footer-about-text">{t('about_us')}</label>
              <textarea id="modern-footer-about-text" className="FormControl" rows={10} bidi={this.values[ABOUT_KEY]} />
              <p className="helpText">{t('about_us_help')}</p>
            </div>
          </SectionCard>

          {SOCIAL_FIELDS.map(({ index, iconKey, linkKey }) => (
            <SectionCard key={index} icon="fas fa-share-alt" label={`${t('social_media_button')} #${index}`}>
              <div className="Form-group">
                <label htmlFor={`modern-footer-social-icon-${index}`}>{t('font_awesome_icon')}</label>
                <IconInput
                  id={`modern-footer-social-icon-${index}`}
                  value={this.values[iconKey]()}
                  placeholder="fas fa-link"
                  oninput={(e: { target: { value: string } }) => this.values[iconKey](e.target.value)}
                />
              </div>
              <div className="Form-group">
                <label htmlFor={`modern-footer-social-link-${index}`}>{t('social_link')}</label>
                <input
                  id={`modern-footer-social-link-${index}`}
                  className="FormControl"
                  bidi={this.values[linkKey]}
                  placeholder="https://www.example.com/username"
                />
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
    this.fields.forEach((key) => {
      settings[key] = this.values[key]();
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
