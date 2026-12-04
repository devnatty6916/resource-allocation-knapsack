# Resource Allocation System — Web Interface

An interactive, client-side web dashboard for the **Resource Allocation System Using the 0/1 Knapsack Problem**.

## Overview

This interface provides a modern SaaS-style dashboard built with **HTML5, CSS3, and Vanilla JavaScript** (no frameworks or backend required). It implements the exact same 0/1 Knapsack Dynamic Programming algorithm used in `src/Knapsack.cpp`:

```text
dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - weight] + value)
```

## Features

- **Dashboard**: Real-time KPIs for Available Capacity, Total Resources, Maximum Achievable Value, and Capacity Utilization.
- **Resource Management**: Add, edit, and delete resources with input validation, duplicate name checks, and a confirmation modal for clearing all resources.
- **Capacity Configuration**: Configure non-negative whole-number capacity limits with validation.
- **Optimization Engine**: Exact 2D Dynamic Programming solver with memory-safety guards and backtracking for selected/unselected resource reconstruction.
- **Optimization Results**: Summary metrics, visual capacity utilization progress bar, and separate tables for Selected and Unselected resources.

## Usage

Open `interface/index.html` directly in any modern web browser.
