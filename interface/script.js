/**
 * Resource Allocation System — 0/1 Knapsack Web Interface
 * Independent JavaScript implementation matching src/Knapsack.cpp
 */

'use strict';

// Guard against excessively large DP table allocations in browser memory
const MAX_DP_CELLS = 5_000_000;

// Application State (Local Browser State Only)
const state = {
    capacity: 7,
    resources: [
        { name: 'Laptop', weight: 3, value: 40 },
        { name: 'Printer', weight: 4, value: 50 },
        { name: 'Router', weight: 2, value: 30 },
        { name: 'Projector', weight: 5, value: 60 }
    ],
    lastResult: null,
    editIndex: -1
};

// DOM Elements
const elements = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    navLinks: document.querySelectorAll('.nav-link'),

    capacityInput: document.getElementById('capacityInput'),
    capacityError: document.getElementById('capacityError'),

    resourceForm: document.getElementById('resourceForm'),
    editIndexInput: document.getElementById('editIndexInput'),
    resourceName: document.getElementById('resourceName'),
    resourceWeight: document.getElementById('resourceWeight'),
    resourceValue: document.getElementById('resourceValue'),
    nameError: document.getElementById('nameError'),
    weightError: document.getElementById('weightError'),
    valueError: document.getElementById('valueError'),
    formTitle: document.getElementById('formTitle'),
    submitResourceBtn: document.getElementById('submitResourceBtn'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),

    resourceTableBody: document.getElementById('resourceTableBody'),
    resourceEmptyState: document.getElementById('resourceEmptyState'),
    resourcePoolBadge: document.getElementById('resourcePoolBadge'),
    clearAllBtn: document.getElementById('clearAllBtn'),

    calculateBtn: document.getElementById('calculateBtn'),
    resetOptimizationBtn: document.getElementById('resetOptimizationBtn'),

    kpiCapacity: document.getElementById('kpiCapacity'),
    kpiResourceCount: document.getElementById('kpiResourceCount'),
    kpiMaxValue: document.getElementById('kpiMaxValue'),
    kpiMaxValueMeta: document.getElementById('kpiMaxValueMeta'),
    kpiUtilization: document.getElementById('kpiUtilization'),
    kpiUtilizationMeta: document.getElementById('kpiUtilizationMeta'),

    optimizationStatusPill: document.getElementById('optimizationStatusPill'),
    resMaxValue: document.getElementById('resMaxValue'),
    resUsedCapacity: document.getElementById('resUsedCapacity'),
    resRemainingCapacity: document.getElementById('resRemainingCapacity'),
    resUtilization: document.getElementById('resUtilization'),
    progressBarText: document.getElementById('progressBarText'),
    progressBarFill: document.getElementById('progressBarFill'),
    progressBarTrack: document.getElementById('progressBarTrack'),

    selectedTableBody: document.getElementById('selectedTableBody'),
    unselectedTableBody: document.getElementById('unselectedTableBody'),
    selectedEmptyState: document.getElementById('selectedEmptyState'),
    unselectedEmptyState: document.getElementById('unselectedEmptyState'),
    selectedCountBadge: document.getElementById('selectedCountBadge'),
    unselectedCountBadge: document.getElementById('unselectedCountBadge'),

    diagramCapacityBadge: document.getElementById('diagramCapacityBadge'),
    packingDiagram: document.getElementById('packingDiagram'),
    packingLegend: document.getElementById('packingLegend'),
    dpTableBadge: document.getElementById('dpTableBadge'),
    dpTableContainer: document.getElementById('dpTableContainer'),

    confirmModal: document.getElementById('confirmModal'),
    cancelModalBtn: document.getElementById('cancelModalBtn'),
    confirmClearBtn: document.getElementById('confirmClearBtn'),
    toastContainer: document.getElementById('toastContainer')
};

/**
 * 0/1 Knapsack Dynamic Programming Solver
 * Mirrors src/Knapsack.cpp:
 *   dp[i][w] = max(dp[i-1][w], dp[i-1][w-weight] + value)
 *
 * @param {Array<{name: string, weight: number, value: number}>} items
 * @param {number} capacity
 * @returns {{selectedIndices: number[], totalWeight: number, totalValue: number}}
 */
function solveKnapsack(items, capacity) {
    if (!Number.isInteger(capacity) || capacity < 0) {
        throw new Error('Capacity cannot be negative.');
    }

    const n = items.length;
    const totalCells = (n + 1) * (capacity + 1);
    if (totalCells > MAX_DP_CELLS) {
        throw new Error(
            `DP table size (${n + 1} x ${capacity + 1}) exceeds safe browser memory limit. Please reduce capacity.`
        );
    }

    const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

    for (let i = 1; i <= n; ++i) {
        const item = items[i - 1];

        for (let w = 0; w <= capacity; ++w) {
            dp[i][w] = dp[i - 1][w];

            if (item.weight <= w) {
                const includeValue = dp[i - 1][w - item.weight] + item.value;
                dp[i][w] = Math.max(dp[i][w], includeValue);
            }
        }
    }

    const selectedIndices = [];
    const pathCells = new Set();
    const totalValue = dp[n][capacity];
    let totalWeight = 0;
    let remainingCapacity = capacity;

    for (let i = n; i > 0; --i) {
        pathCells.add(`${i},${remainingCapacity}`);
        if (dp[i][remainingCapacity] !== dp[i - 1][remainingCapacity]) {
            const item = items[i - 1];
            selectedIndices.push(i - 1);
            totalWeight += item.weight;
            remainingCapacity -= item.weight;
        }
    }
    pathCells.add(`0,${remainingCapacity}`);

    selectedIndices.reverse();

    return {
        selectedIndices,
        totalWeight,
        totalValue,
        dp: n <= 15 && capacity <= 25 ? dp : null,
        pathCells
    };
}

/**
 * Show a toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        setTimeout(() => toast.remove(), 200);
    }, 3200);
}

/**
 * Escape HTML to prevent XSS in table rendering
 */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Validate and update capacity
 */
function validateCapacity() {
    const raw = elements.capacityInput.value.trim();
    if (raw === '') {
        elements.capacityError.textContent = 'Capacity is required.';
        elements.capacityInput.classList.add('invalid');
        return false;
    }

    const num = Number(raw);
    if (!Number.isInteger(num) || num < 0) {
        elements.capacityError.textContent = 'Enter a non-negative whole number.';
        elements.capacityInput.classList.add('invalid');
        return false;
    }

    elements.capacityError.textContent = '';
    elements.capacityInput.classList.remove('invalid');
    state.capacity = num;
    return true;
}

/**
 * Validate resource form inputs
 */
function validateResourceForm() {
    let valid = true;

    const name = elements.resourceName.value.trim();
    const weightRaw = elements.resourceWeight.value.trim();
    const valueRaw = elements.resourceValue.value.trim();

    elements.nameError.textContent = '';
    elements.weightError.textContent = '';
    elements.valueError.textContent = '';
    elements.resourceName.classList.remove('invalid');
    elements.resourceWeight.classList.remove('invalid');
    elements.resourceValue.classList.remove('invalid');

    if (!name) {
        elements.nameError.textContent = 'Resource name is required.';
        elements.resourceName.classList.add('invalid');
        valid = false;
    } else {
        const duplicateIndex = state.resources.findIndex(
            (r, idx) => r.name.toLowerCase() === name.toLowerCase() && idx !== state.editIndex
        );
        if (duplicateIndex !== -1) {
            elements.nameError.textContent = 'A resource with this name already exists.';
            elements.resourceName.classList.add('invalid');
            valid = false;
        }
    }

    const weight = Number(weightRaw);
    if (weightRaw === '' || !Number.isInteger(weight) || weight < 0) {
        elements.weightError.textContent = 'Enter a non-negative whole number.';
        elements.resourceWeight.classList.add('invalid');
        valid = false;
    }

    const value = Number(valueRaw);
    if (valueRaw === '' || !Number.isInteger(value) || value < 0) {
        elements.valueError.textContent = 'Enter a non-negative whole number.';
        elements.resourceValue.classList.add('invalid');
        valid = false;
    }

    return valid ? { name, weight, value } : null;
}

/**
 * Render Dashboard KPIs
 */
function renderDashboard() {
    elements.kpiCapacity.textContent = state.capacity;
    elements.kpiResourceCount.textContent = state.resources.length;

    if (state.lastResult) {
        const { totalValue, totalWeight } = state.lastResult;
        const utilization = state.capacity > 0 ? (100 * totalWeight) / state.capacity : 0;

        elements.kpiMaxValue.textContent = totalValue;
        elements.kpiMaxValueMeta.textContent = `${state.lastResult.selectedIndices.length} resource(s) selected`;
        elements.kpiUtilization.textContent = `${utilization.toFixed(2)}%`;
        elements.kpiUtilizationMeta.textContent = `${totalWeight} of ${state.capacity} units used`;
    } else {
        elements.kpiMaxValue.textContent = '0';
        elements.kpiMaxValueMeta.textContent = 'Run optimization to compute';
        elements.kpiUtilization.textContent = '0.00%';
        elements.kpiUtilizationMeta.textContent = `0 of ${state.capacity} units used`;
    }
}

/**
 * Render Resource Pool Table
 */
function renderResourceTable() {
    const count = state.resources.length;
    elements.resourcePoolBadge.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    elements.clearAllBtn.disabled = count === 0;

    if (count === 0) {
        elements.resourceTableBody.innerHTML = '';
        elements.resourceEmptyState.classList.remove('hidden');
        return;
    }

    elements.resourceEmptyState.classList.add('hidden');
    elements.resourceTableBody.innerHTML = state.resources
        .map(
            (item, index) => `
        <tr>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td>${item.weight}</td>
            <td>${item.value}</td>
            <td class="text-right">
                <div class="action-cell">
                    <button class="icon-btn" type="button" onclick="startEditResource(${index})" aria-label="Edit ${escapeHtml(item.name)}" title="Edit">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="icon-btn danger" type="button" onclick="deleteResource(${index})" aria-label="Delete ${escapeHtml(item.name)}" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        </tr>
    `
        )
        .join('');

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/**
 * Render Optimization Results Section
 */
function renderResults() {
    if (!state.lastResult) {
        elements.optimizationStatusPill.textContent = 'Not Run';
        elements.optimizationStatusPill.classList.remove('optimized');

        elements.resMaxValue.textContent = '0';
        elements.resUsedCapacity.textContent = '0';
        elements.resRemainingCapacity.textContent = state.capacity;
        elements.resUtilization.textContent = '0.00%';
        elements.progressBarText.textContent = '0.00%';
        elements.progressBarFill.style.width = '0%';
        elements.progressBarTrack.setAttribute('aria-valuenow', '0');

        elements.selectedTableBody.innerHTML = '';
        elements.unselectedTableBody.innerHTML = '';
        elements.selectedEmptyState.classList.remove('hidden');
        elements.unselectedEmptyState.classList.remove('hidden');
        elements.selectedCountBadge.textContent = '0';
        elements.unselectedCountBadge.textContent = '0';
        renderDiagrams([], state.capacity);
        return;
    }

    const { selectedIndices, totalWeight, totalValue } = state.lastResult;
    const remaining = Math.max(0, state.capacity - totalWeight);
    const utilization = state.capacity > 0 ? (100 * totalWeight) / state.capacity : 0;
    const utilizationStr = `${utilization.toFixed(2)}%`;

    elements.optimizationStatusPill.textContent = 'Optimized';
    elements.optimizationStatusPill.classList.add('optimized');

    elements.resMaxValue.textContent = totalValue;
    elements.resUsedCapacity.textContent = totalWeight;
    elements.resRemainingCapacity.textContent = remaining;
    elements.resUtilization.textContent = utilizationStr;
    elements.progressBarText.textContent = utilizationStr;
    elements.progressBarFill.style.width = `${Math.min(100, utilization).toFixed(2)}%`;
    elements.progressBarTrack.setAttribute('aria-valuenow', utilization.toFixed(0));

    const selectedSet = new Set(selectedIndices);
    const selectedItems = [];
    const unselectedItems = [];

    state.resources.forEach((item, idx) => {
        if (selectedSet.has(idx)) {
            selectedItems.push(item);
        } else {
            unselectedItems.push(item);
        }
    });

    elements.selectedCountBadge.textContent = selectedItems.length;
    elements.unselectedCountBadge.textContent = unselectedItems.length;

    if (selectedItems.length === 0) {
        elements.selectedTableBody.innerHTML = '';
        elements.selectedEmptyState.classList.remove('hidden');
    } else {
        elements.selectedEmptyState.classList.add('hidden');
        elements.selectedTableBody.innerHTML = selectedItems
            .map(
                (item) => `
            <tr>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td>${item.weight}</td>
                <td>${item.value}</td>
            </tr>
        `
            )
            .join('');
    }

    if (unselectedItems.length === 0) {
        elements.unselectedTableBody.innerHTML = '';
        elements.unselectedEmptyState.classList.remove('hidden');
    } else {
        elements.unselectedEmptyState.classList.add('hidden');
        elements.unselectedTableBody.innerHTML = unselectedItems
            .map(
                (item) => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td>${item.weight}</td>
                <td>${item.value}</td>
            </tr>
        `
            )
            .join('');
    }

    renderDiagrams(selectedItems, remaining);
}

/**
 * Render Knapsack Packing Diagram and DP Table Diagram
 */
function renderDiagrams(selectedItems, remaining) {
    if (!state.lastResult) {
        elements.diagramCapacityBadge.textContent = `0 / ${state.capacity} used`;
        elements.packingDiagram.innerHTML =
            '<div class="packing-empty">Run optimization to see the capacity packing diagram.</div>';
        elements.packingLegend.innerHTML = '';
        elements.dpTableBadge.textContent = 'dp[n][W]';
        elements.dpTableContainer.innerHTML =
            '<div class="packing-empty">Run optimization to inspect the DP decision table.</div>';
        return;
    }

    const { totalWeight, dp, pathCells } = state.lastResult;
    elements.diagramCapacityBadge.textContent = `${totalWeight} / ${state.capacity} used`;

    // 1. Packing Diagram
    if (state.capacity === 0) {
        elements.packingDiagram.innerHTML =
            '<div class="packing-empty">Capacity is 0 — no space available for packing.</div>';
        elements.packingLegend.innerHTML = '';
    } else {
        const altClasses = ['', 'alt-1', 'alt-2', 'alt-3'];
        let segmentsHtml = selectedItems
            .map((item, idx) => {
                const pct = (100 * item.weight) / state.capacity;
                const cls = altClasses[idx % altClasses.length];
                return `<div class="packing-segment ${cls}" style="width: ${pct.toFixed(2)}%;" title="${escapeHtml(item.name)}: Weight ${item.weight}, Value ${item.value}">${escapeHtml(item.name)} (${item.weight})</div>`;
            })
            .join('');

        if (remaining > 0) {
            const remPct = (100 * remaining) / state.capacity;
            segmentsHtml += `<div class="packing-segment unused" style="width: ${remPct.toFixed(2)}%;" title="Unused Capacity: ${remaining}">Unused (${remaining})</div>`;
        }

        elements.packingDiagram.innerHTML = segmentsHtml;
        elements.packingLegend.innerHTML = selectedItems
            .map((item, idx) => {
                const colors = ['#2563EB', '#1D4ED8', '#3B82F6', '#1E40AF'];
                return `<span class="legend-item"><span class="legend-swatch" style="background-color: ${colors[idx % colors.length]};"></span>${escapeHtml(item.name)} (W:${item.weight}, V:${item.value})</span>`;
            })
            .join('');
    }

    // 2. DP Table Diagram
    const n = state.resources.length;
    elements.dpTableBadge.textContent = `dp[${n}][${state.capacity}] = ${state.lastResult.totalValue}`;

    if (!dp) {
        elements.dpTableContainer.innerHTML =
            '<div class="packing-empty">DP table preview is shown for up to 15 resources and capacity 25 to keep the view readable.</div>';
        return;
    }

    let tableHtml = '<table class="dp-table"><thead><tr><th>Item \\ Cap</th>';
    for (let w = 0; w <= state.capacity; ++w) {
        tableHtml += `<th>${w}</th>`;
    }
    tableHtml += '</tr></thead><tbody>';

    for (let i = 0; i <= n; ++i) {
        const label = i === 0 ? '0 (Base)' : `${i}. ${escapeHtml(state.resources[i - 1].name)}`;
        tableHtml += `<tr><td class="dp-row-label">${label}</td>`;
        for (let w = 0; w <= state.capacity; ++w) {
            const isOptimal = i === n && w === state.capacity;
            const isPath = pathCells.has(`${i},${w}`);
            const cls = isOptimal ? 'dp-optimal' : isPath ? 'dp-path' : '';
            tableHtml += `<td class="${cls}">${dp[i][w]}</td>`;
        }
        tableHtml += '</tr>';
    }

    tableHtml += '</tbody></table>';
    elements.dpTableContainer.innerHTML = tableHtml;
}

/**
 * Re-render all UI sections
 */
function renderAll() {
    renderDashboard();
    renderResourceTable();
    renderResults();
}

/**
 * Start editing a resource
 */
window.startEditResource = function (index) {
    const item = state.resources[index];
    if (!item) return;

    state.editIndex = index;
    elements.editIndexInput.value = index;
    elements.resourceName.value = item.name;
    elements.resourceWeight.value = item.weight;
    elements.resourceValue.value = item.value;

    elements.formTitle.textContent = 'Edit Resource';
    elements.submitResourceBtn.innerHTML = '<i data-lucide="save"></i><span>Save Changes</span>';
    elements.cancelEditBtn.classList.remove('hidden');

    if (window.lucide) {
        window.lucide.createIcons();
    }

    elements.resourceName.focus();
};

/**
 * Cancel editing mode
 */
function cancelEdit() {
    state.editIndex = -1;
    elements.editIndexInput.value = '-1';
    elements.resourceForm.reset();
    elements.nameError.textContent = '';
    elements.weightError.textContent = '';
    elements.valueError.textContent = '';
    elements.resourceName.classList.remove('invalid');
    elements.resourceWeight.classList.remove('invalid');
    elements.resourceValue.classList.remove('invalid');

    elements.formTitle.textContent = 'Add Resource';
    elements.submitResourceBtn.innerHTML = '<i data-lucide="plus"></i><span>Add Resource</span>';
    elements.cancelEditBtn.classList.add('hidden');

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/**
 * Delete a single resource
 */
window.deleteResource = function (index) {
    const removed = state.resources.splice(index, 1)[0];
    if (state.editIndex === index) {
        cancelEdit();
    } else if (state.editIndex > index) {
        state.editIndex -= 1;
    }

    state.lastResult = null;
    renderAll();
    showToast(`Removed "${removed.name}".`, 'info');
};

/**
 * Execute optimization
 */
function runOptimization() {
    if (!validateCapacity()) {
        showToast('Please enter a valid capacity before optimizing.', 'error');
        elements.capacityInput.focus();
        return;
    }

    try {
        state.lastResult = solveKnapsack(state.resources, state.capacity);
        renderAll();

        const resultsEl = document.getElementById('results');
        if (resultsEl) {
            resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        showToast(
            `Optimization complete! Max value: ${state.lastResult.totalValue}.`,
            'success'
        );
    } catch (err) {
        showToast(err.message, 'error');
    }
}

/**
 * Reset optimization results
 */
function resetOptimization() {
    state.lastResult = null;
    renderAll();
    showToast('Optimization results reset.', 'info');
}

/**
 * Mobile sidebar toggle
 */
function toggleSidebar(open) {
    elements.sidebar.classList.toggle('open', open);
    elements.sidebarBackdrop.classList.toggle('open', open);
}

// Event Listeners
elements.capacityInput.addEventListener('input', () => {
    if (validateCapacity()) {
        state.lastResult = null;
        renderAll();
    }
});

elements.resourceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = validateResourceForm();
    if (!data) return;

    if (state.editIndex >= 0) {
        state.resources[state.editIndex] = data;
        showToast(`Updated "${data.name}".`, 'success');
        cancelEdit();
    } else {
        state.resources.push(data);
        showToast(`Added "${data.name}" to pool.`, 'success');
        elements.resourceForm.reset();
    }

    state.lastResult = null;
    renderAll();
});

elements.cancelEditBtn.addEventListener('click', cancelEdit);
elements.calculateBtn.addEventListener('click', runOptimization);
elements.resetOptimizationBtn.addEventListener('click', resetOptimization);

elements.clearAllBtn.addEventListener('click', () => {
    elements.confirmModal.classList.remove('hidden');
});

elements.cancelModalBtn.addEventListener('click', () => {
    elements.confirmModal.classList.add('hidden');
});

elements.confirmClearBtn.addEventListener('click', () => {
    state.resources = [];
    state.lastResult = null;
    cancelEdit();
    elements.confirmModal.classList.add('hidden');
    renderAll();
    showToast('All resources cleared.', 'info');
});

elements.mobileMenuBtn.addEventListener('click', () => toggleSidebar(true));
elements.closeSidebarBtn.addEventListener('click', () => toggleSidebar(false));
elements.sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));

elements.navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        elements.navLinks.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
        toggleSidebar(false);
    });
});

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }
    renderAll();
});
