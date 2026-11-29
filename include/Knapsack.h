#ifndef KNAPSACK_H
#define KNAPSACK_H

#include <vector>
#include "Item.h"

struct KnapsackResult {
    std::vector<int> selectedIndices;  
    int totalWeight;                  
    long long totalValue;             
};


KnapsackResult solveKnapsack(
    const std::vector<Item>& items,
    int capacity
);

#endif 
