import { DOMWrapper, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.vue';

describe('cart confirmation dialogs', () => {
  let wrapper;
  const dialog = () => new DOMWrapper(document.querySelector('dialog'));

  beforeEach(async () => {
    vi.useFakeTimers();
    wrapper = mount(App, { attachTo: document.body });
    await vi.advanceTimersByTimeAsync(1500);
    await wrapper.find('.add-to-cart-btn').trigger('click');
    await wrapper.find('.cart-icon').trigger('click');
  });

  afterEach(() => {
    wrapper.unmount();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('shows the selected product and cancels without changing the cart', async () => {
    const remove = wrapper.find('.remove-item');
    remove.element.focus();
    await remove.trigger('click');
    expect(dialog().attributes('open')).toBeDefined();
    expect(dialog().text()).toContain(wrapper.find('.cart-item-title').text());
    expect(wrapper.findAll('.cart-item')).toHaveLength(1);
    expect(document.activeElement).toBe(dialog().find('.dialog-cancel').element);
    await dialog().find('.dialog-cancel').trigger('click');
    expect(document.querySelector('dialog')).toBeNull();
    expect(wrapper.find('.quantity-input').element.value).toBe('1');
    expect(wrapper.find('#cartSidebar').classes()).toContain('open');
    expect(document.activeElement).toBe(remove.element);
  });

  it('removes only the selected product after confirmation', async () => {
    await wrapper.findAll('.add-to-cart-btn')[1].trigger('click');
    await wrapper.find('.cart-icon').trigger('click');
    await wrapper.findAll('.remove-item')[1].trigger('click');
    await dialog().find('.dialog-confirm').trigger('click');
    expect(wrapper.findAll('.cart-item')).toHaveLength(1);
    expect(wrapper.find('#totalPrice').text()).toBe('2999');
    expect(document.querySelector('dialog')).toBeNull();
    expect(document.activeElement).toBe(wrapper.find('.close-cart').element);
  });

  it('restores the displayed quantity when removal at zero is canceled', async () => {
    const input = wrapper.find('.quantity-input');
    await input.setValue('5');
    await input.setValue('0');
    expect(wrapper.find('#cartCount').text()).toBe('5');
    await dialog().find('.dialog-cancel').trigger('click');
    expect(input.element.value).toBe('5');
    await wrapper.findAll('.quantity-btn')[1].trigger('click');
    expect(input.element.value).toBe('6');
  });

  it('cancels the native Escape request and keeps the cart open', async () => {
    await wrapper.find('.quantity-btn').trigger('click');
    await dialog().trigger('cancel');
    expect(document.querySelector('dialog')).toBeNull();
    expect(wrapper.find('.quantity-input').element.value).toBe('1');
    expect(wrapper.find('#cartSidebar').classes()).toContain('open');
  });

  it('shows the total and cancels checkout without scheduling payment', async () => {
    await wrapper.find('.quantity-input').setValue('5');
    await wrapper.find('.checkout-btn').trigger('click');
    expect(dialog().text()).toContain('14995');
    await dialog().find('.dialog-cancel').trigger('click');
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('#cartCount').text()).toBe('5');
    expect(wrapper.find('#cartSidebar').classes()).toContain('open');
  });

  it('blocks repeated checkout and background mutations until the simulation completes', async () => {
    await wrapper.find('.checkout-btn').trigger('click');
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    const confirm = dialog().find('.dialog-confirm').element;
    confirm.click();
    confirm.click();
    await nextTick();
    expect(dialog().attributes('aria-busy')).toBe('true');
    expect(dialog().find('.dialog-cancel').element.disabled).toBe(true);
    expect(dialog().find('.dialog-confirm').element.disabled).toBe(true);
    expect(schedule.mock.calls.filter(([, delay]) => delay === 2000)).toHaveLength(1);
    // Programmatic events bypass native modal inertness; state guards still apply.
    await wrapper.find('.add-to-cart-btn').trigger('click');
    await wrapper.find('.quantity-input').setValue('9');
    await dialog().trigger('cancel');
    expect(wrapper.find('#cartCount').text()).toBe('1');
    await vi.advanceTimersByTimeAsync(1999);
    expect(wrapper.findAll('.cart-item')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.findAll('.cart-item')).toHaveLength(0);
    expect(dialog().text()).toContain('結帳成功');
    expect(dialog().find('.dialog-cancel').exists()).toBe(false);
    expect(document.activeElement).toBe(dialog().find('.dialog-confirm').element);
    await dialog().find('.dialog-confirm').trigger('click');
    expect(document.querySelector('dialog')).toBeNull();
    expect(wrapper.find('#cartSidebar').classes()).not.toContain('open');
    expect(document.activeElement).toBe(wrapper.find('.cart-icon').element);
  });

  it('disables checkout when the cart becomes empty', async () => {
    await wrapper.find('.remove-item').trigger('click');
    await dialog().find('.dialog-confirm').trigger('click');
    expect(wrapper.find('.checkout-btn').element.disabled).toBe(true);
    await wrapper.find('.checkout-btn').trigger('click');
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('cleans up the modal and pending checkout timer when unmounted', async () => {
    await wrapper.find('.checkout-btn').trigger('click');
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    const cancelTimer = vi.spyOn(globalThis, 'clearTimeout');
    await dialog().find('.dialog-confirm').trigger('click');
    const checkoutCall = schedule.mock.calls.findIndex(([, delay]) => delay === 2000);
    expect(checkoutCall).toBeGreaterThanOrEqual(0);
    const checkoutTimer = schedule.mock.results[checkoutCall].value;
    wrapper.unmount();
    expect(cancelTimer).toHaveBeenCalledWith(checkoutTimer);
    expect(document.querySelector('dialog')).toBeNull();
  });
});
