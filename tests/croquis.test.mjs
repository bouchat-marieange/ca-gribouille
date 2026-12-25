import test from 'node:test';
import assert from 'node:assert/strict';
import { Croquis, MAX_POINTS, MAX_TRAITS } from '../js/croquis.js';

test('un dessin ne dépasse jamais la limite de points', () => {
  const c = new Croquis(); c.appliquer(['b', '1.0', '#24222E', 9, 10, 10]);
  const lot = ['m', '1.0', ...Array.from({ length: 800 }, (_, i) => i)];
  for (let i = 0; i < 400; i++) c.appliquer(lot);
  assert.equal(c.points, MAX_POINTS); assert.equal(c.traits[0].p.length / 2, MAX_POINTS);
  c.appliquer(['b', '2.0', '#24222E', 9, 10, 10]); assert.equal(c.traits.length, 1);
  c.appliquer(['u']); assert.equal(c.points, 0);
  c.appliquer(['b', '3.0', '#24222E', 9, 10, 10]); assert.equal(c.points, 1);
});

test('ni trop de traits, ni coordonnées délirantes, ni identifiant géant', () => {
  const c = new Croquis(); for (let i = 0; i < MAX_TRAITS + 50; i++) c.appliquer(['b', `${i}.0`, '#24222E', 9, 1e9, -1e9]);
  assert.equal(c.traits.length, MAX_TRAITS); assert.deepEqual(c.traits[0].p, [2000, -1000]);
  c.appliquer(['x']); c.appliquer(['b', 'z'.repeat(5000), '#24222E', 9, 1, 1]); assert.ok(c.vide());
});

test('recharger un dessin recompte ses points', () => {
  const a = new Croquis(); a.appliquer(['b', '1.0', '#24222E', 9, 1, 1]); a.appliquer(['m', '1.0', 2, 2, 3, 3]);
  const b = new Croquis(); b.charger(a.copie()); assert.equal(b.points, 3);
});
