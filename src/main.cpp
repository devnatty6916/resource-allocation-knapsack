#include "../include/Item.h"
#include "../include/Knapsack.h"

#include <iomanip>
#include <iostream>
#include <limits>
#include <vector>

int main() {
    int capacity, numberOfItems;

    std::cout << "========================================\n";
    std::cout << "        RESOURCE ALLOCATION SYSTEM\n";
    std::cout << "               0/1 KNAPSACK\n";
    std::cout << "========================================\n\n";

    std::cout << "Enter available capacity: ";
    if (!(std::cin >> capacity) || capacity < 0) {
        std::cout << "Invalid capacity.\n";
        return 1;
    }

    std::cout << "Enter number of resources: ";
    if (!(std::cin >> numberOfItems) || numberOfItems < 0) {
        std::cout << "Invalid number of resources.\n";
        return 1;
    }

    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');

    std::vector<Item> items;

    for (int i = 0; i < numberOfItems; ++i) {
        Item item;
        std::cout << "\nResource " << i + 1 << "\n";
        std::cout << "Enter resource name: ";
        std::getline(std::cin, item.name);

        std::cout << "Enter weight/cost: ";
        if (!(std::cin >> item.weight) || item.weight < 0) {
            std::cout << "Invalid weight.\n";
            return 1;
        }

        std::cout << "Enter value/benefit: ";
        if (!(std::cin >> item.value) || item.value < 0) {
            std::cout << "Invalid value.\n";
            return 1;
        }

        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        items.push_back(item);
    }

    KnapsackResult result = solveKnapsack(items, capacity);

    std::cout << "\n========================================\n";
    std::cout << "           OPTIMAL ALLOCATION\n";
    std::cout << "========================================\n";

    if (result.selectedIndices.empty()) {
        std::cout << "\nNo resources were selected.\n";
    } else {
        std::cout << "\nSelected Resources:\n";
        for (int index : result.selectedIndices) {
            const Item& item = items[index];
            std::cout << "- " << item.name
                      << " | Weight: " << item.weight
                      << " | Value: " << item.value << "\n";
        }
    }

    std::cout << "\nTotal Capacity: " << capacity << "\n";
    std::cout << "Used Capacity: " << result.totalWeight << "\n";
    std::cout << "Unused Capacity: " << capacity - result.totalWeight << "\n";
    std::cout << "Maximum Value: " << result.totalValue << "\n";

    double utilization = 0.0;
    if (capacity > 0)
        utilization = 100.0 * result.totalWeight / capacity;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Capacity Utilization: " << utilization << "%\n";

    return 0;
}
