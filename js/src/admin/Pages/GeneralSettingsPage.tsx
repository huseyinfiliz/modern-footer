import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Switch from 'flarum/common/components/Switch';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

interface GeneralField {
  key: string;
  translationKey: string;
  blockNumber?: number;
}

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';

export default class GeneralSettingsPage extends Component {
  fields!: GeneralField[];
  values!: Record<string, Stream<string>>;
  saving = false;

  oninit(vnode: Mithril.Vnode<{}, this>): void {
    super.oninit(vnode);

    this.fields = [
      { key: 'modern-footer.info-enabled', translationKey: 'about' },
      { key: 'modern-footer.links-1-enabled', translationKey: 'block', blockNumber: 2 },
      { key: 'modern-footer.links-2-enabled', translationKey: 'block', blockNumber: 3 },
      { key: 'modern-footer.links-3-enabled', translationKey: 'block', blockNumber: 4 },
      { key: 'modern-footer.links-4-enabled', translationKey: 'block', blockNumber: 5 },
      { key: 'modern-footer.bottom-enabled', translationKey: 'bottom_section' },
      { key: 'modern-footer.mobile-tab', translationKey: 'mobile_tab_height' },
      { key: 'modern-footer.display-mode', translationKey: 'display_mode' },
      { key: 'modern-footer.visibility', translationKey: 'visibility_control' },
    ];

    this.values = {};
    const settings = app.data.settings as Record<string, unknown>;

    this.fields.forEach(({ key }) => {
      const raw = settings[key];

      if (key.includes('-enabled')) {
        const normalized = raw === undefined || raw === null || raw === '' ? '1' : raw === true || raw === 1 || raw === '1' ? '1' : '0';
        this.values[key] = Stream(normalized);
      } else if (key === 'modern-footer.display-mode') {
        this.values[key] = Stream(String(raw ?? '0') || '0');
      } else if (key === 'modern-footer.visibility') {
        this.values[key] = Stream(String(raw || 'both'));
      } else {
        this.values[key] = Stream(typeof raw === 'string' ? raw : '');
      }
    });
  }

  view(): Mithril.Children {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);
    const settings = app.data.settings as Record<string, string | undefined>;
    const displayMode = this.values['modern-footer.display-mode']();

    return (
      <form className="GeneralSettings" onsubmit={this.onsubmit.bind(this)}>
        <SectionCard icon="fas fa-display" label={t('display_mode')}>
          <div className="Form-group">
            <label htmlFor="modern-footer-display-mode">{t('display_mode')}</label>
            <select
              id="modern-footer-display-mode"
              className="FormControl"
              value={displayMode}
              onchange={(e: Event) => this.values['modern-footer.display-mode']((e.target as HTMLSelectElement).value)}
              disabled={displayMode === '4'}
            >
              <option value="0">{t('all_pages')}</option>
              <option value="1">{t('hide_everywhere')}</option>
              <option value="2">{t('hide_on_discussions')}</option>
              <option value="3">{t('hide_except_index')}</option>
              <option value="4" disabled>
                {t('custom')}
              </option>
            </select>
          </div>
        </SectionCard>

        <SectionCard icon="fas fa-eye" label={t('visibility_control')}>
          <div className="Form-group">
            <label htmlFor="modern-footer-visibility">{t('visibility_control')}</label>
            <select
              id="modern-footer-visibility"
              className="FormControl"
              value={this.values['modern-footer.visibility']()}
              onchange={(e: Event) => this.values['modern-footer.visibility']((e.target as HTMLSelectElement).value)}
            >
              <option value="both">{t('show_to_everyone')}</option>
              <option value="members">{t('show_to_members_only')}</option>
              <option value="guests">{t('show_to_guests_only')}</option>
            </select>
          </div>
        </SectionCard>

        <SectionCard icon="fas fa-layer-group" label={t('manage_footer_sections')}>
          {this.fields
            .filter(({ key }) => key.includes('-enabled'))
            .map(({ key, translationKey, blockNumber }) => (
              <div className="Form-group" key={key}>
                <Switch state={this.values[key]() === '1'} onchange={(checked: boolean) => this.values[key](checked ? '1' : '0')}>
                  {blockNumber ? settings[`modern-footer.title-${blockNumber}`] || `${t('block')} #${blockNumber}` : t(translationKey)}
                </Switch>
              </div>
            ))}
        </SectionCard>

        <SectionCard icon="fas fa-mobile-alt" label={t('mobile_tab_height')}>
          <div className="Form-group">
            <label htmlFor="modern-footer-mobile-tab">{t('mobile_tab_height')}</label>
            <input
              id="modern-footer-mobile-tab"
              className="FormControl"
              type="text"
              bidi={this.values['modern-footer.mobile-tab']}
              placeholder="var(--mobile-tab-height) / 54px"
            />
            <p className="helpText">{t('mobile_tab_height_help')}</p>
          </div>
        </SectionCard>

        <div className="Form-group">
          <Button className="Button Button--primary" type="submit" loading={this.saving} disabled={this.saving}>
            {app.translator.trans('core.admin.settings.submit_button')}
          </Button>
        </div>
      </form>
    );
  }

  onsubmit(e: SubmitEvent): void {
    e.preventDefault();

    if (this.saving) return;

    app.alerts.clear();
    this.saving = true;

    const settingsToSave: Record<string, string> = {};
    this.fields.forEach(({ key }) => {
      settingsToSave[key] = this.values[key]();
    });

    saveSettings(settingsToSave)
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
