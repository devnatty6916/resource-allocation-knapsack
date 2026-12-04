# Resource Allocation System Using the 0/1 Knapsack Problem

A C++ console-based resource allocation system that uses the 0/1 Knapsack Dynamic Programming algorithm to select the optimal combination of resources that maximizes total value/benefit without exceeding available capacity.

## Project Structure

```text
resource-allocation-knapsack/
├── include/
│   ├── Item.h                  # Resource item data structure (Eden)
│   └── Knapsack.h              # Knapsack solver interface & result struct (Seble)
├── src/
│   ├── main.cpp                # Console interface & user I/O (Nathnael)
│   └── Knapsack.cpp            # 0/1 Knapsack DP implementation (Adisu)
├── tests/
│   └── test_knapsack.cpp       # Unit tests for knapsack solver (Yeabsira)
├── docs/
│   ├── pseudocode.md           # Algorithm pseudocode (Selamawit)
│   ├── flowchart.md            # System flowchart (Selamawit)
│   └── complexity-analysis.md  # Time & space complexity analysis (Selamawit)
├── interface/
│   ├── index.html              # Interactive web dashboard
│   ├── style.css               # Dashboard styles
│   ├── script.js               # 0/1 Knapsack DP solver & UI logic
│   └── README.md               # Web interface documentation
└── README.md
```

## Team Contributions

| Student | Branch | Contribution |
| --- | --- | --- |
| Nathnael Tamirat | `feature/console-interface` | `src/main.cpp`, `.gitignore` |
| Eden Shumnesa | `feature/data-structures` | `include/Item.h` |
| Seble Nigussie | `feature/knapsack-interface` | `include/Knapsack.h` |
| Adisu Mengistu | `feature/knapsack-algorithm` | `src/Knapsack.cpp` |
| Yeabsira Teklu | `feature/testing` | `tests/test_knapsack.cpp` |
| Selamawit Debre | `feature/documentation` | `docs/pseudocode.md`, `docs/flowchart.md`, `docs/complexity-analysis.md` |

## Algorithm Overview

The system models resource allocation as the **0/1 Knapsack Problem**:
- Each resource has a `name`, `weight` (cost), and `value` (benefit).
- Given a total `capacity`, the dynamic programming table `dp[i][w]` computes the maximum achievable value using the first `i` resources within capacity `w`:

```text
dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - weight] + value)   if weight <= w
```

- Backtracking through the DP table determines the exact set of selected resources, total weight used, unused capacity, and capacity utilization percentage.
- **Time Complexity:** $O(nW)$
- **Space Complexity:** $O(nW)$

## Build & Run

### Build and Run the Application

```bash
g++ -std=c++17 -Wall -Wextra -pedantic -Iinclude src/main.cpp src/Knapsack.cpp -o knapsack
./knapsack
```

On Windows (PowerShell/CMD):

```powershell
g++ -std=c++17 -Wall -Wextra -pedantic -Iinclude src/main.cpp src/Knapsack.cpp -o knapsack.exe
.\knapsack.exe
```

### Build and Run Tests

```bash
g++ -std=c++17 -Wall -Wextra -pedantic -Iinclude tests/test_knapsack.cpp src/Knapsack.cpp -o knapsack_tests
./knapsack_tests
```

On Windows (PowerShell/CMD):

```powershell
g++ -std=c++17 -Wall -Wextra -pedantic -Iinclude tests/test_knapsack.cpp src/Knapsack.cpp -o knapsack_tests.exe
.\knapsack_tests.exe
```

Expected test output:

```text
All tests passed successfully!
```

## Web Interface (Live Demo)

An interactive web dashboard implementing the same 0/1 Knapsack Dynamic Programming algorithm is available in `interface/`:

- **Live Demo:** https://resource-allocation-knapsack-interf.vercel.app/
- **Local Usage:** Open `interface/index.html` directly in any modern web browser.
