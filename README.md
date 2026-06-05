Ported from Java code found at https://github.com/androidfred/positioncalculator

## Installation
```
npm install positionsizingcalculator --save
```

## Usage
```javascript
var positionSizingCalculator = require('positionsizingcalculator');
  
var position = positionSizingCalculator.calculate(10000, //capital
                                                  2,     //tolerable risk in percent of capital
                                                  'long',//direction
                                                  25,    //unit price
                                                  24);   //desired stop loss unit price
  
positionSizingCalculator.getUnitsToBuy();
positionSizingCalculator.getTotal();
positionSizingCalculator.getTotalTolerableRiskPerTrade();
positionSizingCalculator.getStopLossPerUnitLoss();
positionSizingCalculator.getStopLossTotalLoss();
```

## Elm version

An idiomatic Elm port of the same calculation lives in
[`src/PositionCalculator.elm`](src/PositionCalculator.elm), alongside the
JavaScript implementation. Build it with the Elm compiler using the included
`elm.json`:

```
elm make
```

Instead of throwing on invalid input, `calculate` returns a
`Result String Position`, and the calculation results are exposed as plain
functions:

```elm
import PositionCalculator exposing (calculate, unitsToBuy)

PositionCalculator.calculate 10000 2 "long" 25 24
    |> Result.map unitsToBuy
--> Ok 200
```

The string helpers (`totalTolerableRiskPerTrade`, `stopLossPerUnitLoss`,
`stopLossTotalLoss`, `total`) return two-decimal strings, matching the original
`toFixed(2)` formatting.

## Tests
```
npm test
```

## Unlicense
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or distribute this software, either in source code form or as a compiled binary, for any purpose, commercial or non-commercial, and by any means.

In jurisdictions that recognize copyright laws, the author or authors of this software dedicate any and all copyright interest in the software to the public domain. We make this dedication for the benefit of the public at large and to the detriment of our heirs and successors. We intend this dedication to be an overt act of relinquishment in perpetuity of all present and future rights to this software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to http://unlicense.org