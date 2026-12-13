import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// jsdom n'implémente pas showModal ni close sur <dialog>.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  // Comme les navigateurs : Échap dans une fenêtre modale ouverte émet « cancel », puis ferme si rien ne l'empêche.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const ouverte = [...document.querySelectorAll('dialog[open]')].pop();
    if (!(ouverte instanceof HTMLDialogElement)) return;
    const annulation = new Event('cancel', { cancelable: true });
    if (ouverte.dispatchEvent(annulation)) ouverte.close();
  });
}
