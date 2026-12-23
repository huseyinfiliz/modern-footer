import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';
const HTML_KEY = 'modern-footer.html';
const COPYRIGHT_KEY = 'modern-footer.copyright';

export default class BottomPage extends Component {
  saving = false;
  fields = [COPYRIGHT_KEY, HTML_KEY];
  values!: Record<string, Stream<string>>;

  oninit(vnode: Mithril.Vnode<{}, this>): void {
    super.oninit(vnode);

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
          <SectionCard icon="fas fa-code" label={t('custom_html')}>
            <div className="Form-group">
              <label htmlFor="modern-footer-custom-html">{t('custom_html')}</label>
              <textarea
                id="modern-footer-custom-html"
                className="FormControl"
                rows={10}
                bidi={this.values[HTML_KEY]}
                placeholder={t('custom_html')}
              />
              <p className="helpText">{t('custom_html_help')}</p>
            </div>
          </SectionCard>

          <SectionCard icon="fas fa-arrow-down" label={t('bottom_section')}>
            <div className="Form-group">
              <label htmlFor="modern-footer-copyright">{t('text')}</label>
              <input id="modern-footer-copyright" className="FormControl" bidi={this.values[COPYRIGHT_KEY]} />
              <p className="helpText">{t('bottom_help')}</p>
            </div>
          </SectionCard>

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
