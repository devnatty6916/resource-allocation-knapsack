#include "../include/Knapsack.h"

#include <algorithm>
#include <stdexcept>
#include <vector>

KnapsackResult solveKnapsack(
    const std::vector<Item>& items,
    int capacity
) {
    if (capacity < 0)
        throw std::invalid_argument("Capacity cannot be negative.");

    const int n = static_cast<int>(items.size());

    std::vector<std::vector<long long>> dp(
        n + 1, std::vector<long long>(capacity + 1, 0));

    for (int i = 1; i <= n; ++i) {
        const Item& item = items[i - 1];

        for (int w = 0; w <= capacity; ++w) {
            dp[i][w] = dp[i - 1][w];

            if (item.weight <= w) {
                long long includeValue =
                    dp[i - 1][w - item.weight] + item.value;
                dp[i][w] = std::max(dp[i][w], includeValue);
            }
        }
    }

    KnapsackResult result;
    result.totalValue = dp[n][capacity];
    result.totalWeight = 0;

    int remainingCapacity = capacity;

    for (int i = n; i > 0; --i) {
        if (dp[i][remainingCapacity] != dp[i - 1][remainingCapacity]) {
            const Item& item = items[i - 1];
            result.selectedIndices.push_back(i - 1);
            result.totalWeight += item.weight;
            remainingCapacity -= item.weight;
        }
    }

    std::reverse(result.selectedIndices.begin(),
                 result.selectedIndices.end());
    return result;
}
