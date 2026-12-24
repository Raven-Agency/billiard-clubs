import {contextFor} from './context-copy';
import type { ReactNode } from 'react';
import {
  site,
  assemble,
  capacities,
  hasSamples,
  isMixed,
  type Item,
  type Link,
  type Format,
  type Match,
  type Review,
  type Question,
  type Place,
} from './catalog';
import { rub, type Rate } from './rules';
import type { Demo } from './demo';
import { records } from './demo';
import { Curtain } from './curtain';
import { Projection } from './performance';
import { ClientSkin } from './skin';
import { Ask, Menu } from './actions';
import { Brand, Sign, HeroArt, Dusk, Macro, Shot, Rack } from './layers';
import { Stories, Gallery } from './stories';
import { Icon } from './icons';
import { Inquiry } from './inquiry';

function More<T extends Item>({
  items,
  capacity,
  label,
  render,
  group,
}: {
  items: T[];
  capacity: number;
  label: string;
  render: (item: T) => ReactNode;
  group: string;
}) {
  if (items.length <= capacity) return null;
  return (
    <details className={'extra more-' + group}>
      <summary>
        <span className="closed-label">{label}</span>
        <span className="opened-label">{site.more}</span>
        <Icon name="more" />
        <Icon name="less" />
      </summary>
      <div className={'rest ' + group}>{items.slice(capacity).map(render)}</div>
    </details>
  );
}
function Note({ items, children }: { items: readonly Item[]; children?: ReactNode }) {
  return hasSamples(items) ? (
    <p className="note">
      {isMixed(items) ? 'Помеченные примеры не подтверждены клубом.' : (children ?? site.demo)}
    </p>
  ) : null;
}
function Flag({ item, mixed }: { item: Item; mixed: boolean }) {
  return mixed && item.source === 'illustrative' ? <small>Пример</small> : null;
}
function Header({ items,demo }: { items: Link[];demo?:Demo }) {
  return (
    <header
      id="club-header"
      className={
        'bounds ' +
        (items.slice(0, 4).some((x) => x.label.length > 12)
          ? 'many-links'
          : items.length > 4
            ? 'extra-links'
            : '')
      }
    >
      <Brand name={demo?.brand} logo={demo?.logo} />
      <Menu items={items} />
      <Ask>{contextFor(demo?.mode)?.action ?? ((demo?.mode==='ticket'||demo?.mode==='amenity')?'Узнать о визите':demo?.mode==='school'?'Спросить о занятии':site.action)}</Ask>
    </header>
  );
}
function Games({ formats,demo }: { formats: Format[]; demo?:Demo }) {
  const many = formats.slice(0, 4).some((x) => x.label.length > 12 || x.detail.length > 38);
  const render = (x: Format) => {
    const visuals = (
      <>
        <Icon name={x.icon} className="game-symbol" />
        <span className="game-title">{x.label}</span>
        <span className="game-desc">{x.detail}</span>
        <Flag item={x} mixed={!!demo || isMixed(formats)} />
      </>
    );
    return (
      <div key={x.id} data-id={x.id}>
        {x.target ? (
          <a className="game-choice" href={'#' + x.target}>
            {visuals}
          </a>
        ) : (
          <Ask look="game-choice" spec={x.ask ?? { kind: 'table', context: x.label }}>
            {visuals}
          </Ask>
        )}
      </div>
    );
  };
  return (
    <section id="games" tabIndex={-1} className={many ? 'many-games' : ''} aria-labelledby="formats-title">
      <div className="game-scene">
        <Macro />
        <div className="game-title-box">
          <p className="tag">Игра</p>
          <h2 id="formats-title">
            <Sign name="title-formats">{site.formats}</Sign>
          </h2>
        </div>
        <div className="format-list">{formats.slice(0, capacities.formats).map(render)}</div>
      </div>
      <More
        items={formats}
        capacity={capacities.formats}
        label="Все форматы"
        group="format-list"
        render={render}
      />
      <Note items={formats}>{site.formatsNote}</Note>
    </section>
  );
}
function Rates({ items,demo }: { items: Rate[];demo?:Demo }) {
  const draw = (item: Rate) => (
    <div
      id={'rate-' + item.id}
      tabIndex={-1}
      data-id={item.id}
      className={item.title.length > 15 || (item.rubles ?? 0) > 99999 ? 'rate long' : 'rate'}
      key={item.id}
    >
      <h3>
        {item.title}
        <Flag item={item} mixed={!!demo || isMixed(items)} />
      </h3>
      <p>
        {item.rubles ? (
          <>
            <b>{rub(item.rubles * 100)}</b> <span>за стол в час</span>
          </>
        ) : (
          (item.caption ?? 'По запросу')
        )}
      </p>
      <Ask look="text-action" spec={{ kind: 'table', rate: item.id }} label={'Выбрать: ' + item.title}>
        Выбрать
      </Ask>
    </div>
  );
  const pool = items.find((r) => r.id === 'pool');
  return (
    <section className="bounds breathing rates" id="rates" aria-labelledby="rates-title">
      <div className="intro">
        <p className="tag">Цены</p>
        <h2 id="rates-title">{contextFor(demo?.mode)?.conditions ?? ((demo?.mode==='ticket'||demo?.mode==='amenity')?'Как оплачивается посещение?':demo?.mode==='school'?'Сколько стоит занятие?':site.headings.rates)}</h2>
      </div>
      <div className="rate-list">
        {items.slice(0, capacities.rates).map(draw)}
        <More
          items={items}
          capacity={capacities.rates}
          label="Все тарифы"
          group="rates-extra"
          render={draw}
        />
        {demo ? <p>{demo.calc ?? contextFor(demo.mode)?.calculation ?? (demo.mode==='amenity' ? 'Планируете визит на два часа? Спросите администратора отдельно об условиях сауны и игровой комнаты; умножать стоимость сауны на время игры нельзя.' : demo.mode==='ticket'
          ? 'Один сеанс длится час. Если очереди нет, уточните у инструктора, можно ли продлить игру без отдельной почасовой оплаты.'
          : demo.mode==='school'
          ? 'Пример бюджета: два занятия по условным 1 000 ₽ — 2 000 ₽. Это учебные числа, не расценки школы.'
          : pool?.rubles && pool.source==='verified'
          ? 'Пример: два часа за столом для пула по '+rub(pool.rubles*100)+' в час — '+rub(pool.rubles*200)+'. Подтвердите тариф на выбранное время.'
          : demo.id==='1122'
          ? 'Два часа в пределах одного периода: 1 100 ₽ при тарифе 550 ₽/ч или 1 300 ₽ при 650 ₽/ч.'
          : (demo.id==='1003'||demo.id==='1128')
          ? 'Ориентир на два часа: от 1 000 до 1 400 ₽ при диапазоне 500–700 ₽ за час. Уточните конкретный тариф.'
          : 'Пример расчёта: один стол × два часа × условные 800 ₽ = 1 600 ₽. Это учебная ставка, не предложение организации.')}</p>
          : pool?.rubles && pool.source === 'illustrative' ? (<p>Один стол для пула на два часа: {rub(pool.rubles * 200)}.</p>) : null}
        {demo?.rateNote && <p className="note">{demo.rateNote}</p>}
        <Note items={items}>{demo ? "Помеченные суммы приведены для примера расчёта и не являются тарифами организации." : undefined}</Note>
      </div>
    </section>
  );
}
function Events({ items,demo }: { items: Match[];demo?:Demo }) {
  const row = (x: Match) => (
    <div key={x.id} data-id={x.id} className="event">
      <h3>
        {x.title}
        <Flag item={x} mixed={!!demo || isMixed(items)} />
      </h3>
      <p>{x.desc}</p>
      <Ask look="round" spec={{ kind: x.kind, context: x.source === 'verified' ? x.title : undefined }}>
        {x.action}
      </Ask>
    </div>
  );
  return (
    <section id="tournaments" className="breathing meet" aria-labelledby="event-title">
      <div className="rack-stage" aria-hidden="true">
        <Rack />
      </div>
      <div className="bounds">
        <div className="intro">
          <p className="tag">{contextFor(demo?.mode)?'Сценарии':'Турниры'}</p>
          <h2 id="event-title">{contextFor(demo?.mode)?'Какой сценарий вам ближе?':site.headings.events}</h2>
        </div>
        <div className="event-list">{items.slice(0, capacities.events).map(row)}</div>
        <More
          items={items}
          capacity={capacities.events}
          label="Все события"
          group="event-list"
          render={row}
        />
        <Note items={items}>{contextFor(demo?.mode)?'Иллюстративные сценарии, не события организации.':'Примеры форматов, не расписание турниров.'}</Note>
      </div>
    </section>
  );
}
function Voices({ items,demo }: { items: Review[];demo?:Demo }) {
  const row = (x: Review) => (
    <blockquote key={x.id} data-id={x.id}>
      <p>«{x.body}»</p>
      {x.source === 'illustrative' && <small>Вымышленный пример</small>}{x.citation && <a className="note" target="_blank" rel="noreferrer" href={x.citation}>Фрагмент отзыва на Яндекс Картах</a>}
    </blockquote>
  );
  return (
    <section id="reviews" className="bounds breathing voices" aria-labelledby="review-title">
      <div className="intro">
        <p className="tag">Отзывы</p>
        <h2 id="review-title">{contextFor(demo?.mode)?'Впечатления':site.headings.reviews}</h2>
      </div>
      <div className="quotes">{items.slice(0, capacities.reviews).map(row)}</div>
      {demo && hasSamples(items) && <p className="note">{isMixed(items)?'Помеченный пример вымышлен. Другой фрагмент взят из отзыва посетителя.':'Здесь показаны вымышленные примеры отзывов, не отзывы посетителей.'}</p>}
      <More items={items} capacity={capacities.reviews} label="Все отзывы" group="quotes" render={row} />
    </section>
  );
}
function Answers({ items,demo }: { items: Question[];demo?:Demo }) {
  const row = (x: Question) => (
    <details key={x.id} data-id={x.id} className="q">
      <summary>
        <span>
          {x.question}
          <Flag item={x} mixed={!!demo || isMixed(items)} />
        </span>
        <Icon name="more" />
        <Icon name="less" />
      </summary>
      <p>{x.answer}</p>
    </details>
  );
  return (
    <section id="faq" className="bounds breathing faq" aria-labelledby="faq-title">
      <div className="intro">
        <p className="tag">Вопросы</p>
        <h2 id="faq-title">{contextFor(demo?.mode)?'Перед обращением':site.headings.faq}</h2>
      </div>
      <div className="questions">
        {items.slice(0, capacities.questions).map(row)}
        <More
          items={items}
          capacity={capacities.questions}
          label="Ещё вопросы"
          group="questions"
          render={row}
        />
        <Note items={items}>Ответы для примера. Условия уточняйте у клуба.</Note>
      </div>
    </section>
  );
}
function Steps({demo}:{demo?:Demo}) {
  return (
    <section id="how-to" className="bounds breathing steps" aria-labelledby="steps-title">
      <div className="intro">
        <p className="tag">Как договориться</p>
        <h2 id="steps-title">{contextFor(demo?.mode)?'Как подготовить вопрос?':site.headings.steps}</h2>
      </div>
      <ol>
        {(contextFor(demo?.mode)?.steps ?? site.steps).map((x, i) => (
          <li key={x}>
            {x}
            {i < site.steps.length - 1 && <Icon name="arrow" />}
          </li>
        ))}
      </ol>
      <Ask>Составить запрос</Ask>
    </section>
  );
}
function Contacts({ items,demo }: { items: Place[];demo?:Demo }) {
  const row = (x: Place) => (
    <div key={x.id} className="place" data-id={x.id}>
      <div>
        {items.length > 1 && (
          <h3>
            {x.name}
            <Flag item={x} mixed={!!demo || isMixed(items)} />
          </h3>
        )}
        {x.source === 'verified' && (
          <address>
            {[x.address, x.hours, x.telephone].filter(Boolean).map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </address>
        )}
        <p>{x.prompt}</p>
        {demo?.url && <a className="text-action" rel="noreferrer" target="_blank" href={demo.url}>Страница организации <Icon name="arrow" /></a>}
      </div>
      <Ask look="round" spec={{ kind: 'visit', context: x.source === 'verified' ? x.name : undefined }}>
        {contextFor(demo?.mode)?.action ?? 'Спросить о визите'}
      </Ask>
    </div>
  );
  return (
    <section className="bounds breathing contacts" id="contacts" aria-labelledby="contacts-title">
      <p className="tag">Контакты</p>
      <h2 id="contacts-title">{contextFor(demo?.mode)?.contact ?? site.headings.contacts}</h2>
      {items.slice(0, capacities.places).map(row)}
      <More items={items} capacity={capacities.places} label="Все залы" group="places" render={row} />
      <Note items={items}>Адрес и часы работы не подтверждены.</Note>
    </section>
  );
}
function Footer({ items,demo }: { items: Link[];demo?:Demo }) {
  const link = (x: Link) => (
    <a key={x.id} href={'#' + x.target}>
      {x.label}
    </a>
  );
  return (
    <footer id="club-footer" className="bounds">
      <Brand name={demo?.brand} logo={demo?.logo} />
      <nav aria-label="Меню в подвале">
        {items.slice(0, capacities.menu).map(link)}
        <More items={items} capacity={capacities.menu} label="Все разделы" group="links" render={link} />
      </nav>
      <a className="to-top" href="#hero">
        Наверх
        <Icon name="up" />
      </a>
      <p className="note">
        {site.footer}{' '}
        <button id="ambient-pause" className="ambient-pause" type="button" aria-pressed="false" hidden>
          Пауза движения
        </button>
      </p>
    </footer>
  );
}
export default function ClubPage({demo}:{demo?:Demo}) {
  const { menu, formats, examples, rates, photos, events, reviews, questions, places } = assemble(demo ? records(demo) : {});
  return (
    <>
      {demo && <ClientSkin demo={demo} />}
      <Curtain demo={demo} />
      <a href="#hero-title" className="skip">
        К содержанию
      </a>
      <a href="#ambient-pause" className="skip ambient-link" hidden>
        Управление движением
      </a>
      <Header items={menu} demo={demo} />
      <main>
        <section id="hero" aria-labelledby="hero-title">
          <HeroArt />
          <div className="hero-label" aria-hidden="true">
            {(demo ? demo.formats.map(x=>x.name).slice(0,3) : site.activity).map((text) => (
              <span key={text}>{text}</span>
            ))}
          </div>
          <div className="offer">
            <p className="tag">{demo?.top ?? site.top}</p>
            <h1 id="hero-title" tabIndex={-1}>
              <Sign name="title-main">{site.h1}</Sign>
            </h1>
            <p className="offer-copy">{demo?.offer ?? site.offer}</p>
            <Ask look="round">{contextFor(demo?.mode)?.action ?? ((demo?.mode==='ticket'||demo?.mode==='amenity')?'Узнать о визите':demo?.mode==='school'?'Спросить о занятии':site.action)}</Ask>
            <p className="note">{demo ? 'Демонстрация. Изображения иллюстративные.' : site.introNote}</p>
          </div>
        </section>
        <div className="book">
          <div className="lens">
            <div className="lens-air" aria-hidden="true" />
            <Games formats={formats} demo={demo} />
            <section id="group-example" tabIndex={-1} className="group" aria-labelledby="example-title">
              <div className="group-intro">
                <p className="tag">Партия</p>
                <h2 id="example-title">
                  <Sign name="title-group">{site.sample}</Sign>
                </h2>
                <p>{contextFor(demo?.mode)?'Иллюстративный пример игры, не описание площадки или предложения.':site.introGroup}</p>
              </div>
              <Stories items={examples} />
              <Shot />
            </section>
            <section id="when" tabIndex={-1} className="when" aria-labelledby="when-title">
              <Dusk />
              <div className="when-intro">
                <p className="tag">Ваша игра</p>
                <h2 id="when-title">
                  <Sign name="title-when">{site.when}</Sign>
                </h2>
              </div>
              <div className="when-action">
                <p>{contextFor(demo?.mode)?.when ?? site.next}</p>
                <Ask>{contextFor(demo?.mode)?.action ?? ((demo?.mode==='ticket'||demo?.mode==='amenity')?'Узнать о визите':demo?.mode==='school'?'Спросить о занятии':site.action)}</Ask>
              </div>
              <p className="note">{site.whenNote}</p>
            </section>
          </div>
        </div>
        <Rates items={rates} demo={demo} />
        <section id="venue" className="bounds breathing venue" aria-labelledby="venue-title">
          <div className="intro">
            <p className="tag">Зал и инвентарь</p>
            <h2 id="venue-title">{contextFor(demo?.mode)?'Игровое пространство':site.headings.venue}</h2>
          </div>
          <Gallery photos={photos} />
          {demo && <p className="note">Все три изображения — художественные иллюстрации инвентаря, не фотографии этой площадки.</p>}
        </section>
        <div className="takeover">
          <Events items={events} demo={demo} />
        </div>
        <Voices items={reviews} demo={demo} />
        <Answers items={questions} demo={demo} />
        <Steps demo={demo} />
        <Contacts items={places} demo={demo} />
      </main>
      <Footer items={menu} demo={demo} />
      <Inquiry key={demo?.key} rates={rates} business={demo?.brand} question={demo?.ask} mode={demo?.mode} />
      <Projection />
    </>
  );
}
