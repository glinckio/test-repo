Some text

## Calculadora de gorjeta

Módulo Node.js (ESM, sem dependências) em `src/tip.js`.

```js
import { calculateTip, splitBill } from './src/tip.js';

calculateTip(100, 10);   // 10
calculateTip(50, 15);    // 7.5
calculateTip(33.33, 15); // 5   (4,9995 arredondado)
calculateTip(10.05, 10); // 1.01 (1,005 arredonda para cima)

splitBill(100, 4);       // 25
splitBill(100, 3);       // 33.33
splitBill(10, 1);        // 10
```

- `calculateTip(amount, percent)` devolve só o valor da gorjeta (não o total).
- `splitBill(total, people)` devolve o valor por pessoa.
- Resultados são arredondados para 2 casas, "meio para cima".

### Testes

```
npm test
```

### Erros possíveis

| Erro | Condição | Mensagem |
|---|---|---|
| `TypeError` | qualquer argumento não é número finito (`NaN`, `Infinity`, string, `null`, `undefined`) | `<parâmetro> deve ser um número finito` |
| `RangeError` | `amount < 0` | `amount não pode ser negativo` |
| `RangeError` | `percent < 0` ou `percent > 100` | `percent deve estar entre 0 e 100` |
| `RangeError` | `total < 0` | `total não pode ser negativo` |
| `RangeError` | `people < 1` ou não inteiro | `people deve ser um inteiro maior ou igual a 1` |

### Limite do `splitBill`

O valor por pessoa é arredondado e o resto não é distribuído: `splitBill(100, 3)` dá `33.33`, mas
3 × 33.33 = 99.99, então 1 centavo fica de fora.
