# Knapsack Algorithm Pseudocode

```
ALGORITHM SolveKnapsack(items, capacity)
    n ← number of items
    Create DP table dp with size (n + 1) × (capacity + 1)
    Initialize every value in dp to 0

    FOR i ← 1 TO n
        item ← items[i - 1]
        FOR w ← 0 TO capacity
            dp[i][w] ← dp[i - 1][w]
            IF item.weight ≤ w THEN
                includeValue ← dp[i - 1][w - item.weight] + item.value
                dp[i][w] ← MAX(dp[i][w], includeValue)
            END IF
        END FOR
    END FOR

    totalValue ← dp[n][capacity]
    selectedItems ← empty list
    remainingCapacity ← capacity
    totalWeight ← 0

    FOR i ← n DOWN TO 1
        IF dp[i][remainingCapacity] ≠ dp[i - 1][remainingCapacity] THEN
            Add item i - 1 to selectedItems
            totalWeight ← totalWeight + items[i - 1].weight
            remainingCapacity ← remainingCapacity - items[i - 1].weight
        END IF
    END FOR

    Reverse selectedItems
    RETURN selectedItems, totalWeight, totalValue
END ALGORITHM
```
