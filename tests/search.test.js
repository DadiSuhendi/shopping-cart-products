import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.vue';

describe('product search', () => {
  let wrapper;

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

  it('matches part of a product name and displays the result count', async () => {
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
    await wrapper.find('.search-input').setValue('無線');
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.findAll('.product-title').map((card) => card.text())).toEqual(['無線藍牙耳機', '無線滑鼠']);
    expect(wrapper.find('.search-results').text()).toContain('2 / 8');
  });

  it('ignores case and surrounding whitespace and restores all products for blank input', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('  uSb  ');
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.findAll('.product-card')).toHaveLength(1);
    expect(wrapper.find('.product-title').text()).toBe('USB隨身碟');
    await search.setValue('   ');
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
  });

  it('shows an empty state and clears the search while returning focus to the input', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('no-such-product');
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.findAll('.product-card')).toHaveLength(0);
    expect(wrapper.find('.search-empty').text()).toContain('no-such-product');
    expect(wrapper.find('.search-results').text()).toContain('0 / 8');
    await wrapper.find('.search-clear').trigger('click');
    expect(search.element.value).toBe('');
    expect(document.activeElement).toBe(search.element);
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
    expect(wrapper.find('.search-empty').exists()).toBe(false);
    expect(wrapper.find('.search-clear').exists()).toBe(false);
  });

  it('adds the correct filtered products and preserves the cart when the search changes', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('usb');
    await vi.advanceTimersByTimeAsync(300);
    await wrapper.find('.add-to-cart-btn').trigger('click');
    expect(wrapper.find('.cart-item-title').text()).toBe('USB隨身碟');
    expect(wrapper.find('#totalPrice').text()).toBe('599');
    await search.setValue('滑鼠');
    await vi.advanceTimersByTimeAsync(300);
    await wrapper.find('.add-to-cart-btn').trigger('click');
    expect(wrapper.findAll('.cart-item-title').map((item) => item.text())).toEqual(['USB隨身碟', '無線滑鼠']);
    await search.setValue('no-match');
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.findAll('.product-card')).toHaveLength(0);
    expect(wrapper.find('#cartCount').text()).toBe('2');
    expect(wrapper.find('#totalQuantity').text()).toBe('2');
    expect(wrapper.find('#totalPrice').text()).toBe('1498');
    await wrapper.find('.search-clear').trigger('click');
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
    expect(wrapper.findAll('.cart-item')).toHaveLength(2);
  });

  it('clears with Escape but preserves the query when Escape is used by an IME', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('無線');
    await vi.advanceTimersByTimeAsync(300);
    await search.trigger('keydown', { key: 'Escape', isComposing: true });
    expect(search.element.value).toBe('無線');
    await search.trigger('keydown', { key: 'Escape', isComposing: false });
    expect(search.element.value).toBe('');
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
  });

  it('waits 300 ms after the latest keystroke while updating the input immediately', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('無線');
    expect(search.element.value).toBe('無線');
    await vi.advanceTimersByTimeAsync(200);
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
    await search.setValue('usb');
    await vi.advanceTimersByTimeAsync(299);
    expect(wrapper.findAll('.product-card')).toHaveLength(8);
    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.findAll('.product-card')).toHaveLength(1);
    expect(wrapper.find('.product-title').text()).toBe('USB隨身碟');
  });

  it.each(['button', 'Escape', 'blank input'])(
    'clears immediately via %s and cancels a pending search', async (method) => {
      const search = wrapper.find('.search-input');
      await search.setValue('usb');
      await vi.advanceTimersByTimeAsync(300);
      expect(wrapper.findAll('.product-card')).toHaveLength(1);
      await search.setValue('無線');
      await vi.advanceTimersByTimeAsync(200);
      if (method === 'button') await wrapper.find('.search-clear').trigger('click');
      else if (method === 'Escape') await search.trigger('keydown', { key: 'Escape' });
      else await search.setValue('   ');
      expect(wrapper.findAll('.product-card')).toHaveLength(8);
      await vi.advanceTimersByTimeAsync(500);
      expect(wrapper.findAll('.product-card')).toHaveLength(8);
    },
  );

  it('keeps the empty-state message consistent with the applied query during the delay', async () => {
    const search = wrapper.find('.search-input');
    await search.setValue('missing-product');
    await vi.advanceTimersByTimeAsync(300);
    await search.setValue('usb');
    expect(wrapper.find('.search-empty').text()).toContain('missing-product');
    expect(wrapper.find('.search-empty').text()).not.toContain('usb');
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.find('.search-empty').exists()).toBe(false);
    expect(wrapper.find('.product-title').text()).toBe('USB隨身碟');
  });

  it('clears the debounce timer when the app is unmounted', async () => {
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    const cancelTimer = vi.spyOn(globalThis, 'clearTimeout');
    await wrapper.find('.search-input').setValue('usb');
    const searchCall = schedule.mock.calls.findIndex(([, delay]) => delay === 300);
    expect(searchCall).toBeGreaterThanOrEqual(0);
    const timer = schedule.mock.results[searchCall].value;
    wrapper.unmount();
    expect(cancelTimer).toHaveBeenCalledWith(timer);
  });

  it('applies a query typed before products finish loading', async () => {
    wrapper.unmount();
    wrapper = mount(App, { attachTo: document.body });
    await wrapper.find('.search-input').setValue('usb');
    expect(wrapper.find('.loading').exists()).toBe(true);
    expect(wrapper.find('.search-empty').exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1500);
    expect(wrapper.findAll('.product-card')).toHaveLength(1);
    expect(wrapper.find('.product-title').text()).toBe('USB隨身碟');
  });
});
