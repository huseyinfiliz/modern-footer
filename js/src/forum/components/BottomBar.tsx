import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import type Mithril from 'mithril';

export default class BottomBar extends Component {
  view(): Mithril.Children {
    const isBottomEnabled = Boolean(app.forum.attribute('modern-footer.bottom-enabled'));
    const copyright = (app.forum.attribute('modern-footer.copyright') as string | undefined) || '';

    if (!isBottomEnabled) {
      return null;
    }

    return (
      <div className="foo-bottom">
        <p>{copyright}</p>
      </div>
    );
  }
}
