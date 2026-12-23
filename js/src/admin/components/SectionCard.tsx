import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Icon from 'flarum/common/components/Icon';
import generateElementId from 'flarum/common/utils/generateElementId';
import type Mithril from 'mithril';

export interface SectionCardAttrs extends ComponentAttrs {
  icon: string;
  label: string;
}

export default class SectionCard extends Component<SectionCardAttrs> {
  headingId!: string;

  oninit(vnode: Mithril.Vnode<SectionCardAttrs, this>): void {
    super.oninit(vnode);
    this.headingId = `modern-footer-section-${generateElementId()}`;
  }

  view(vnode: Mithril.Vnode<SectionCardAttrs, this>): Mithril.Children {
    return (
      <section className="FieldSet ModernFooter-section" aria-labelledby={this.headingId}>
        <h3 id={this.headingId} className="FieldSet-label">
          <Icon name={this.attrs.icon} />
          <span>{this.attrs.label}</span>
        </h3>
        <div className="FieldSet-items">{vnode.children}</div>
      </section>
    );
  }
}
