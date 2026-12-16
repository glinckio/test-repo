/**
 * Calculadora de gorjeta e divisão de conta.
 * Módulo ESM, sem dependências.
 */

/**
 * Garante que o valor é um número finito (sem converter strings).
 * @param {unknown} valor
 * @param {string} nome nome do parâmetro, usado na mensagem de erro
 * @throws {TypeError} se não for número finito
 */
function validarNumero(valor, nome) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new TypeError(`${nome} deve ser um número finito`);
  }
}

/**
 * Arredonda para 2 casas decimais, "meio para cima" (valores não negativos),
 * usando a representação decimal mais curta do número (desloca a vírgula na
 * string), o que evita erros como 1.005 -> 1.00.
 *
 * Limites: o erro de ponto flutuante da conta anterior ao arredondamento não
 * é corrigido; números em notação exponencial (minúsculos) ou >= 1e15 usam o
 * método ingênuo Math.round(x * 100) / 100.
 * @param {number} x
 * @returns {number}
 */
function arredondar(x) {
  const s = String(x);
  // Notação exponencial ou valores >= 1e15 (onde o deslocamento da vírgula
  // geraria "1e+22e-2" = NaN) usam o método ingênuo.
  const r = s.includes('e') || Math.abs(x) >= 1e15
    ? Math.round(x * 100) / 100
    : Number(Math.round(Number(s + 'e2')) + 'e-2');
  return r + 0; // normaliza -0 para 0
}

/**
 * Calcula a gorjeta (apenas o valor da gorjeta, não o total).
 * @param {number} amount valor da conta, >= 0
 * @param {number} percent percentual da gorjeta, de 0 a 100
 * @returns {number} gorjeta arredondada para 2 casas
 * @throws {TypeError} se algum argumento não for número finito
 * @throws {RangeError} se amount < 0 ou percent fora de 0–100
 */
export function calculateTip(amount, percent) {
  validarNumero(amount, 'amount');
  validarNumero(percent, 'percent');
  if (amount < 0) throw new RangeError('amount não pode ser negativo');
  if (percent < 0 || percent > 100) {
    throw new RangeError('percent deve estar entre 0 e 100');
  }
  return arredondar((amount * percent) / 100);
}

/**
 * Divide a conta entre pessoas, devolvendo o valor por pessoa.
 * O resto de centavos não é distribuído: splitBill(100, 3) = 33.33, mas
 * 3 × 33.33 = 99.99, então 1 centavo fica de fora.
 * @param {number} total valor total, >= 0
 * @param {number} people número de pessoas, inteiro >= 1
 * @returns {number} valor por pessoa arredondado para 2 casas
 * @throws {TypeError} se algum argumento não for número finito
 * @throws {RangeError} se total < 0 ou people não for inteiro >= 1
 */
export function splitBill(total, people) {
  validarNumero(total, 'total');
  validarNumero(people, 'people');
  if (total < 0) throw new RangeError('total não pode ser negativo');
  if (!Number.isInteger(people) || people < 1) {
    throw new RangeError('people deve ser um inteiro maior ou igual a 1');
  }
  return arredondar(total / people);
}
