import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import type Mithril from 'mithril';
import SocialButtons from './SocialButtons';

export default class InfoBlock extends Component {
  view(): Mithril.Children {
    const titleContent = (app.forum.attribute('modern-footer.title-1') as string | undefined)?.trim();
    const rightText = app.forum.attribute('modern-footer.right-text') as string | undefined;

    return (
      <div className="foo-left">
        <div>
          {titleContent ? (
            titleContent.startsWith('http') ? (
              <h3>
                <img src={titleContent} alt="Footer Logo" />
              </h3>
            ) : (
              <h3>{m.trust(titleContent)}</h3>
            )
          ) : null}
          {rightText && <p>{rightText}</p>}
          <SocialButtons />
        </div>
      </div>
    );
  }
}
