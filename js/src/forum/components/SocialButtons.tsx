import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import type Mithril from 'mithril';
import { isExternalLink } from '../utils/linkUtils';

interface SocialField {
  icon?: string;
  link?: string;
}

function getLinkLabel(link: string): string {
  try {
    const url = new URL(link, window.location.origin);
    return url.hostname || link;
  } catch {
    return link;
  }
}

export default class SocialButtons extends Component {
  view(): Mithril.Children {
    const fields: SocialField[] = [
      {
        icon: app.forum.attribute('modern-footer.contact') as string | undefined,
        link: app.forum.attribute('modern-footer.contact-link') as string | undefined,
      },
      {
        icon: app.forum.attribute('modern-footer.contact-2') as string | undefined,
        link: app.forum.attribute('modern-footer.contact-link-2') as string | undefined,
      },
      {
        icon: app.forum.attribute('modern-footer.contact-3') as string | undefined,
        link: app.forum.attribute('modern-footer.contact-link-3') as string | undefined,
      },
      {
        icon: app.forum.attribute('modern-footer.contact-4') as string | undefined,
        link: app.forum.attribute('modern-footer.contact-link-4') as string | undefined,
      },
    ];

    return fields
      .filter((field): field is { icon: string; link: string } => Boolean(field.icon && field.link))
      .map((field, index) => {
        const icon = field.icon.startsWith('fa') ? field.icon : 'fas fa-link';
        const external = isExternalLink(field.link);
        const label = getLinkLabel(field.link);

        return (
          <a
            key={index}
            className="Button Social"
            href={field.link}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            aria-label={label}
          >
            <span className="Button-label">
              <i className={icon} aria-hidden="true" />
            </span>
          </a>
        );
      });
  }
}
