import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Boton } from './Boton';

it('sin dirección es un botón que no envía formularios y responde a Enter y a la barra', async () => {
  const alTocar = vi.fn();
  await render(<Boton onClick={alTocar}>Responder</Boton>);
  const boton = page.getByRole('button', { name: 'Responder', exact: true });
  await expect.element(boton).toHaveAttribute('type', 'button');
  await userEvent.tab();
  await expect.element(boton).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  expect(alTocar).toHaveBeenCalledTimes(2);
});

it('con dirección es un enlace', async () => {
  await render(<Boton href="/css" flecha="derecha">Seguir</Boton>);
  await expect.element(page.getByRole('link', { name: 'Seguir', exact: true })).toHaveAttribute('href', '/css');
});

it('deshabilitado no responde ni recibe el foco', async () => {
  const alTocar = vi.fn();
  await render(<><Boton disabled onClick={alTocar}>Responder</Boton><Boton href="/">Seguir</Boton></>);
  const boton = page.getByRole('button', { name: 'Responder' });
  await expect.element(boton).toBeDisabled();
  await boton.click({ force: true });
  await userEvent.tab();
  await expect.element(page.getByRole('link', { name: 'Seguir' })).toHaveFocus();
  expect(alTocar).not.toHaveBeenCalled();
});

it('muestra el foco del teclado en el marco, porque el recorte de las esquinas taparía el del botón', async () => {
  await render(<Boton>Responder</Boton>);
  const marco = page.getByRole('button').element().parentElement!;
  expect(getComputedStyle(marco).outlineStyle).toBe('none');
  await userEvent.tab();
  expect(getComputedStyle(marco).outlineStyle).toBe('solid');
});
