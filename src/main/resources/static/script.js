
// =============================================
// CAMPUSFIND - COMPLETE JAVASCRIPT
// =============================================


// =============================================
// 1. SEARCH FUNCTIONALITY
// =============================================

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

function searchItems() {

    if (!searchInput) return;

    const searchValue = searchInput.value.toLowerCase().trim();

    const itemCards = document.querySelectorAll(
        "#homeLostItems .item-card, #homeFoundItems .item-card"
    );

    let matchFound = false;

    itemCards.forEach(function(card) {

        const cardText = card.textContent.toLowerCase();

        if (cardText.includes(searchValue)) {
            card.style.display = "";
            matchFound = true;
        } else {
            card.style.display = "none";
        }

    });

    if (!matchFound) {
        alert("No matching items found!");
    }
}

if (searchBtn && searchInput) {

    searchBtn.addEventListener("click", searchItems);

    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            searchItems();
        }

    });
}


// =============================================
// 2. IMAGE PREVIEW FUNCTIONALITY
// =============================================

const itemImage = document.getElementById("itemImage");
const imagePreview = document.getElementById("imagePreview");

if (itemImage && imagePreview) {

    itemImage.addEventListener("change", function() {

        imagePreview.innerHTML = "";

        const file = itemImage.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowedTypes.includes(file.type)) {

            alert("Only JPG, PNG, WEBP and GIF images are allowed.");

            itemImage.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            alert("Image size must be less than 5 MB.");

            itemImage.value = "";
            return;
        }

        const imageURL = URL.createObjectURL(file);

        const img = document.createElement("img");

        img.src = imageURL;
        img.alt = "Selected item preview";
        img.style.maxWidth = "200px";
        img.style.marginTop = "10px";
        img.style.borderRadius = "8px";

        imagePreview.appendChild(img);

    });

}


// =============================================
// 3. REPORT ITEM - IMAGE UPLOAD
// =============================================

const reportForm = document.getElementById("reportForm");

if (reportForm) {

    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const formMessage = document.getElementById("formMessage");

        const submitButton = reportForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const formData = new FormData();

        // Collect form data

        formData.append(
            "itemType",
            document.getElementById("itemType").value
        );

        formData.append(
            "itemName",
            document.getElementById("itemName").value.trim()
        );

        formData.append(
            "category",
            document.getElementById("category").value
        );

        formData.append(
            "description",
            document.getElementById("description").value.trim()
        );

        formData.append(
            "location",
            document.getElementById("location").value.trim()
        );

        formData.append(
            "itemDate",
            document.getElementById("itemDate").value
        );

        formData.append(
            "contact",
            document.getElementById("contact").value.trim()
        );

        // Get selected image

        const selectedImage = itemImage
            ? itemImage.files[0]
            : null;

        if (selectedImage) {

            if (selectedImage.size > 5 * 1024 * 1024) {

                formMessage.textContent =
                    "Image must be smaller than 5 MB.";

                formMessage.style.color = "red";
                return;
            }

            formData.append("image", selectedImage);
        }

        // Show uploading message

        formMessage.textContent = "Uploading your report...";
        formMessage.style.color = "black";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Submitting...";
        }

        try {

            const response = await fetch("/api/items", {

                method: "POST",

                credentials: "same-origin",

                body: formData

            });

            // Read server response

            const responseText = await response.text();

            console.log("Upload HTTP Status:", response.status);
            console.log("Upload Server Response:", responseText);

            if (!response.ok) {

                throw new Error(
                    "HTTP " + response.status + ": " +
                    (responseText || "Unable to submit report")
                );

            }

            // Convert response into JSON

            let savedItem;

            try {
                savedItem = JSON.parse(responseText);
            } catch (parseError) {
                throw new Error(
                    "Server returned an unexpected response."
                );
            }

            // Success message

            formMessage.textContent =
                "Report submitted successfully! Item ID: " +
                savedItem.id;

            formMessage.style.color = "green";

            // Reset form

            reportForm.reset();

            if (imagePreview) {
                imagePreview.innerHTML = "";
            }

            console.log("Report saved successfully:", savedItem);

        } catch (error) {

            console.error("Upload Error:", error);

            formMessage.textContent =
                "Upload failed: " + error.message;

            formMessage.style.color = "red";

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Submit Report";
            }

        }

    });

}


// =============================================
// 4. COMMON ITEM CARD FUNCTION
// =============================================

function createItemCard(item, type) {

    const card = document.createElement("div");

    card.className = "item-card";

    // Status

    const status = document.createElement("span");

    status.className =
        type === "Lost" ? "status lost" : "status found";

    status.textContent = type.toUpperCase();

    // Item Image

    if (item.imageName) {

        const img = document.createElement("img");

        img.src =
            "/uploads/" + encodeURIComponent(item.imageName);

        img.alt = item.itemName || "Item image";

        img.style.width = "100%";
        img.style.maxWidth = "250px";
        img.style.height = "180px";
        img.style.objectFit = "cover";
        img.style.borderRadius = "8px";

        img.onerror = function() {
            img.style.display = "none";
        };

        card.appendChild(img);

    }

    // Item Name

    const heading = document.createElement("h3");

    heading.textContent = item.itemName || "-";

    // Description

    const description = document.createElement("p");

    description.textContent = item.description || "-";

    // Location

    const location = document.createElement("p");

    location.textContent = "Location: " + (item.location || "-");

    // Date

    const date = document.createElement("p");

    date.textContent = "Date: " + (item.itemDate || "-");

    // Contact

    const contact = document.createElement("p");

    contact.textContent = "Contact: " + (item.contact || "-");

    // View Details Button

    const detailsButton = document.createElement("a");

    detailsButton.href = "details.html?id=" + item.id;

    detailsButton.textContent = "View Details";

    detailsButton.className = "btn";

    detailsButton.style.display = "inline-block";
    detailsButton.style.marginTop = "10px";

    // Append Elements

    card.appendChild(status);
    card.appendChild(heading);
    card.appendChild(description);
    card.appendChild(location);
    card.appendChild(date);
    card.appendChild(contact);
    card.appendChild(detailsButton);

    return card;

}


// =============================================
// 5. DISPLAY LOST ITEMS
// =============================================

const itemsContainer = document.getElementById("itemsContainer");

if (
    itemsContainer &&
    window.location.pathname.endsWith("/lost.html")
) {

    async function loadLostItems() {

        try {

            const response = await fetch("/api/items");

            if (!response.ok) {
                throw new Error("Unable to load items");
            }

            const items = await response.json();

            const lostItems = items.filter(function(item) {
                return item.itemType === "Lost";
            });

            itemsContainer.innerHTML = "";

            if (lostItems.length === 0) {

                itemsContainer.textContent =
                    "No lost items reported yet.";

                return;
            }

            lostItems.slice().reverse().forEach(function(item) {

                itemsContainer.appendChild(
                    createItemCard(item, "Lost")
                );

            });

        } catch (error) {

            console.error(error);

            itemsContainer.textContent =
                "Unable to load lost items. Please try again.";

        }

    }

    loadLostItems();

}


// =============================================
// 6. DISPLAY FOUND ITEMS
// =============================================

const foundItemsContainer = document.getElementById("itemsContainer");

if (
    foundItemsContainer &&
    window.location.pathname.endsWith("/found.html")
) {

    async function loadFoundItems() {

        try {

            const response = await fetch("/api/items");

            if (!response.ok) {
                throw new Error("Unable to load items");
            }

            const items = await response.json();

            const foundItems = items.filter(function(item) {
                return item.itemType === "Found";
            });

            foundItemsContainer.innerHTML = "";

            if (foundItems.length === 0) {

                foundItemsContainer.textContent =
                    "No found items reported yet.";

                return;
            }

            foundItems.slice().reverse().forEach(function(item) {

                foundItemsContainer.appendChild(
                    createItemCard(item, "Found")
                );

            });

        } catch (error) {

            console.error(error);

            foundItemsContainer.textContent =
                "Unable to load found items. Please try again.";

        }

    }

    loadFoundItems();

}


// =============================================
// 7. HOMEPAGE - DATABASE ITEMS AND COUNTS
// =============================================

const homeLostItems = document.getElementById("homeLostItems");

const homeFoundItems = document.getElementById("homeFoundItems");

if (homeLostItems && homeFoundItems) {

    async function loadHomeItems() {

        try {

            const response = await fetch("/api/items");

            if (!response.ok) {
                throw new Error("Unable to fetch items");
            }

            const items = await response.json();

            const lostItems = items.filter(function(item) {
                return item.itemType === "Lost";
            });

            const foundItems = items.filter(function(item) {
                return item.itemType === "Found";
            });

            // Update Statistics

            const totalCount = document.getElementById("totalCount");
            const lostCount = document.getElementById("lostCount");
            const foundCount = document.getElementById("foundCount");

            if (totalCount) {
                totalCount.textContent = items.length;
            }

            if (lostCount) {
                lostCount.textContent = lostItems.length;
            }

            if (foundCount) {
                foundCount.textContent = foundItems.length;
            }

            // Display All Items

            displayHomeItems(
                lostItems,
                homeLostItems,
                "Lost"
            );

            displayHomeItems(
                foundItems,
                homeFoundItems,
                "Found"
            );

        } catch (error) {

            console.error(error);

            homeLostItems.textContent =
                "Unable to load lost items.";

            homeFoundItems.textContent =
                "Unable to load found items.";

        }

    }

    // Homepage Display Function

    function displayHomeItems(items, container, type) {

        container.innerHTML = "";

        if (items.length === 0) {

            container.textContent =
                "No " + type.toLowerCase() +
                " items reported yet.";

            return;
        }

        items.slice().reverse().forEach(function(item) {

            container.appendChild(
                createItemCard(item, type)
            );

        });

    }

    loadHomeItems();

}


// =============================================
// 8. ITEM DETAILS PAGE
// =============================================

const detailsContainer =
    document.getElementById("detailsContainer");

if (detailsContainer) {

    async function loadItemDetails() {

        try {

            const urlParams =
                new URLSearchParams(window.location.search);

            const itemId = urlParams.get("id");

            if (!itemId || !/^\d+$/.test(itemId)) {

                detailsContainer.textContent =
                    "Invalid item ID.";

                return;
            }

            const response = await fetch(
                "/api/items/" + itemId
            );

            if (!response.ok) {
                throw new Error("Item not found.");
            }

            const item = await response.json();

            detailsContainer.innerHTML = "";

            const card = document.createElement("div");

            card.className = "item-card";

            // Status

            const status = document.createElement("span");

            status.className =
                item.itemType === "Lost"
                    ? "status lost"
                    : "status found";

            status.textContent =
                (item.itemType || "ITEM").toUpperCase();

            // Image

            if (item.imageName) {

                const img = document.createElement("img");

                img.src =
                    "/uploads/" +
                    encodeURIComponent(item.imageName);

                img.alt = item.itemName || "Item image";

                img.style.width = "100%";
                img.style.maxWidth = "400px";
                img.style.height = "250px";
                img.style.objectFit = "contain";
                img.style.borderRadius = "10px";

                card.appendChild(img);

            }

            // Item Name

            const heading = document.createElement("h2");

            heading.textContent = item.itemName || "-";

            // Category

            const category = document.createElement("p");

            category.textContent =
                "Category: " + (item.category || "-");

            // Description

            const description = document.createElement("p");

            description.textContent =
                "Description: " + (item.description || "-");

            // Location

            const location = document.createElement("p");

            location.textContent =
                "Location: " + (item.location || "-");

            // Date

            const date = document.createElement("p");

            date.textContent =
                "Date: " + (item.itemDate || "-");

            // Contact

            const contact = document.createElement("p");

            contact.textContent =
                "Contact: " + (item.contact || "-");

            // Back Button

            const backButton = document.createElement("a");

            backButton.href = "index.html";

            backButton.textContent = "Back to Home";

            backButton.className = "btn";

            // Append Everything

            card.appendChild(status);
            card.appendChild(heading);
            card.appendChild(category);
            card.appendChild(description);
            card.appendChild(location);
            card.appendChild(date);
            card.appendChild(contact);
            card.appendChild(backButton);

            detailsContainer.appendChild(card);

        } catch (error) {

            console.error("Details Error:", error);

            detailsContainer.textContent =
                "Unable to load item details.";

        }

    }

    loadItemDetails();

}


// =============================================
// 9. JAVASCRIPT LOADED SUCCESSFULLY
// =============================================

console.log("CampusFind JavaScript Loaded Successfully!");
