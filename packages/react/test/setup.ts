import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// jsdom no implementa <dialog>.showModal(): polyfill mínimo para las pruebas.
// El comportamiento real (fondo inerte, capa superior) se verifica en el navegador.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    // Como en el navegador: el evento llega después, no durante close().
    setTimeout(() => this.dispatchEvent(new Event('close')), 0);
  };
  // Tampoco reconoce :modal; aquí todo <dialog> abierto lo está con showModal().
  const matches = Element.prototype.matches;
  HTMLDialogElement.prototype.matches = function (this: HTMLDialogElement, selector: string) {
    return selector === ':modal' ? this.hasAttribute('open') : matches.call(this, selector);
  } as typeof matches;
}

// jsdom tampoco tiene ResizeObserver (lo usa el posicionamiento de Zag).
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
