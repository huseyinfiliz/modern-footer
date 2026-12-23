import app from 'flarum/forum/app';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import type Mithril from 'mithril';
import { isExternalLink } from '../utils/linkUtils';

export interface LinksBlockAttrs extends ComponentAttrs {
  title?: string;
  start: number;
  end: number;
  iconClass?: string;
}

export default class LinksBlock extends Component<LinksBlockAttrs> {
  view(vnode: Mithril.Vnode<LinksBlockAttrs, this>): Mithril.Children {
    const { title, start, end, iconClass } = vnode.attrs;
    const links = this.generateLinks(start, end);

    return (
      <div className="foo-mid">
        <div>
          <h3>
            {iconClass && <i className={iconClass} aria-hidden="true" />} {title}
          </h3>
          <ul>{links}</ul>
        </div>
      </div>
    );
  }

  generateLinks(start: number, end: number): Mithril.Children[] {
    const links: Mithril.Children[] = [];

    for (let i = start; i <= end; i++) {
      const link = app.forum.attribute(`modern-footer.link-${i}`) as string | undefined;
      const text = app.forum.attribute(`modern-footer.text-${i}`) as string | undefined;

      if (link && text) {
        const external = isExternalLink(link);
        links.push(
          <li key={i}>
            <a href={link} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
              {text}
            </a>
          </li>
        );
      }
    }

    return links;
  }
}
