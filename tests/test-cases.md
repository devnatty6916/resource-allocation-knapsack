# Test Cases – Resource Allocation System (0/1 Knapsack)

**Prepared by:** Seble Nigussie (Documentation and Testing)

**Program:** `resource_allocation_knapsack.cpp`

**Compile:** `g++ -std=c++17 resource_allocation_knapsack.cpp -o knapsack`

**Run:** `./knapsack`

## How to enter data
Choose option `2`, then enter the budget, the number of resources, and for each resource: `name cost benefit` (the name must have no spaces).
All expected outputs below were obtained by running the program.

## Test cases

| # | Test case | Input (option 2) | Expected result |
|---|-----------|------------------|-----------------|
| 1 | Built-in sample data | Choose option `1` (budget 50; Server_Upgrade 10/60, Staff_Training 20/100, Software_License 30/120) | DP picks Staff_Training + Software_License. Benefit **220**, used 50/50 (100%). Greedy gives 160 (72.7% of optimal). |
| 2 | Exact fit | Budget 10; A 5 10; B 5 20 | Both chosen. Benefit **30**, used 10/10 (100%). |
| 3 | Nothing fits | Budget 5; X 10 100 | No item chosen. Benefit **0**, used 0/5 (0%). |
| 4 | Greedy fails (DP needed) | Budget 50; A 10 60; B 20 100; C 30 120 | DP: B + C, benefit **220**. Greedy: A + B, benefit 160. |
| 5 | Mixed items | Budget 10; A 5 10; B 4 40; C 6 30; D 3 50 | B + D chosen. Benefit **90**, used 7/10 (70%). |
| 6 | Invalid cost | Budget 10; A 0 50; B 5 20 | Message "Invalid values, skipped." for A. Only B chosen, benefit **20**, used 5/10. |
| 7 | No resources | Budget 10; number of resources 0 | Prints "Nothing to allocate." and exits. |
| 8 | Zero budget | Budget 0; A 5 10 | Prints "Nothing to allocate." and exits. |

## Result summary
All 8 test cases produced the expected output.
Test 4 (and test 1) show that the greedy method is not always optimal, while dynamic programming always finds the best answer.
