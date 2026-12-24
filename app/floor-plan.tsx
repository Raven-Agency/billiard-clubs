import { floors,slotGame, type PlanTable, type Preferences } from './floor-config';
import type { Rate } from './rules';

function TableShape({pocketless=false}:{pocketless?:boolean}) {
  return (
    <svg viewBox="0 0 78 46" aria-hidden="true" focusable="false">
      <rect x="2" y="3" width="74" height="40" rx="6" className="table-edge" />
      <rect x="7" y="8" width="64" height="30" rx="3" className="table-bed" />
      {!pocketless && [[7,8],[39,8],[71,8],[7,38],[39,38],[71,38]].map(([x,y]) =>
        <circle key={x+','+y} cx={x} cy={y} r="2" className="pocket" />)}
    </svg>
  );
}
export function FloorPlan({ value, game, limit, rates, scoped=false, concept, chooseFloor, chooseTable, reset }: {
  value: Preferences; game: string; limit: number; rates: Rate[];scoped?:boolean;concept?:string;
  chooseFloor: (id: string) => void; chooseTable: (floorId: string, table: PlanTable) => void; reset: () => void;
}) {
  const floor = floors.find(f => f.id === value.floorId) ?? floors[0];
  return (
    <aside className="club-plan" aria-labelledby="plan-title">
      <div className="plan-kicker"><span>{concept ?? 'Схема зала'}</span><span>Пример</span></div>
      <h3 id="plan-title">{concept?'Выберите пример':'Выберите место'}</h3>
      <p className="plan-help">Можно указать {limit > 1 ? 'до двух столов' : 'один стол'} {concept?'на условной схеме.':'или оставить выбор клубу.'}</p>
      <div role="group" aria-label="Этаж на схеме" className="floor-switch">
        {floors.map(f => <button key={f.id} type="button" aria-pressed={floor.id === f.id}
          onClick={() => chooseFloor(f.id)}>{f.label}</button>)}
      </div>
      <div className="floor-drawing" role="group" aria-label={'Столы: ' + floor.label}>
        <svg viewBox="0 0 400 300" className="plan-walls" aria-hidden="true" focusable="false">
          <defs><pattern id="grid-lines" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#293237" strokeWidth=".7" /></pattern></defs>
          <rect width="400" height="300" fill="url(#grid-lines)" />
          <path d={floor.walls} fill="none" stroke="#232c30" strokeWidth="8" strokeLinejoin="round"/>
          <path d={floor.walls} fill="none" stroke="#98a6a4" strokeWidth="2" strokeLinejoin="round"/>
          {floor.spaces.map(s => <text key={s.label} x={s.x} y={s.y} textAnchor="middle">{s.label}</text>)}
        </svg>
        {floor.tables.map(t => {
          const picked = value.floorId === floor.id && value.tableIds.includes(t.id);
          const mapped=slotGame(t,scoped ? rates:undefined);
          const supported = rates.find(r => r.id === mapped);
          const disabled = !supported || !!(game && game !== mapped) || (limit > 1 && !picked && value.tableIds.length >= limit);
          return <button key={t.id} type="button" className="plan-table" data-table={t.id}
            style={{left:t.x / 4 + '%',top:t.y / 3 + '%'}}
            aria-pressed={picked} disabled={disabled}
            aria-label={'Стол №' + t.label + ', ' + (supported?.title ?? t.game) + ', ' + floor.label}
            onClick={() => chooseTable(floor.id, scoped ? {...t,game:mapped}:t)}>
            <TableShape pocketless={mapped==='carom'} /><span>{t.label}</span>
          </button>;
        })}
      </div>
      <div className="plan-key"><span>Подходит для игры</span><span>Выбран</span></div>
      <p className="note">{scoped?'Это демонстрационный план, не схема реального зала или доступных мест.':'Это пожелание, а не схема занятости. Наличие подтвердит клуб.'}</p>
      {value.floorId && <button className="plan-reset" type="button" onClick={reset}>Без предпочтений</button>}
    </aside>
  );
}
