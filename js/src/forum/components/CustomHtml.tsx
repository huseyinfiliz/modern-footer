import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import type Mithril from 'mithril';

export default class CustomHtml extends Component {
  view(): Mithril.Children {
    const customHtml = app.forum.attribute('modern-footer.html') as string | undefined;

    if (!customHtml) {
      return null;
    }

    return <div className="foo-custom-html">{m.trust(customHtml)}</div>;
  }
}
