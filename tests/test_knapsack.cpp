#include "../include/Knapsack.h"
#include <cassert>
#include <iostream>
#include <vector>

void testNormalCase() {
    std::vector<Item> items = {
        {"Laptop", 3, 40},
        {"Printer", 4, 50},
        {"Router", 2, 30},
        {"Projector", 5, 60}
    };
    KnapsackResult result = solveKnapsack(items, 7);
    assert(result.totalValue == 90);
    assert(result.totalWeight == 7);
}

void testEmptyItems() {
    std::vector<Item> items;
    KnapsackResult result = solveKnapsack(items, 10);
    assert(result.totalValue == 0);
    assert(result.totalWeight == 0);
    assert(result.selectedIndices.empty());
}

void testZeroCapacity() {
    std::vector<Item> items = {{"Laptop", 3, 40}};
    KnapsackResult result = solveKnapsack(items, 0);
    assert(result.totalValue == 0);
    assert(result.totalWeight == 0);
    assert(result.selectedIndices.empty());
}

void testNothingFits() {
    std::vector<Item> items = {
        {"Laptop", 5, 50},
        {"Printer", 6, 60}
    };
    KnapsackResult result = solveKnapsack(items, 2);
    assert(result.totalValue == 0);
    assert(result.totalWeight == 0);
    assert(result.selectedIndices.empty());
}

void testMultipleItems() {
    std::vector<Item> items = {
        {"A", 2, 12},
        {"B", 3, 20},
        {"C", 4, 30}
    };
    KnapsackResult result = solveKnapsack(items, 6);
    assert(result.totalValue == 42);
    assert(result.totalWeight == 6);
}

int main() {
    testNormalCase();
    testEmptyItems();
    testZeroCapacity();
    testNothingFits();
    testMultipleItems();
    std::cout << "All tests passed successfully!\n";
    return 0;
}
