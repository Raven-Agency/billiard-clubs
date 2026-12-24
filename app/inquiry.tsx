'use client';
import {contextFor} from './context-copy';
import { useEffect, useState, useRef, type FormEvent } from 'react';
import { Copy, Num, Options, Panel, requestEvent } from './actions';
import { site } from './catalog';
import {
  gamers,
  desk,
  hour,
  localDay,
  type Rate,
  type RequestSpec,
  type Intent,
} from './rules';
import { Icon } from './icons';
import { FloorPlan } from './floor-plan';
import { floorSummary, matchTables, type Preferences } from './floor-config';

type Game = { game: string; players: number; tables: number; hours: number; day: string; time: string };
type Fields = Game & Preferences & { level: string; group: string; note: string };
const dialogTitles: Record<Intent, string> = {
  table: 'Какой стол нужен?',
  join: 'Узнать об участии',
  host: 'Организовать встречу',
  visit: 'Спросить о визите',
};
const eventIds = { join: 'join-event', host: 'host-group', visit: 'visit' };
const ability = [
  ['any', 'Пока не знаю'],
  ['start', 'Начинающий'],
  ['amateur', 'Любитель'],
  ['advanced', 'Спортивный'],
] as const;
const initial: Fields = {
  game: '',
  floorId: '',
  tableIds: [],
  players: 2,
  tables: 1,
  hours: 1,
  day: '',
  time: '',
  level: 'any',
  group: '',
  note: '',
};
const count = (n: number, unit: (k: number) => string) => n + ' ' + unit(n);
function formattedDay(day: string) {
  return day.split('-').reverse().join('.');
}
function errorsFor(f: Fields, kind: Intent) {
  const errors: Record<string, string> = {};
  if ((kind === 'table' || kind === 'host') && f.day) {
    if (f.day < localDay()) errors.day = 'Эта дата уже прошла. Выберите другую или очистите поле.';
    else if (kind === 'table' && f.time && new Date(f.day + 'T' + f.time).getTime() <= Date.now())
      errors.time = 'Это время уже прошло. Укажите другое или очистите поле.';
  }
  return errors;
}
function compose(spec: RequestSpec, f: Fields, rate?: Rate) {
  const game = rate ? 'Игра: ' + rate.title + '.' : 'Помогите выбрать игру.';
  const day = f.day ? 'Желаемая дата: ' + formattedDay(f.day) + '.' : '';
  let greeting = 'Добрый день!';
  const activity = spec.context ? 'Тема: ' + spec.context + '.' : '';
  switch (spec.kind) {
    case 'table':
      greeting +=
        ' Подскажите, есть ли свободные столы? ' +
        game +
        '\n' +
        count(f.players, gamers) +
        ', ' +
        count(f.tables, desk) +
        ' на ' +
        count(f.hours, hour) +
        '.';
      const place = floorSummary(f, f.game);
      if (place) greeting += '\nПредпочтение по месту: ' + place + '.';
      if (spec.practice) greeting += ' Хочу тренироваться самостоятельно.';
      if (day) greeting += ' ' + day;
      if (f.time) greeting += ' Начало: ' + f.time + '.';
      greeting += '\nСколько это будет стоить и что входит в цену?';
      break;
    case 'host':
      greeting +=
        ' Хотим провести встречу своей компанией. ' +
        game +
        ' ' +
        (f.group.trim() ? 'Состав: ' + f.group.trim() + '. ' : '') +
        day +
        ' Сколько столов нам понадобится, какие условия и стоимость?';
      break;
    case 'join':
      greeting +=
        ' Хочу сыграть в турнире. ' +
        game +
        (f.level !== 'any'
          ? ' Мой уровень: ' + ability.find(([k]) => k === f.level)?.[1]?.toLowerCase() + '.'
          : '') +
        ' Подскажите дату, уровень участников, регламент и взнос. Как записаться?';
      break;
    case 'visit':
      greeting += ' Подскажите адрес клуба, как найти вход и в какие часы вы работаете?';
      break;
  }
  return [greeting, activity, f.note.trim()].filter(Boolean).join('\n');
}
export function Inquiry({ rates,business,question,mode }: { rates: Rate[]; business?:string;question?:string;mode?:string }) {
  const [purpose, select] = useState<RequestSpec | null>(null);
  const [form, setForm] = useState<Fields>(initial);
  const [step, advance] = useState<'options' | 'draft'>('options');
  const [correction, edit] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [channel, choose] = useState<string>(site.contact.channels[0].id);
  const previous = useRef<RequestSpec>({ kind: 'table' });
  const remembered = useRef<Partial<Record<Intent, Fields>>>({});
  const where = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState('');
  useEffect(() => {
    const launch = (e: Event) => {
      let spec = (e as CustomEvent<RequestSpec>).detail;
      const old = previous.current;
      if (spec.kind === 'table' && Object.keys(spec).length === 1 && old.kind === 'table')
        spec = { kind: 'table', practice: old.practice };
      previous.current = spec;
      const last = remembered.current[spec.kind];
      select(spec);
      setForm((f) => {
        const base = spec.kind === old.kind ? f : { ...(last ?? initial), note: f.note };
        return spec.rate
          ? { ...base, game: spec.rate, tableIds: matchTables(base, spec.rate).map(t => t.id) }
          : base;
      });
      setErrors({});
      setToday(localDay());
      advance(spec.kind === 'visit' ? 'draft' : 'options');
    };
    document.addEventListener(requestEvent, launch);
    return () => document.removeEventListener(requestEvent, launch);
  }, []);
  useEffect(() => {
    if (!purpose) return;
    const panel = where.current?.closest('dialog');
    if (panel) {
      panel.scrollTop = 0;
      panel.querySelector<HTMLElement>('.close')?.focus({ preventScroll: true });
    }
  }, [step, purpose]);
  if (!purpose) return null;
  const spec = purpose;
  const { kind } = spec;
  const selected = rates.find((r) => r.id === form.game);
  const local=contextFor(mode);
  let draft = compose(spec, form, selected);
  if(business) {
    const details = [form.day && 'Дата: '+formattedDay(form.day),form.time && 'Время: '+form.time,form.note.trim()].filter(Boolean).join(' · ');
    if(local) draft = 'Добрый день! Вопрос для '+business+'.\n'+question+'\n'+(selected?'Тема: '+selected.title+'. ':'')+(spec.context && spec.context!==selected?.title?'Интересует: '+spec.context+'. ':'')+(kind==='table'?'Участников: '+form.players+'; '+(mode==='stay'?'ночей: '+form.hours:mode==='gear'?'предметов для обсуждения: '+form.tables:'планируемая длительность: '+form.hours+' ч')+'. ':'')+(kind==='table'?' В условном примере: '+form.tables+' ст.; '+(mode==='stay'?form.hours+' ноч.':form.hours+' ч.')+'. ':'')+(form.floorId?'На иллюстративной схеме: '+floorSummary(form,form.game,rates)+'. Не реальная бронь. ':'')+[form.group,details].filter(Boolean).join(' · ');
    else if(mode==='amenity') draft = 'Для '+business+'.\n'+question+'\nГостей: '+form.players+'; длительность визита: '+form.hours+' ч. '+(kind==='table'?'Пожелание по количеству столов: '+form.tables+'; доступность не подтверждена. ':'')+(form.floorId?'На сайте выбрана иллюстративная схема, реальное место уточним. ':'')+(selected?'Интересует: '+selected.title+'. ':'')+details;
    else if(mode==='ticket' || mode==='school') draft = 'Добрый день! '+question+'\n'+(mode==='school'?'Хотим узнать о занятии':'Планируем визит по единому билету')+' ('+count(form.players,gamers)+'). '+(selected?'Дисциплина: '+selected.title+'. ':'')+details;
    else draft = 'Для '+business+'.\n'+draft+(spec.kind==='table' && question?'\n'+question:'');
    if(selected?.source==='illustrative') draft += '\nЭто интерес к примеру, а не подтверждённая услуга: подскажите, предлагаете ли вы такой вариант.';
    if(form.floorId) draft = draft.replace(/Предпочтение по месту: [^\n]+/,'План на сайте иллюстративный. Какой реальный стол вы бы предложили?');
  }
  const message = correction[draft] ?? draft;
  function update(patch: Partial<Fields>) {
    const revised = { ...form, ...patch };
    revised.tableIds = matchTables(revised, revised.game,business ? rates:undefined).map(t => t.id).slice(0, revised.tables);
    remembered.current[kind] = revised;
    setForm(revised);
    if (Object.keys(errors).length) setErrors(errorsFor(revised, kind));
  }
  function put<T extends keyof Fields>(key: T, value: Fields[T]) {
    update({ [key]: value });
  }
  function next(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const error = errorsFor(form, kind);
    setErrors(error);
    if (Object.keys(error).length) {
      document.getElementById('want-' + Object.keys(error)[0])?.focus();
      return;
    }
    advance('draft');
  }
  const choices: [string, string][] = [
    ...rates.map((r) => [r.id, r.title] as [string, string]),
    ['', 'Помогите выбрать'],
  ];
  return (
    <Panel
      id="inquiry"
      title={step === 'draft' ? (local?'Что написать '+local.recipient+'?':'Что написать клубу?') : local ? local.action : kind==='table'&&mode==='school'?'Что узнать о занятии?':kind==='table'&&(mode==='ticket'||mode==='amenity')?'Условия посещения':dialogTitles[kind]}
      variant={kind === 'table' && step === 'options' ? 'booking-panel' : ''}
      close={() => select(null)}
    >
      <div ref={where} id={kind === 'table' ? 'table-inquiry' : 'other-inquiry'} data-purpose={kind}>
        <div id={kind === 'table' ? 'table-details' : eventIds[kind]}>
          {step === 'options' ? (
            <form noValidate onSubmit={next} autoComplete="off" className={kind === 'table' ? 'booking-layout' : undefined}>
              <div className="booking-fields">
              {spec.practice && (
                <p className="focus-note">
                  Самостоятельная тренировка, без тренера.
                </p>
              )}
              {spec.context && <p>{spec.context}</p>}
              <Options label={local?.what ?? "Игра"} value={form.game} choices={choices} set={(x) => put('game', x)} />
              {kind === 'table' && (
                <div className="fields triple">
                  <Num
                    label={local?'Участники':mode==='amenity'?'Гости':'Игроки'}
                    value={form.players}
                    set={(x) => put('players', x)}
                    start={1}
                    end={8}
                  />
                  <Num
                    label={local?(mode==='gear'?'Предметы':'Столы на схеме'):mode==='amenity'?'Столы (пожелание)':'Столы'}
                    value={form.tables}
                    set={(x) => put('tables', x)}
                    start={1}
                    end={2}
                  />
                  <Num label={local?(mode==='stay'?'Ночи':mode==='gear'?'Часы игры':'Часы визита'):mode==='amenity'?'Часы визита':'Часы'} value={form.hours} set={(x) => put('hours', x)} start={1} end={4} />
                </div>
              )}
              {kind === 'join' && (
                <Options
                  label="Ваш уровень"
                  value={form.level}
                  choices={ability}
                  set={(x) => put('level', x)}
                />
              )}
              {kind === 'host' && (
                <label className="field">
                  Состав группы
                  <input
                    value={form.group}
                    onChange={(e) => put('group', e.target.value)}
                    placeholder="Сколько игроков и гостей?"
                  />
                </label>
              )}
              {(kind === 'table' || kind === 'host') && (
                <>
                  <div className="fields">
                    <label className="field">
                      Желаемая дата
                      <input
                        id="want-day"
                        type="date"
                        min={today}
                        aria-invalid={!!errors.day}
                        aria-describedby={errors.day ? 'day-error' : 'wish-note'}
                        value={form.day}
                        onChange={(e) => put('day', e.target.value)}
                      />
                      {errors.day && (
                        <span role="alert" id="day-error">
                          {errors.day}
                        </span>
                      )}
                    </label>
                    {kind === 'table' && (
                      <label className="field">
                        Начало
                        <input
                          id="want-time"
                          type="time"
                          aria-invalid={!!errors.time}
                          aria-describedby={errors.time ? 'time-error' : 'wish-note'}
                          value={form.time}
                          onChange={(e) => put('time', e.target.value)}
                        />
                        {errors.time && (
                          <span role="alert" id="time-error">
                            {errors.time}
                          </span>
                        )}
                      </label>
                    )}
                  </div>
                  <p id="wish-note" className="note">
                    Можно пропустить. Это пожелания, не свободные часы.
                  </p>
                </>
              )}
              <label className="field">
                Свой вопрос
                <textarea
                  id="personal-note"
                  rows={2}
                  placeholder="Если хотите что-то уточнить"
                  value={form.note}
                  onChange={(e) => put('note', e.target.value)}
                />
              </label>
              {kind === 'table' && <p className="place-summary" aria-live="polite">
                <span>Ваше место</span>{floorSummary(form, form.game,business ? rates:undefined) || 'Без предпочтений'}
              </p>}
              </div>
              {kind === 'table' && <FloorPlan scoped={!!business} concept={local?.diagram} value={form} game={form.game} rates={rates} limit={form.tables}
                chooseFloor={floorId => update({floorId, tableIds: floorId === form.floorId ? form.tableIds : []})}
                chooseTable={(floorId, table) => {
                  const existing = floorId === form.floorId ? form.tableIds : [];
                  const tableIds = existing.includes(table.id) ? existing.filter(id => id !== table.id)
                    : form.tables === 1 ? [table.id] : [...existing, table.id].slice(0, form.tables);
                  update({ floorId, tableIds, game: form.game || table.game });
                }}
                reset={() => update({floorId: '', tableIds: []})} />}
              <div className="booking-submit"><button className="pill" type="submit">
                Составить сообщение
                <Icon name="arrow" />
              </button>
              <p className="note">{business ? "Демонстрационная схема, не план реального зала. Пожелания и примеры не бронируют место." : "Примеры игр и условий. Заявка не отправляется."}</p></div>
            </form>
          ) : (
            <div id="message-draft">
              <label className="field">
                Текст сообщения
                <textarea
                  id="draft-text"
                  value={message}
                  rows={7}
                  onChange={(e) => edit({ ...correction, [draft]: e.target.value })}
                />
              </label>
              <Options
                label="Куда хотите написать?"
                value={channel}
                choices={site.contact.channels.map((c) => [c.id, c.name])}
                set={choose}
              />
              <p className="note">
                Каналы показаны для примера. Вставьте текст сами в чат{' '}
                {site.contact.channels.find((x) => x.id === channel)?.name}, когда узнаете контакт
                {local?'организации.':'клуба.'}
              </p>
              <div className="dialog-actions">
                <button
                  type="button"
                  className="text-action"
                  onClick={() => (kind === 'visit' ? select(null) : advance('options'))}
                >
                  <Icon name="back" />
                  Назад
                </button>
                <Copy key={channel} content={message} target="draft-text" />
              </div>
              {!message.trim() && <p role="status">Введите текст, чтобы его скопировать.</p>}
              <p className="focus-note">{local?'Ничего не отправлено. Это редактируемый черновик.':site.contact.reminder}</p>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
