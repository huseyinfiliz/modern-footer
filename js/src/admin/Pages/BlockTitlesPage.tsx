import app from 'flarum/admin/app';
import saveSettings from 'flarum/admin/utils/saveSettings';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import IconInput from 'flarum/common/components/IconInput';
import Stream from 'flarum/common/utils/Stream';
import type Mithril from 'mithril';
import SectionCard from '../components/SectionCard';

export interface BlockTitlesPageAttrs extends ComponentAttrs {
  settingsStream: Stream<Record<string, string>>;
}

interface BlockConfig {
  id: string;
  titleKey: string;
  iconKey?: string;
}

const TRANSLATION_PREFIX = 'huseyinfiliz-modern-footer.admin.settings.';

export default class BlockTitlesPage extends Component<BlockTitlesPageAttrs> {
  saving = false;
  blocks!: BlockConfig[];
  values!: Record<string, Stream<string>>;

  oninit(vnode: Mithril.Vnode<BlockTitlesPageAttrs, this>): void {
    super.oninit(vnode);

    this.blocks = [
      { id: '1', titleKey: 'modern-footer.title-1' },
      { id: '2', iconKey: 'modern-footer.title-fa-2', titleKey: 'modern-footer.title-2' },
      { id: '3', iconKey: 'modern-footer.title-fa-3', titleKey: 'modern-footer.title-3' },
      { id: '4', iconKey: 'modern-footer.title-fa-4', titleKey: 'modern-footer.title-4' },
      { id: '5', iconKey: 'modern-footer.title-fa-5', titleKey: 'modern-footer.title-5' },
    ];

    this.values = {};
    const currentSettings = this.attrs.settingsStream();

    this.blocks.forEach(({ iconKey, titleKey }) => {
      if (iconKey) {
        this.values[iconKey] = Stream(currentSettings[iconKey] || '');
      }
      this.values[titleKey] = Stream(currentSettings[titleKey] || '');
    });
  }

  private updateField(key: string, value: string): void {
    this.values[key](value);

    // Update a shallow copy so tab labels reflect edits live without mutating app.data.settings.
    this.attrs.settingsStream({
      ...this.attrs.settingsStream(),
      [key]: value,
    });
  }

  view(): Mithril.Children {
    const t = (key: string): string => app.translator.trans(TRANSLATION_PREFIX + key, {}, true);

    return (
      <form onsubmit={this.onsubmit.bind(this)}>
        <div className="container">
          {this.blocks.map(({ id, iconKey, titleKey }) => (
            <SectionCard key={id} icon={id === '1' ? 'fas fa-image' : 'fas fa-th-large'} label={`${t('block')} ${id}`}>
              {id === '1' ? (
                <div className="Form-group">
                  <label htmlFor={`modern-footer-block-title-${id}`}>{t('forum_logo')}</label>
                  <input
                    id={`modern-footer-block-title-${id}`}
                    className="FormControl"
                    value={this.values[titleKey]()}
                    oninput={(e: Event) => this.updateField(titleKey, (e.target as HTMLInputElement).value)}
                  />
                  <p className="helpText">
                    {t('forum_logo_help')} <code>{`<i class="fas fa-link"></i> ${t('title')}`}</code>
                  </p>
                </div>
              ) : (
                <>
                  {iconKey && (
                    <div className="Form-group">
                      <label htmlFor={`modern-footer-block-icon-${id}`}>{t('font_awesome_icon')}</label>
                      <IconInput
                        id={`modern-footer-block-icon-${id}`}
                        value={this.values[iconKey]()}
                        placeholder="fas fa-link"
                        oninput={(e: { target: { value: string } }) => this.updateField(iconKey, e.target.value)}
                      />
                    </div>
                  )}
                  <div className="Form-group">
                    <label htmlFor={`modern-footer-block-title-${id}`}>{t('title')}</label>
                    <input
                      id={`modern-footer-block-title-${id}`}
                      className="FormControl"
                      value={this.values[titleKey]()}
                      placeholder={t('title')}
                      oninput={(e: Event) => this.updateField(titleKey, (e.target as HTMLInputElement).value)}
                    />
                  </div>
                </>
              )}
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
    this.blocks.forEach(({ iconKey, titleKey }) => {
      if (iconKey) {
        settings[iconKey] = this.values[iconKey]();
      }
      settings[titleKey] = this.values[titleKey]();
    });

    saveSettings(settings)
      .then(() => {
        this.attrs.settingsStream({ ...(app.data.settings as Record<string, string>) });
        app.alerts.show({ type: 'success' }, app.translator.trans('core.admin.settings.saved_message'));
      })
      .catch(() => {
        // Revert live tab previews to persisted settings; core's request() handler already shows the error alert.
        this.attrs.settingsStream({ ...(app.data.settings as Record<string, string>) });
      })
      .finally(() => {
        this.saving = false;
        m.redraw();
      });
  }
}
