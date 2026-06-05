module PositionCalculator exposing
    ( Direction(..)
    , Position
    , calculate
    , stopLossPerUnitLoss
    , stopLossTotalLoss
    , total
    , totalTolerableRiskPerTrade
    , unitsToBuy
    )

{-| An Elm port of the JavaScript `index.js` position-sizing calculator.

It computes how many units to buy for a trade given a fixed percentage of
capital that you are willing to risk, mirroring the behaviour (and the
two-decimal string formatting) of the original library.

@docs Direction, Position
@docs calculate
@docs unitsToBuy, total, totalTolerableRiskPerTrade, stopLossPerUnitLoss, stopLossTotalLoss

-}


{-| Whether the position is going long or short. -}
type Direction
    = Long
    | Short


{-| A validated position. Build one with [`calculate`](#calculate) rather than
constructing the record directly, so the invariants are guaranteed.
-}
type alias Position =
    { capital : Float
    , tolerableRiskInPercentOfCapital : Float
    , pricePerUnit : Float
    , stopLossPricePerUnit : Float
    , direction : Direction
    }


{-| Validate the inputs and build a [`Position`](#Position).

Returns `Err` with a human-readable message when an input is invalid, matching
the error messages thrown by the original JavaScript.

    calculate 10000 2 "long" 25 24
        |> Result.map unitsToBuy
    --> Ok 200

-}
calculate : Float -> Float -> String -> Float -> Float -> Result String Position
calculate capital tolerableRisk direction pricePerUnit stopLossPricePerUnit =
    parseDirection direction
        |> Result.andThen
            (\dir ->
                Result.map4
                    (\cap risk ppu slppu ->
                        { capital = cap
                        , tolerableRiskInPercentOfCapital = risk
                        , pricePerUnit = ppu
                        , stopLossPricePerUnit = slppu
                        , direction = dir
                        }
                    )
                    (positiveSignum capital)
                    (validTolerableRisk tolerableRisk)
                    (positiveSignum pricePerUnit)
                    (positiveSignum stopLossPricePerUnit)
                    |> Result.andThen validateStopLoss
            )



-- VALIDATION


parseDirection : String -> Result String Direction
parseDirection direction =
    if String.isEmpty direction then
        Err "direction must not be falsey"

    else
        case String.toLower direction of
            "long" ->
                Ok Long

            "short" ->
                Ok Short

            _ ->
                Err "direction must be either long or short"


positiveSignum : Float -> Result String Float
positiveSignum n =
    if isNaN n || isInfinite n || n <= 0 then
        Err "All numbers must have positive signum"

    else
        Ok n


validTolerableRisk : Float -> Result String Float
validTolerableRisk n =
    positiveSignum n
        |> Result.andThen
            (\v ->
                if v < 100 then
                    Ok v

                else
                    Err "Tolerable risk in percent of capital per trade must be less than 100"
            )


validateStopLoss : Position -> Result String Position
validateStopLoss position =
    case position.direction of
        Long ->
            if position.pricePerUnit <= position.stopLossPricePerUnit then
                Err "Stop loss price per unit must be lower than price per unit when long"

            else
                Ok position

        Short ->
            if position.pricePerUnit >= position.stopLossPricePerUnit then
                Err "Stop loss price per unit must be higher than price per unit when short"

            else
                Ok position



-- CALCULATIONS


{-| The total amount of capital you are willing to risk on this trade,
formatted to two decimals (e.g. `"200.00"`).
-}
totalTolerableRiskPerTrade : Position -> String
totalTolerableRiskPerTrade position =
    toFixed2 (totalTolerableRiskValue position)


{-| The loss per unit if the stop loss is hit, formatted to two decimals. -}
stopLossPerUnitLoss : Position -> String
stopLossPerUnitLoss position =
    toFixed2 (stopLossPerUnitLossValue position)


{-| The number of whole units to buy. Returns `0` when the position would
exceed the available capital.
-}
unitsToBuy : Position -> Int
unitsToBuy position =
    let
        result =
            floor (totalTolerableRiskValue position / stopLossPerUnitLossValue position)
    in
    if position.capital <= toFloat result * position.pricePerUnit then
        0

    else
        result


{-| The total loss if the stop loss is hit, formatted to two decimals. -}
stopLossTotalLoss : Position -> String
stopLossTotalLoss position =
    toFixed2 (stopLossPerUnitLossValue position * toFloat (unitsToBuy position))


{-| The total cost of the position, formatted to two decimals. -}
total : Position -> String
total position =
    toFixed2 (toFloat (unitsToBuy position) * position.pricePerUnit)



-- INTERNAL NUMERIC HELPERS


{-| The numeric value behind [`totalTolerableRiskPerTrade`](#totalTolerableRiskPerTrade),
rounded to two decimals just like the JS `toFixed(2)` it is derived from.
-}
totalTolerableRiskValue : Position -> Float
totalTolerableRiskValue position =
    round2 (position.capital * (position.tolerableRiskInPercentOfCapital / 100))


{-| The numeric value behind [`stopLossPerUnitLoss`](#stopLossPerUnitLoss). -}
stopLossPerUnitLossValue : Position -> Float
stopLossPerUnitLossValue position =
    let
        diff =
            case position.direction of
                Long ->
                    position.pricePerUnit - position.stopLossPricePerUnit

                Short ->
                    position.stopLossPricePerUnit - position.pricePerUnit
    in
    round2 diff


{-| Round to two decimal places. -}
round2 : Float -> Float
round2 x =
    toFloat (round (x * 100)) / 100


{-| Format a number with exactly two decimal places, like JS `Number#toFixed(2)`. -}
toFixed2 : Float -> String
toFixed2 x =
    let
        scaled =
            round (x * 100)

        sign =
            if scaled < 0 then
                "-"

            else
                ""

        magnitude =
            abs scaled

        intPart =
            magnitude // 100

        fracPart =
            modBy 100 magnitude
    in
    sign
        ++ String.fromInt intPart
        ++ "."
        ++ String.padLeft 2 '0' (String.fromInt fracPart)
