# Product requirements and design

People evaluating a major life decision need to see the financial trade-offs between their current path and an alternative. A successful first session ends with the person understanding the estimated difference, the first month the alternative catches up if any, and which assumptions drive the comparison.

| Simulator | Baseline and alternative | Primary output |
| --- | --- | --- |
| Career change | Current salary vs. new salary after a pay gap and training cost | Cumulative net earnings |
| Relocation | Current vs. destination take-home pay minus spending and one-time move costs | Cumulative cash savings |
| Rent vs. buy | Invest buyer cash and recurring savings vs. owner equity net of sale costs and invested recurring savings | Estimated wealth after liquidation |

## v0.1 acceptance

- Users can open each simulator without signup and edit every listed assumption.
- Both paths recompute on edit for a shared 1–30 year horizon. Each calculator retains its in-tab draft when switching tools. Reset restores example inputs for the active calculator and a five-year horizon.
- The results identify the leading path, dollar difference, both totals and first catch-up. A month slider exposes values for the chart's entire range. Invalid entries suppress results and explain the first error.
- Assumptions are explicitly documented in each tool. The examples are generic U.S. values. Inputs are manually supplied with no real-time rate, equivalent salary or city lookups.
- No financial data leaves the tab in the default UI. Accounts, saved history, API-fed assumptions, subscriptions and personalized recommendations are deferred.

## Design system

The private brand uses a star mark and forest-green header with a restrained mint projection panel. Georgia display type and a system sans-serif keep the offline experience self-contained. Green and slate series use visible text labels, and the chart has a keyboard-operable numerical readout. The wide layout places assumptions to the left and results to the right. A narrow layout stacks those sections and preserves their reading order. The interface starts with plausible example values so users can immediately see which numbers change the result.

## Private testing prompt

Enter a plausible offer, move budget or house price. Change one assumption until the projected lead changes. Ask the tester to explain what each path measures, find the catch-up month and read a specific point on the graph. Record friction or confusion without retaining the dollar amounts they entered.
