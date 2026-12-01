import { DOMWrapper, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.vue';

describe('add-to-cart notifications', () => {
  let wrapper;
  const toast = () => new DOMWrapper(document.querySelector('.notification-toast'));

  beforeEach(async () => {
    vi.useFakeTimers();
    wrapper = mount(App, { attachTo: document.body });
    await vi.advanceTimersByTimeAsync(1500);
  });

  afterEach(() => {
    wrapper.unmount();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('announces the added product without stealing focus and expires after four seconds', async () => {
    const add = wrapper.find('.add-to-cart-btn');
    add.element.focus();
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(document.querySelector('.notification-region').getAttribute('role')).toBe('status');
    await add.trigger('click');
    expect(toast().text()).toContain(wrapper.find('.product-title').text());
    expect(wrapper.find('#cartCount').text()).toBe('1');
    expect(document.activeElement).toBe(add.element);
    await vi.advanceTimersByTimeAsync(3999);
    expect(document.querySelector('.notification-toast')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(wrapper.find('#cartCount').text()).toBe('1');
  });

  it('replaces the previous message and prevents its timer from hiding the new one', async () => {
    const products = wrapper.findAll('.product-card');
    await products[0].find('button').trigger('click');
    await vi.advanceTimersByTimeAsync(3000);
    await products[1].find('button').trigger('click');
    expect(document.querySelectorAll('.notification-toast')).toHaveLength(1);
    expect(toast().text()).toContain(products[1].find('.product-title').text());
    expect(toast().text()).not.toContain(products[0].find('.product-title').text());
    await vi.advanceTimersByTimeAsync(1000);
    expect(document.querySelector('.notification-toast')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(3000);
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(wrapper.find('#cartCount').text()).toBe('2');
  });

  it('handles rapid repeated additions of the same product and restarts the notification', async () => {
    const add = wrapper.find('.add-to-cart-btn');
    await add.trigger('click');
    const previousToast = toast().element;
    await vi.advanceTimersByTimeAsync(3000);
    for (let index = 0; index < 5; index += 1) add.element.click();
    await nextTick();
    expect(document.querySelectorAll('.notification-toast')).toHaveLength(1);
    expect(toast().element).not.toBe(previousToast);
    expect(wrapper.find('#cartCount').text()).toBe('6');
    await vi.advanceTimersByTimeAsync(1000);
    expect(document.querySelector('.notification-toast')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(3000);
    expect(document.querySelector('.notification-toast')).toBeNull();
  });

  it('dismisses manually without closing the cart or disrupting the next notification', async () => {
    const add = wrapper.find('.add-to-cart-btn');
    await add.trigger('click');
    await wrapper.find('.cart-icon').trigger('click');
    await vi.advanceTimersByTimeAsync(2000);
    await toast().find('button').trigger('click');
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(wrapper.find('#cartSidebar').classes()).toContain('open');
    expect(wrapper.find('#cartCount').text()).toBe('1');
    await add.trigger('click');
    await vi.advanceTimersByTimeAsync(2000);
    expect(document.querySelector('.notification-toast')).not.toBeNull();
  });

  it('does not notify when a modal blocks adding a product', async () => {
    const add = wrapper.find('.add-to-cart-btn');
    await add.trigger('click');
    await toast().find('button').trigger('click');
    await wrapper.find('.cart-icon').trigger('click');
    await wrapper.find('.checkout-btn').trigger('click');
    // Synthetic click bypasses native modal inertness to check the application guard.
    await add.trigger('click');
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(wrapper.find('#cartCount').text()).toBe('1');
  });

  it('does not show success when the quantity limit prevents adding', async () => {
    const add = wrapper.find('.add-to-cart-btn');
    await add.trigger('click');
    await wrapper.find('.quantity-input').setValue(String(Number.MAX_SAFE_INTEGER));
    await toast().find('button').trigger('click');
    await add.trigger('click');
    expect(document.querySelector('.notification-toast')).toBeNull();
    expect(wrapper.find('#cartCount').text()).toBe(String(Number.MAX_SAFE_INTEGER));
  });

  it('clears the pending notification timer and teleported content on unmount', async () => {
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    const cancelTimer = vi.spyOn(globalThis, 'clearTimeout');
    await wrapper.find('.add-to-cart-btn').trigger('click');
    const notificationCall = schedule.mock.calls.findIndex(([, delay]) => delay === 4000);
    expect(notificationCall).toBeGreaterThanOrEqual(0);
    const timer = schedule.mock.results[notificationCall].value;
    wrapper.unmount();
    expect(cancelTimer).toHaveBeenCalledWith(timer);
    expect(document.querySelector('.notification-region')).toBeNull();
  });
});
