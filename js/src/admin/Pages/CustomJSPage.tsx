import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';
const JS_KEY = 'modern-footer.js';

export default class CustomJSPage extends Component {
  saving = false;
  jsSetting!: Stream<string>;

  oninit(vnode: Mithril.Vnode<{}, this>): void {
    super.oninit(vnode);

    const settings = app.data.settings as Record<string, string | undefined>;
    this.jsSetting = Stream(settings[JS_KEY] || '');
  }

  view(): Mithril.Children {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);

    return (
      <form onsubmit={this.onsubmit.bind(this)}>
        <div className="container">
          <SectionCard icon="fab fa-js" label={t('custom_js_code')}>
            <div className="Form-group">
              <label htmlFor="modern-footer-custom-js">{t('custom_js_code')}</label>
              <textarea id="modern-footer-custom-js" className="FormControl" bidi={this.jsSetting} rows={10} />
              <p className="helpText">{t('custom_js_help')}</p>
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

    saveSettings({ [JS_KEY]: this.jsSetting() })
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
