# Design and Analysis of Algorithm – Mini Project Report

**Course:** Design and Analysis of Algorithm

**Institute:** Arba Minch Institute of Technology (AMiT), Arba Minch University

**Faculty:** Computing and Software Engineering

**Project:** Question 4 – Resource Allocation System Using the Knapsack Problem

**Section:** Documentation and Testing

**Prepared by:** Seble Nigussie

---

## 1. Introduction
Every organization has a limited budget, but there are many things it could spend that budget on: new equipment, staff training, software licenses, security checks, and so on. It is usually not possible to fund everything. The important question is: **which resources should be selected so that the organization gets the highest total benefit without spending more than the budget?**

This project answers that question with a C++ program. The program simulates resource allocation using the **0/1 Knapsack Problem**, a classic problem in the design and analysis of algorithms. The solution uses **dynamic programming**, and it is compared with a simpler **greedy** method to show why careful algorithm design matters.

## 2. Objectives
The objectives of this project are:
1. To model a real resource allocation problem as a knapsack problem.
2. To implement an optimal solution in C++ using dynamic programming.
3. To use suitable data structures to store and manage the resources.
4. To compare dynamic programming with a greedy approach.
5. To analyze the time and space complexity of the algorithms.
6. To test the program with different kinds of input and check the results.

## 3. Problem Definition
**Input:**
- A total budget (capacity) **W**.
- A list of **n** resources. Resource *i* has a cost **cost[i]** and a benefit **benefit[i]**.

**Output:**
- The set of resources with the **maximum total benefit**, where the total cost is **not more than W**.

**Rules (0/1 version):**
- Each resource can be chosen **once** or **not at all**.
- A resource cannot be split into parts.

**Mathematical form:** maximize the sum of `benefit[i] × x[i]`, subject to the sum of `cost[i] × x[i] ≤ W`, where `x[i]` is 1 if the resource is chosen and 0 if it is not.

## 4. What Is the Knapsack Problem?
Imagine a bag that can carry only a limited weight. You have several items, and each item has a weight and a value. You want to fill the bag with the items that give the highest total value without making it too heavy.

In this project:

| Knapsack idea | In our system |
|---|---|
| Bag | The available budget |
| Item | A resource (for example, Server_Upgrade) |
| Weight of the item | Cost of the resource |
| Value of the item | Benefit of the resource |

This problem is difficult because the number of possible combinations grows very quickly. With n resources there are **2ⁿ** possible subsets. Checking all of them (brute force) is too slow when n is large, so we need a smarter method.

## 5. Algorithm Used: Dynamic Programming

### 5.1 Main idea
Dynamic programming solves a big problem by solving smaller problems first and remembering their answers, so that no work is repeated.

We build a table called `dp`:

> `dp[i][w]` = the best total benefit we can get using only the first *i* resources when the budget is *w*.

### 5.2 Decision for each resource
For each resource, there are two choices:
1. **Skip it.** The benefit stays the same as without this resource: `dp[i-1][w]`.
2. **Take it** (only if its cost is not more than w). We gain its benefit and use up part of the budget: `dp[i-1][w - cost[i]] + benefit[i]`.

We always keep the better of the two.

### 5.3 Recurrence relation
```
dp[0][w] = 0                    (no resources, no benefit)
dp[i][0] = 0                    (no budget, no benefit)

if cost[i] > w:
    dp[i][w] = dp[i-1][w]
else:
    dp[i][w] = max( dp[i-1][w],  dp[i-1][w - cost[i]] + benefit[i] )
```
The final answer (the maximum benefit) is `dp[n][W]`.

### 5.4 Pseudocode
```
KNAPSACK(cost[1..n], benefit[1..n], W)
    create table dp[0..n][0..W], fill with 0
    for i = 1 to n
        for w = 0 to W
            dp[i][w] = dp[i-1][w]
            if cost[i] <= w
                dp[i][w] = max(dp[i][w], dp[i-1][w - cost[i]] + benefit[i])
    return dp[n][W]
```

### 5.5 Finding the chosen resources (backtracking)
The table gives only the best total value. To find **which** resources were chosen, we go backwards through the table:
```
w = W
for i = n down to 1
    if dp[i][w] != dp[i-1][w]      (the value changed, so resource i was taken)
        add resource i to the answer
        w = w - cost[i]
```

### 5.6 Worked example
To keep the table small, we use costs in units of 10. Budget = 5 (which means 50).

| Resource | Cost | Benefit |
|---|---|---|
| 1. Server_Upgrade | 1 | 60 |
| 2. Staff_Training | 2 | 100 |
| 3. Software_License | 3 | 120 |

The completed DP table (rows = resources used, columns = budget w):

| | w=0 | w=1 | w=2 | w=3 | w=4 | w=5 |
|---|---|---|---|---|---|---|
| i=0 (none) | 0 | 0 | 0 | 0 | 0 | 0 |
| i=1 | 0 | 60 | 60 | 60 | 60 | 60 |
| i=2 | 0 | 60 | 100 | 160 | 160 | 160 |
| i=3 | 0 | 60 | 100 | 160 | 180 | **220** |

Example calculation, `dp[3][5]`:
- Skip resource 3: `dp[2][5] = 160`
- Take resource 3: `dp[2][5-3] + 120 = dp[2][2] + 120 = 100 + 120 = 220`
- The better choice is 220.

**Backtracking:** At i=3, w=5: 220 is not equal to 160, so resource 3 is taken (w becomes 2). At i=2, w=2: 100 is not equal to 60, so resource 2 is taken (w becomes 0). At i=1, w=0: no change, so resource 1 is not taken.

**Result:** Staff_Training + Software_License, with a total benefit of **220**.

## 6. Greedy Method (for Comparison)
The program also implements a greedy method:
1. Calculate the ratio `benefit / cost` for each resource.
2. Sort the resources from the highest ratio to the lowest.
3. Take each resource if it still fits in the remaining budget.

This method is fast and simple, but it only makes the best choice **at each step**, not for the whole problem. For the 0/1 knapsack it can give a wrong (non-optimal) answer.

## 7. Data Structures Used
| Data structure | What it is used for | Why it was chosen |
|---|---|---|
| `struct Resource` | Stores one resource: id, name, cost, benefit, and its ratio. | Groups related data in one unit. |
| `vector<Resource>` inside the `ResourceManager` class | Stores and manages the list of all resources (add, display, access). | Grows automatically, and gives fast access by index. |
| `vector<vector<int>> dp` | The 2D table used by dynamic programming. | Easy to size at run time: (n+1) × (W+1). |
| `vector<int> selected` | Stores the indexes of the chosen resources. | Simple list that is built during backtracking. |

The `ResourceManager` class keeps item management separate from the algorithm functions. This makes the code easier to read and to change.

## 8. Time and Space Complexity
Let **n** be the number of resources and **W** the total budget.

### Dynamic programming
- **Time: O(n × W).** The program fills a table with n rows and W+1 columns, and each cell takes constant time.
- **Space: O(n × W).** The whole table is stored. If only the maximum value is needed (not which resources were chosen), a single row can be reused and the space becomes **O(W)**.
- This is called a **pseudo-polynomial** time algorithm, because the running time depends on the numeric value of W, not only on how many items there are.

### Backtracking
- **O(n)**, because it moves one row at a time.

### Greedy method
- **Time: O(n log n)**, because sorting takes most of the time.
- **Space: O(n).**

### Brute force (not used, for comparison)
- **Time: O(2ⁿ)**, because it checks every subset. This is far too slow for large n.

| Method | Time | Space | Always optimal? |
|---|---|---|---|
| Brute force | O(2ⁿ) | O(n) | Yes |
| Dynamic programming | O(n × W) | O(n × W) | **Yes** |
| Greedy | O(n log n) | O(n) | No |

## 9. Effectiveness in Maximizing Resource Use
Test example: budget = 50.

| Resource | Cost | Benefit | Ratio |
|---|---|---|---|
| Server_Upgrade | 10 | 60 | 6.00 |
| Staff_Training | 20 | 100 | 5.00 |
| Software_License | 30 | 120 | 4.00 |

| Method | Resources chosen | Total benefit | Budget used |
|---|---|---|---|
| Dynamic programming | Staff_Training + Software_License | **220** | 50 / 50 (100%) |
| Greedy | Server_Upgrade + Staff_Training | 160 | 30 / 50 (60%) |

**Explanation:** The greedy method picks Server_Upgrade first because it has the best ratio, then Staff_Training. After that, only 20 units of budget are left and Software_License (cost 30) does not fit, so 20 units are wasted. Greedy reaches only **72.7%** of the best possible benefit. Dynamic programming checks all useful combinations, so it finds the best answer and uses the whole budget.

The program also prints the **budget utilization** (the percentage of the budget used), which shows how effectively the resources were used.

## 10. Program Features
- Option to use built-in sample data, or to enter your own resources.
- Displays all resources with their cost, benefit and benefit-to-cost ratio.
- Shows the optimal allocation found by dynamic programming.
- Shows the greedy allocation for comparison.
- Reports total benefit, budget used and utilization percentage.
- Checks input: resources with an invalid cost (zero or negative) are skipped, and the program stops with a message if there is nothing to allocate.

## 11. Testing
Eight test cases were prepared and run. The full list with inputs and expected outputs is in `tests/test-cases.md`. They cover:
1. The built-in sample data.
2. An exact fit (the total cost equals the budget).
3. A case where no resource fits.
4. A case where the greedy method fails and dynamic programming wins.
5. A mixed set of resources.
6. Invalid cost input.
7. No resources entered.
8. A budget of zero.

All eight tests gave the expected results.

## 12. Real-World Applications
The same method can be used to:
- Choose projects to fund within a fixed company budget.
- Select which files to store on a device with limited space.
- Plan which tasks to do in a limited amount of time.
- Load cargo into a container with a weight limit.

## 13. Limitations
- Dynamic programming needs a lot of memory and time when the budget W is very large.
- Costs and the budget must be whole numbers.
- Each resource can be chosen only once (0/1 version).
- The program handles only one limit (budget). Real problems may have several limits at the same time.

## 14. Possible Improvements
- Use a one-dimensional array to reduce memory use to O(W).
- Allow resources to be saved to and loaded from a file.
- Add a graphical interface.
- Support more than one limit (for example, budget and time).

## 15. Conclusion
The 0/1 Knapsack Problem, solved with dynamic programming, gives the best possible way to use a limited budget. The program stores resources with simple data structures (struct, vector and a 2D table) and runs in O(n × W) time. The comparison with the greedy method shows that a fast method is not always a correct one, and that dynamic programming is the right choice when the best result is needed. The testing showed that the program works correctly for normal and unusual inputs.

## 16. Reference
- Cormen, T. H., Leiserson, C. E., Rivest, R. L., and Stein, C. *Introduction to Algorithms.* MIT Press.

## 17. Team Contribution
Documentation and Testing: Seble Nigussie (project report and `tests/test-cases.md`).
