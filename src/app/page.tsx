"use client";

import { useEffect, useState } from "react";
import { average, dayKey, example, Journal, kept, lastDays, MAX_TARGET, parse, record, setTarget, streak } from "../lib/journal";

const STORE = "kpedo.v2";
const long = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const short = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
const one = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

export default function Page() {
  const [journal, setJournal] = useState<Journal | null>(null);
  const [today, setToday] = useState(() => new Date());
  const [draft, setDraft] = useState(10);

  useEffect(() => {
    setJournal(parse(localStorage.getItem(STORE)));
    // Bascule de journée si l'application reste ouverte après minuit.
    const t = setInterval(() => setToday((d) => (dayKey(d) === dayKey(new Date()) ? d : new Date())), 30_000);
    return () => clearInterval(t);
  }, []);

  if (!journal) return <main />;

  const save = (j: Journal) => {
    setJournal(j);
    localStorage.setItem(STORE, JSON.stringify(j));
  };
  const key = dayKey(today);
  const day = journal[key];
  const empty = Object.keys(journal).length === 0;

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(journal, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `kpedo-${key}.json` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <main>
      <header>
        <span className="brand">Kpedo</span>
        <time dateTime={key}>{long.format(today)}</time>
      </header>

      <section aria-labelledby="today">
        {!day ? (
          <form onSubmit={(e) => { e.preventDefault(); save(setTarget(journal, key, draft)); }}>
            <h1 id="today">Combien, au plus, aujourd’hui ?</h1>
            <div className="stepper">
              <button type="button" aria-label="Une de moins" onClick={() => setDraft(Math.max(0, draft - 1))}>−</button>
              <output>{draft}</output>
              <button type="button" aria-label="Une de plus" onClick={() => setDraft(Math.min(MAX_TARGET, draft + 1))}>+</button>
            </div>
            <button className="primary">Ouvrir la journée</button>
            <p className="note">Ce repère ne change plus jusqu’à demain.</p>
          </form>
        ) : (
          <>
            <h1 id="today" aria-live="polite">
              <span className={kept(day) ? "big" : "big over"}>{day.count}</span>
              <span className="of">sur {day.target}</span>
            </h1>
            <Tally count={day.count} target={day.target} />
            <p className="state">
              {day.count < day.target && `Il en reste ${day.target - day.count} avant votre repère.`}
              {day.count === day.target && "Repère atteint. La suivante le dépasse."}
              {day.count > day.target && `${day.count - day.target} au-delà du repère. Notez-les quand même, demain repart à zéro.`}
            </p>
            <button className="primary" onClick={() => save(record(journal, key, 1))}>J’en ai fumé une</button>
            <button className="link" disabled={!day.count} onClick={() => save(record(journal, key, -1))}>Annuler la dernière</button>
          </>
        )}
      </section>

      {!empty && <History journal={journal} today={today} />}

      <footer>
        <p>Vos données restent dans ce navigateur. Aucun compte, aucun envoi.</p>
        <p>
          {empty ? (
            <button className="link" onClick={() => save(example(today))}>Voir avec trois semaines d’exemple</button>
          ) : (
            <>
              <button className="link" onClick={download}>Exporter</button>
              <button className="link" onClick={() => confirm("Effacer tout le carnet ?") && save({})}>Tout effacer</button>
            </>
          )}
        </p>
        <p>
          Kpedo n’est pas un dispositif médical. En France, Tabac Info Service accompagne gratuitement l’arrêt : <a href="tel:3989">39 89</a>.
        </p>
      </footer>
    </main>
  );
}

/** Les cigarettes en traits, groupés par cinq, comme au crayon. */
function Tally({ count, target }: { count: number; target: number }) {
  const total = Math.max(count, target);
  const groups = Array.from({ length: Math.ceil(total / 5) }, (_, g) => g * 5);
  return (
    <div className="tally" role="img" aria-label={`${count} cigarettes notées pour un repère de ${target}`}>
      {groups.map((start) => (
        <svg key={start} viewBox="0 0 46 40" width="46" height="40">
          {Array.from({ length: Math.min(5, total - start) }, (_, i) => {
            const n = start + i;
            const cls = n >= count ? "todo" : n >= target ? "extra" : "done";
            const x = 7 + i * 9;
            return i < 4
              ? <line key={i} className={cls} x1={x + 1} y1="5" x2={x - 1} y2="35" />
              : <line key={i} className={cls} x1="1" y1="29" x2="43" y2="11" />;
          })}
        </svg>
      ))}
    </div>
  );
}

function History({ journal, today }: { journal: Journal; today: Date }) {
  const days = lastDays(journal, today, 21);
  const max = Math.max(5, ...days.map((d) => Math.max(d.day?.count ?? 0, d.day?.target ?? 0)));
  const week = average(journal, today, 7);
  const H = 120;
  return (
    <section aria-labelledby="history">
      <h2 id="history">Trois dernières semaines</h2>
      <dl>
        <div><dt>Moyenne sur 7 jours</dt><dd>{week === null ? "–" : one.format(week)}</dd></div>
        <div><dt>Jours tenus d’affilée</dt><dd>{streak(journal, today)}</dd></div>
      </dl>
      <svg className="chart" viewBox={`0 0 420 ${H}`} role="img" aria-label="Cigarettes par jour comparées au repère">
        {days.map(({ key, date, day }, i) => {
          if (!day) return <circle key={key} className="gap" cx={i * 20 + 8} cy={H - 3} r="1.5" />;
          const h = (day.count / max) * (H - 8);
          const t = H - (day.target / max) * (H - 8);
          return (
            <g key={key}>
              <title>{`${short.format(date)} : ${day.count} pour un repère de ${day.target}`}</title>
              <rect className={kept(day) ? "done" : "extra"} x={i * 20 + 3} y={H - h} width="10" height={h} />
              <line className="mark" x1={i * 20} x2={i * 20 + 16} y1={t} y2={t} />
            </g>
          );
        })}
      </svg>
      <p className="axis"><span>{short.format(days[0].date)}</span><span>trait : repère du jour</span><span>{short.format(today)}</span></p>
    </section>
  );
}
