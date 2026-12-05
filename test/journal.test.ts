import test from "node:test";
import assert from "node:assert/strict";
import { addDays, average, dayKey, example, parse, record, setTarget, streak } from "../src/lib/journal.ts";

const today = new Date(2026, 11, 5, 0, 30);
const k = (n: number) => dayKey(addDays(today, n));

test("la journée suit l'heure locale", () => assert.equal(dayKey(today), "2026-12-05"));

test("le repère du jour est fixé une seule fois et borné", () => {
  const j = setTarget({}, k(0), 10);
  assert.equal(setTarget(j, k(0), 30)[k(0)].target, 10);
  assert.deepEqual(setTarget({}, k(0), 99), {});
});

test("on peut dépasser le repère et annuler, sans passer sous zéro", () => {
  let j = setTarget({}, k(0), 1);
  j = record(record(j, k(0), 1), k(0), 1);
  assert.equal(j[k(0)].count, 2);
  j = record(record(record(j, k(0), -1), k(0), -1), k(0), -1);
  assert.equal(j[k(0)].count, 0);
});

test("la série survit à une journée pas encore ouverte et s'arrête à un dépassement", () => {
  const j = { [k(-1)]: { target: 5, count: 5 }, [k(-2)]: { target: 5, count: 3 }, [k(-3)]: { target: 5, count: 9 } };
  assert.equal(streak(j, today), 2);
});

test("la moyenne ignore les jours vides", () => {
  assert.equal(average({ [k(0)]: { target: 9, count: 4 }, [k(-2)]: { target: 9, count: 8 } }, today, 7), 6);
  assert.equal(average({}, today, 7), null);
});

test("une sauvegarde abîmée est ignorée", () => {
  assert.deepEqual(parse("{oups"), {});
  assert.deepEqual(parse('{"hier":{"target":1,"count":1}}'), {});
  assert.equal(Object.keys(parse(JSON.stringify(example(today)))).length, 20);
});
