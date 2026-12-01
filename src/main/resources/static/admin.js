
const API_URL = "/api/items/admin/all";

let allItems = [];

// Get CSRF token
function getCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.split("=")[1])
        : null;
}

// Load all admin items
async function loadAdminItems() {
    const tableBody = document.getElementById("adminItemsTable");

    try {
        const response = await fetch(API_URL, {
            credentials: "same-origin"
        });

        if (response.status === 401 || response.status === 403) {
            tableBody.textContent = "Access denied. Please login as admin.";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load items.");
        }

        allItems = await response.json();

        updateStatistics(allItems);
        displayItems(allItems);

    } catch (error) {
        console.error(error);
        tableBody.textContent = "Error loading items.";
    }
}

// Update dashboard statistics
function updateStatistics(items) {
    document.getElementById("totalItems").textContent = items.length;

    document.getElementById("lostItems").textContent =
        items.filter(item =>
            item.itemType?.toLowerCase() === "lost"
        ).length;

    document.getElementById("foundItems").textContent =
        items.filter(item =>
            item.itemType?.toLowerCase() === "found"
        ).length;

    document.getElementById("resolvedItems").textContent =
        items.filter(item =>
            item.status?.toUpperCase() === "RESOLVED"
        ).length;
}

// Display all items
function displayItems(items) {
    const tableBody = document.getElementById("adminItemsTable");

    tableBody.replaceChildren();

    if (items.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No items found.";

        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    items.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.id,
            item.itemName,
            item.category,
            item.itemType,
            item.location,
            item.itemDate
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const status = (item.status || "ACTIVE").toUpperCase();

        const statusText = document.createElement("span");
        statusText.textContent = status;
        actionCell.appendChild(statusText);

        // Resolve button
        if (status !== "RESOLVED") {
            const resolveButton = document.createElement("button");

            resolveButton.textContent = "Resolve";
            resolveButton.type = "button";

            resolveButton.addEventListener("click", () => {
                resolveItem(item.id);
            });

            actionCell.appendChild(resolveButton);
        }

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteItem(item.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });
}

// Resolve item
async function resolveItem(id) {
    const confirmed = confirm(
        "Has this item been returned to its owner? Mark it as resolved?"
    );

    if (!confirmed) return;

    await sendAdminRequest(
        `/api/items/admin/${id}/resolve`,
        "POST",
        "Item marked as resolved successfully."
    );
}

// Permanently delete item
async function deleteItem(id) {
    const confirmed = confirm(
        "WARNING: This will permanently delete this item and its uploaded image. Continue?"
    );

    if (!confirmed) return;

    await sendAdminRequest(
        `/api/items/admin/${id}`,
        "DELETE",
        "Item deleted successfully."
    );
}

// Send admin request with CSRF protection
async function sendAdminRequest(url, method, successMessage) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
        alert("Security token missing. Please refresh the page.");
        return;
    }

    try {
        const response = await fetch(url, {
            method: method,
            credentials: "same-origin",
            headers: {
                "X-XSRF-TOKEN": csrfToken
            }
        });

        if (!response.ok) {
            throw new Error("Request failed. Please try again.");
        }

        alert(successMessage);

        await loadAdminItems();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Search items
function searchItems() {
    const searchValue = document
        .getElementById("adminSearch")
        .value.toLowerCase();

    const filteredItems = allItems.filter(item =>
        (item.itemName || "").toLowerCase().includes(searchValue) ||
        (item.category || "").toLowerCase().includes(searchValue) ||
        (item.location || "").toLowerCase().includes(searchValue)
    );

    displayItems(filteredItems);
}

// Filter items
function filterItems() {
    const selectedType =
        document.getElementById("typeFilter").value;

    let filteredItems = allItems;

    if (selectedType !== "All") {
        filteredItems = allItems.filter(item =>
            item.itemType?.toLowerCase() === selectedType.toLowerCase()
        );
    }

    displayItems(filteredItems);
}

// Initialize dashboard
document.addEventListener("DOMContentLoaded", () => {

    loadAdminItems();

    document.getElementById("adminSearch")
        .addEventListener("input", searchItems);

    document.getElementById("typeFilter")
        .addEventListener("change", filterItems);

    document.getElementById("refreshBtn")
        .addEventListener("click", loadAdminItems);
});
