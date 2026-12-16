import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTip, splitBill } from '../src/tip.js';

const invalidos = [
  ['NaN', NaN],
  ['Infinity', Infinity],
  ['-Infinity', -Infinity],
  ['string', '10'],
  ['null', null],
  ['undefined', undefined],
];

describe('calculateTip', () => {
  it('calcula casos normais', () => {
    assert.strictEqual(calculateTip(100, 10), 10);
    assert.strictEqual(calculateTip(50, 15), 7.5);
    assert.strictEqual(calculateTip(0, 10), 0);
    assert.strictEqual(calculateTip(100, 0), 0);
    assert.strictEqual(calculateTip(100, 100), 100);
  });

  it('arredonda para 2 casas', () => {
    // 33.33 * 15 / 100 = 4.9995 (conferido à mão) -> 5
    assert.strictEqual(calculateTip(33.33, 15), 5);
    // 10.05 * 10 / 100 = 1.005 -> meio para cima = 1.01
    assert.strictEqual(calculateTip(10.05, 10), 1.01);
    // 100.5 * 1 / 100 = 1.005 -> 1.01
    assert.strictEqual(calculateTip(100.5, 1), 1.01);
  });

  it('não gera NaN com resultado minúsculo (notação exponencial)', () => {
    assert.strictEqual(calculateTip(0.00001, 0.01), 0);
  });

  it('não gera NaN com valor enorme', () => {
    assert.ok(Number.isFinite(calculateTip(1e21, 10)));
  });

  it('normaliza -0 para 0', () => {
    assert.strictEqual(calculateTip(-0, 10), 0);
  });

  it('aceita os limites 0 e 100 de percent', () => {
    assert.doesNotThrow(() => calculateTip(10, 0));
    assert.doesNotThrow(() => calculateTip(10, 100));
  });

  it('rejeita amount negativo', () => {
    assert.throws(() => calculateTip(-1, 10), {
      name: 'RangeError',
      message: /amount/,
    });
  });

  it('rejeita percent fora de 0–100', () => {
    for (const p of [-1, 100.01]) {
      assert.throws(() => calculateTip(10, p), {
        name: 'RangeError',
        message: /percent/,
      });
    }
  });

  for (const [rotulo, v] of invalidos) {
    it(`rejeita amount ${rotulo}`, () => {
      assert.throws(() => calculateTip(v, 10), {
        name: 'TypeError',
        message: /amount/,
      });
    });
    it(`rejeita percent ${rotulo}`, () => {
      assert.throws(() => calculateTip(10, v), {
        name: 'TypeError',
        message: /percent/,
      });
    });
  }

  it('erros são instância de Error', () => {
    assert.throws(() => calculateTip(-1, 10), Error);
    assert.throws(() => calculateTip('1', 10), Error);
  });
});

describe('splitBill', () => {
  it('calcula casos normais', () => {
    assert.strictEqual(splitBill(100, 4), 25);
    assert.strictEqual(splitBill(100, 3), 33.33);
    assert.strictEqual(splitBill(0, 2), 0);
    assert.strictEqual(splitBill(10, 1), 10);
  });

  it('normaliza -0 para 0', () => {
    assert.strictEqual(splitBill(-0, 2), 0);
  });

  it('não gera NaN com muitas pessoas', () => {
    assert.strictEqual(splitBill(1, 1e6), 0);
  });

  it('rejeita total negativo', () => {
    assert.throws(() => splitBill(-1, 2), {
      name: 'RangeError',
      message: /total/,
    });
  });

  it('rejeita people < 1 ou não inteiro', () => {
    for (const p of [0, -2, 2.5]) {
      assert.throws(() => splitBill(10, p), {
        name: 'RangeError',
        message: /people/,
      });
    }
  });

  for (const [rotulo, v] of invalidos) {
    it(`rejeita total ${rotulo}`, () => {
      assert.throws(() => splitBill(v, 2), {
        name: 'TypeError',
        message: /total/,
      });
    });
    it(`rejeita people ${rotulo}`, () => {
      assert.throws(() => splitBill(10, v), {
        name: 'TypeError',
        message: /people/,
      });
    });
  }
});

describe('contrato do módulo', () => {
  it('exporta exatamente calculateTip e splitBill', async () => {
    const mod = await import('../src/tip.js');
    assert.deepStrictEqual(Object.keys(mod).sort(), ['calculateTip', 'splitBill']);
  });
});
