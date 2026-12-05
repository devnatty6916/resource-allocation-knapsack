# Complexity Analysis

Let n = number of resources and W = available capacity.

## Time Complexity

Two nested loops process each item and each possible capacity:

O(nW)

This is pseudopolynomial because running time depends on the numerical value W.

## Space Complexity

The two-dimensional DP table requires:

O(nW)

## Data Structures

1. `struct Item` — groups name, weight and value.
2. `std::vector<Item>` — stores a dynamic collection of resources.
3. Two-dimensional DP vector — stores intermediate optimal values.

## Effectiveness

Dynamic Programming guarantees an optimal solution for the 0/1 Knapsack problem. It is practical for small and moderate capacity values, while very large capacities can require substantial memory and processing time.
