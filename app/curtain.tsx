import {Icon} from './icons';
import {site} from './catalog';
import type {Demo} from './demo';
export function Curtain({demo}:{demo?:Demo}){return (        <div id="curtain" role="status" aria-busy="true">
          <span className="logo" aria-hidden="true">
            {demo?.logo ? <picture style={{display:"contents"}}><img alt="" src={demo.logo} width={48} height={48} className="demo-loader-logo" /></picture> : <Icon name="pool" />}
            <span className="glow" hidden={!!demo?.logo}>
              <Icon name="pool" />
            </span>
          </span>
          <span data-loading="">{demo?.brand ?? site.name} · Готовим зал</span>
          <span data-error="">
            Не удалось открыть сайт полностью.{' '}
            <button type="button" data-repeat="">
              Повторить
            </button>
          </span>
          <button type="button" data-emergency="">
            Открыть доступную версию
          </button>
        </div>
);}