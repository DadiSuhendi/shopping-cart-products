import { mount } from '@vue/test-utils';
import { defineComponent, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import QuantityInput from '../src/components/QuantityInput.vue';
import { useCart } from '../src/composables/useCart';

describe('cart quantity integration', () => {
  let wrapper;

  beforeEach(async () => {
    vi.useFakeTimers();
    wrapper = mount(App, { attachTo: document.body });
    await vi.advanceTimersByTimeAsync(1500);
    await wrapper.find('.add-to-cart-btn').trigger('click');
    await wrapper.find('.cart-icon').trigger('click');
  });

  afterEach(() => {
    wrapper.unmount();
    vi.useRealTimers();
  });

  it('accepts bulk quantities and updates the existing row and totals', async () => {
    const input = wrapper.find('.quantity-input');
    const originalNode = input.element;
    await input.setValue('5');
    expect(wrapper.find('#totalPrice').text()).toBe(String(2999 * 5));
    await input.setValue('12');
    expect(wrapper.find('#totalPrice').text()).toBe(String(2999 * 12));
    expect(wrapper.find('#cartCount').text()).toBe('12');
    expect(wrapper.find('.quantity-input').element).toBe(originalNode);
  });

  it('handles rapid repeated plus and minus clicks without losing updates', async () => {
    const [minus, plus] = wrapper.findAll('.quantity-btn');
    for (let count = 0; count < 10; count += 1) plus.element.click();
    await nextTick();
    expect(wrapper.find('.quantity-input').element.value).toBe('11');
    for (let count = 0; count < 5; count += 1) minus.element.click();
    await nextTick();
    expect(wrapper.find('.quantity-input').element.value).toBe('6');
    expect(wrapper.find('#totalPrice').text()).toBe(String(2999 * 6));
  });

  it.each(['', '-2', '2.5', '9007199254740992', 'abc'])(
    'restores the previous quantity for invalid input %j', async (value) => {
      const input = wrapper.find('.quantity-input');
      await input.setValue('5');
      await input.setValue(value);
      await input.trigger('blur');
      expect(input.element.value).toBe('5');
      expect(wrapper.find('#cartCount').text()).toBe('5');
    },
  );

  it('keeps an empty draft until Enter or blur commits the input', async () => {
    const input = wrapper.find('.quantity-input');
    input.element.value = '';
    await input.trigger('input');
    expect(wrapper.findAll('.cart-item')).toHaveLength(1);
    expect(wrapper.find('#cartCount').text()).toBe('1');
    input.element.value = '15';
    await input.trigger('input');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.find('#cartCount').text()).toBe('15');
  });

  it('adds the same product to its existing row and keeps other rows independent', async () => {
    await wrapper.find('.quantity-input').setValue('5');
    const products = wrapper.findAll('.add-to-cart-btn');
    await products[0].trigger('click');
    await products[1].trigger('click');
    const inputs = wrapper.findAll('.quantity-input');
    expect(inputs).toHaveLength(2);
    expect(inputs[0].element.value).toBe('6');
    expect(inputs[1].element.value).toBe('1');
    expect(wrapper.find('#totalPrice').text()).toBe(String(2999 * 6 + 8999));
    await inputs[1].setValue('3');
    expect(inputs[0].element.value).toBe('6');
    expect(wrapper.find('#totalPrice').text()).toBe(String(2999 * 6 + 8999 * 3));
  });

  it('confirms removal at zero and can add the product again', async () => {
    await wrapper.find('.quantity-input').setValue('0');
    expect(wrapper.findAll('.cart-item')).toHaveLength(1);
    document.querySelector('.dialog-confirm').click();
    await nextTick();
    expect(wrapper.findAll('.cart-item')).toHaveLength(0);
    expect(wrapper.find('#totalPrice').text()).toBe('0');
    expect(wrapper.find('#cartCount').text()).toBe('0');
    await wrapper.find('.add-to-cart-btn').trigger('click');
    expect(wrapper.find('.quantity-input').element.value).toBe('1');
    await wrapper.find('.quantity-btn').trigger('click');
    document.querySelector('.dialog-confirm').click();
    await nextTick();
    expect(wrapper.findAll('.cart-item')).toHaveLength(0);
  });
});

it('supports reusable quantity controls with a custom increment and boundaries', async () => {
  const wrapper = mount(defineComponent({
    components: { QuantityInput },
    setup: () => ({ quantity: ref(5) }),
    template: '<QuantityInput v-model="quantity" :min="5" :max="15" :step="5" />',
  }));
  const [minus, plus] = wrapper.findAll('button');
  expect(minus.element.disabled).toBe(true);
  await plus.trigger('click');
  expect(wrapper.find('input').element.value).toBe('10');
  await plus.trigger('click');
  expect(wrapper.find('input').element.value).toBe('15');
  expect(plus.element.disabled).toBe(true);
  await minus.trigger('click');
  expect(wrapper.find('input').element.value).toBe('10');
  wrapper.unmount();
});

it('rejects invalid quantities at the cart state boundary', () => {
  const cart = useCart();
  cart.addItem({ id: 1, name: 'Product', price: 100 });
  for (const invalid of [-1, 1.5, NaN, Infinity, '5', Number.MAX_SAFE_INTEGER + 1]) {
    cart.setQuantity(1, invalid);
    expect(cart.items.value[0].quantity).toBe(1);
  }
  cart.setQuantity(999, 5);
  expect(cart.items.value).toHaveLength(1);
});
