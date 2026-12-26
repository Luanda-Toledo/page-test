import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Cabecera } from './Cabecera';

it('tiene el logo con enlace al inicio, el menú con nombre y marca la página actual', async () => {
  await render(
    <Cabecera
      inicio={{ href: '/', etiqueta: 'Infotest, inicio' }}
      menu="Principal"
      enlaces={[{ texto: 'Cuestionarios', href: '/cuestionarios', actual: true }, { texto: 'Material', href: '/material' }]}
    />,
  );
  await expect.element(page.getByRole('banner')).toBeVisible();
  await expect.element(page.getByRole('link', { name: 'Infotest, inicio', exact: true })).toHaveAttribute('href', '/');
  const menu = page.getByRole('navigation', { name: 'Principal' });
  await expect.element(menu.getByRole('link', { name: 'Cuestionarios' })).toHaveAttribute('aria-current', 'page');
  await expect.element(menu.getByRole('link', { name: 'Material' })).not.toHaveAttribute('aria-current');
});
