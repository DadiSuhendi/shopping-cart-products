// jsdom lacks native dialog APIs. Stub their open state for component tests;
// native focus trapping and the top-layer backdrop need a real browser.
Object.defineProperties(HTMLDialogElement.prototype, {
  showModal: {
    configurable: true,
    value() { this.setAttribute('open', ''); },
  },
  close: {
    configurable: true,
    value() { this.removeAttribute('open'); },
  },
});
