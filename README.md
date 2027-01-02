# Zakat Calculator

Work out zakat on your wealth at 2.5%, checked against the gold or silver nisab, in your own currency. Type today's gold and silver price; nothing is fetched or uploaded.

**Live demo:** https://itsmefaijas.github.io/zakat-calculator/

## Features

- Nisab by silver (595 g) or gold (85 g), or the older 612.36 g / 87.48 g weights
- Cash, bank, gold by karat (24, 22, 21, 18), silver, shares, business stock, money owed to you, other assets
- Deducts debts and bills due now
- RO (Omani rial), AED, SAR, QAR, BHD, KWD, USD with the right decimals
- Prices per gram, tola, troy ounce or kilo
- Add several gold pieces, each with its own karat
- Shows the other nisab for comparison
- Your zakat date: next date about one lunar year later, with a calendar reminder (.ics)
- Zakat given: log payments, see what is left to give, download CSV
- Copy a summary, breakdown table and print layout; saved on your device

## Use it in code

```js
const Z = require('./zakat.js');
Z.calculate({ cash: 5000, debts: 1000, silverPrice: 0.4, nisabBasis: 'silver', decimals: 3 });
// { net: 4000, nisab: 238, due: true, zakat: 100, ... }
```

## Run locally

Open `index.html`. Tests: `node --test` (Node 18+).

## Note

Scholars differ on details such as jewellery in regular use, pensions and long-term debts. This tool only does the arithmetic; ask a scholar you trust about your own case.

## License

MIT © Faijas · AutoTechServe
