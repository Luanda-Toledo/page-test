import { afterEach, expect } from 'vitest';
import { contrastesDeTexto } from '../pruebas/pantalla';

interface Informe {
  type: string;
  result: { incomplete?: { id: string; nodes: { target: unknown[] }[] }[] };
}

// axe saltea los textos deshabilitados y deja "incompleto" lo que no sabe medir, sin fallar.
// Por eso, después de cada ejemplo se mide el contraste de todos sus textos en la pantalla.
afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') return;
  // Al lado del ejemplo, Storybook deja escondidas sus propias pantallas de carga y de error.
  const raiz = document.querySelector('body > div:not(.sb-wrapper)');
  if (!raiz) throw new Error('No se encontró el ejemplo');
  const informes = (task.meta as { reports?: Informe[] }).reports ?? [];
  expect(informes.map((i) => i.type), 'axe tiene que haber corrido').toContain('a11y');

  const medidos = await contrastesDeTexto(raiz);
  expect(medidos.filter((t) => t.razon < 4.5).map((t) => `${t.texto}: ${t.razon.toFixed(2)}`), 'textos por debajo de 4,5; 0 es que alguna letra no se ve').toEqual([]);

  const dudosos = informes.flatMap((i) => i.result.incomplete ?? []).filter((r) => r.id === 'color-contrast').flatMap((r) => r.nodes);
  const sinMedir = dudosos.map((n) => String(n.target[0])).filter((s) => !medidos.some((t) => t.elemento.matches(s) || t.elemento.closest(s)));
  expect(sinMedir, 'axe no supo medirlos y la captura tampoco').toEqual([]);

  // Las pruebas piden menos animaciones: no tiene que moverse nada.
  expect(document.getAnimations().filter((a) => raiz.contains((a.effect as KeyframeEffect).target))).toEqual([]);
});
