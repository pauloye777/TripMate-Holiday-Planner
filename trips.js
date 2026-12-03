const STORAGE_KEY = "tripmateTrips";

const savedTripsContainer = document.getElementById("savedTripsContainer");
const tripsSummary = document.getElementById("tripsSummary");
const tripsStatus = document.getElementById("tripsStatus");
const clearAllTripsBtn = document.getElementById("clearAllTripsBtn");
const searchTripsInput = document.getElementById("searchTripsInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

let activeSearchTerm = "";

function getTrips() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return [];
    }

    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && parsed.length !== undefined) {
        return parsed;
    }
    return [];
}

function saveTrips(trips) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    return true;
}

function getFilteredTrips(trips, query) {
    const cleanQuery = (query || "").trim().toLowerCase();
    if (!cleanQuery) {
        return trips;
    }

    const matches = [];
    for (let i = 0; i < trips.length; i++) {
        const trip = trips[i];
        const dest = (trip.destination || "").toLowerCase();
        const accom = (trip.accommodation || "").toLowerCase();
        const trans = (trip.transport || "").toLowerCase();
        const notes = (trip.notes || "").toLowerCase();
        const activitiesText = trip.activities ? trip.activities.join(", ").toLowerCase() : "";

        if (
            dest.indexOf(cleanQuery) !== -1 ||
            accom.indexOf(cleanQuery) !== -1 ||
            trans.indexOf(cleanQuery) !== -1 ||
            notes.indexOf(cleanQuery) !== -1 ||
            activitiesText.indexOf(cleanQuery) !== -1
        ) {
            matches.push(trip);
        }
    }
    return matches;
}

function updateTripNotes(tripId, newNotes) {
    const trips = getTrips();
    for (let i = 0; i < trips.length; i++) {
        if (trips[i].id === tripId) {
            trips[i].notes = newNotes.trim();
            saveTrips(trips);
            renderTrips();
            if (tripsStatus) {
                tripsStatus.textContent = "Updated notes for " + (trips[i].destination || "trip") + ".";
            }
            return;
        }
    }
}

function deleteTrip(tripId) {
    const trips = getTrips();
    let removedName = "destination";
    const updatedTrips = [];

    for (let i = 0; i < trips.length; i++) {
        if (trips[i].id === tripId) {
            removedName = trips[i].destination || "destination";
        } else {
            updatedTrips.push(trips[i]);
        }
    }

    saveTrips(updatedTrips);
    renderTrips();
    if (tripsStatus) {
        tripsStatus.textContent = "Removed trip to " + removedName + ".";
    }
}

function clearAllTrips() {
    const trips = getTrips();
    if (trips.length === 0) {
        if (tripsStatus) {
            tripsStatus.textContent = "There are no saved trips to clear.";
        }
        return;
    }

    localStorage.removeItem(STORAGE_KEY);
    activeSearchTerm = "";
    if (searchTripsInput) {
        searchTripsInput.value = "";
    }
    renderTrips();
    if (tripsStatus) {
        tripsStatus.textContent = "All saved trips have been cleared.";
    }
}

function addField(parent, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value));
    parent.appendChild(p);
}

function renderTrips() {
    if (!savedTripsContainer) {
        return;
    }

    const allTrips = getTrips();
    const visibleTrips = getFilteredTrips(allTrips, activeSearchTerm);
    savedTripsContainer.innerHTML = "";

    if (tripsSummary) {
        if (activeSearchTerm) {
            tripsSummary.textContent =
                "Showing " + visibleTrips.length + " of " + allTrips.length + " Saved Trips";
        } else {
            tripsSummary.textContent = "Total Saved Trips: " + allTrips.length;
        }
    }

    if (allTrips.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No saved trips yet. Head to Plan a Trip to add one.";
        savedTripsContainer.appendChild(emptyMessage);
        return;
    }

    if (visibleTrips.length === 0) {
        const noMatchMessage = document.createElement("p");
        noMatchMessage.textContent = "No trips matched \"" + activeSearchTerm + "\".";
        savedTripsContainer.appendChild(noMatchMessage);
        return;
    }

    for (let i = 0; i < visibleTrips.length; i++) {
        const trip = visibleTrips[i];
        const card = document.createElement("div");
        card.className = "card";

        const heading = document.createElement("h3");
        heading.textContent = trip.destination || "Saved Trip";
        card.appendChild(heading);

        let dateRange = "Not set";
        if (trip.departure && trip.returnDate) {
            dateRange = trip.departure + " to " + trip.returnDate;
        } else if (trip.departure) {
            dateRange = trip.departure;
        } else if (trip.returnDate) {
            dateRange = trip.returnDate;
        }

        addField(card, "Dates", dateRange);
        addField(card, "Travellers", String(trip.travellers || 1));
        addField(card, "Accommodation", trip.accommodation || "Not set");
        addField(card, "Transport", trip.transport || "Not set");

        let activityList = "None selected";
        if (trip.activities && trip.activities.length > 0) {
            activityList = trip.activities.join(", ");
        }
        addField(card, "Activities", activityList);

        addField(card, "Notes", trip.notes ? trip.notes : "None");

        const budgetAmount = Number(trip.totalBudget) || 0;
        addField(card, "Total Budget", "€" + budgetAmount.toFixed(2));

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "secondary-btn";
        editBtn.textContent = "Edit Notes";
        editBtn.style.marginTop = "12px";
        editBtn.style.marginRight = "8px";
        editBtn.addEventListener("click", function () {
            const updated = prompt("Update notes for " + (trip.destination || "this trip") + ":", trip.notes || "");
            if (updated !== null) {
                updateTripNotes(trip.id, updated);
            }
        });
        card.appendChild(editBtn);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "danger-btn";
        deleteBtn.textContent = "Delete Trip";
        deleteBtn.style.marginTop = "12px";
        deleteBtn.addEventListener("click", function () {
            deleteTrip(trip.id);
        });
        card.appendChild(deleteBtn);

        savedTripsContainer.appendChild(card);
    }
}

if (searchTripsInput) {
    searchTripsInput.addEventListener("input", function () {
        activeSearchTerm = searchTripsInput.value;
        renderTrips();
    });
}

if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", function () {
        activeSearchTerm = "";
        if (searchTripsInput) {
            searchTripsInput.value = "";
        }
        if (tripsStatus) {
            tripsStatus.textContent = "Search filter cleared.";
        }
        renderTrips();
    });
}

if (clearAllTripsBtn) {
    clearAllTripsBtn.addEventListener("click", clearAllTrips);
}

document.addEventListener("DOMContentLoaded", renderTrips);