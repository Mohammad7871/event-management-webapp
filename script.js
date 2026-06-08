// =========================================
// SCRIPT.JS — Event Horizon
// CS 224 Web Technologies, UET Peshawar
// =========================================

// --- INITIAL EVENTS DATA ---
// Pre-loaded events array of objects (as required)
var events = [
  {
    id: 1,
    name: "Tech Summit Peshawar",
    date: "2025-08-15",
    description: "Annual technology conference bringing together engineers, students, and industry leaders from across Pakistan."
  },
  {
    id: 2,
    name: "UET Career Fair",
    date: "2025-07-20",
    description: "Connect with top companies and explore internship and job opportunities in computer science and engineering."
  },
  {
    id: 3,
    name: "Web Dev Workshop",
    date: "2025-06-10",
    description: "Hands-on session covering MERN stack fundamentals, REST APIs, and deployment on cloud platforms."
  },
  {
    id: 4,
    name: "AI & ML Expo",
    date: "2024-03-05",
    description: "Past event showcasing student ML projects and research papers on artificial intelligence."
  }
];

// Counter to generate unique IDs for new events
var nextId = 5;

// --- HELPER: Check if a date is in the past ---
function isPast(dateStr) {
  var today = new Date();
  today.setHours(0, 0, 0, 0); // remove time portion
  var eventDate = new Date(dateStr);
  return eventDate < today;
}

// --- HELPER: Format date nicely ---
function formatDate(dateStr) {
  var options = { year: "numeric", month: "long", day: "numeric" };
  var date = new Date(dateStr + "T00:00:00"); // force local timezone
  return date.toLocaleDateString("en-US", options);
}

// --- HELPER: Sort events by date ascending ---
function sortEventsByDate(arr) {
  return arr.slice().sort(function(a, b) {
    return new Date(a.date) - new Date(b.date);
  });
}

// --- RENDER EVENTS ---
// Reads the events array and renders cards into #eventList
function renderEvents(list) {
  var container = document.getElementById("eventList");
  var noEventsMsg = document.getElementById("noEvents");
  var countBadge = document.getElementById("eventCount");

  container.innerHTML = ""; // clear previous cards

  if (list.length === 0) {
    noEventsMsg.classList.remove("hidden");
    countBadge.textContent = "0";
    return;
  }

  noEventsMsg.classList.add("hidden");
  countBadge.textContent = list.length;

  // Sort before rendering
  var sorted = sortEventsByDate(list);

  sorted.forEach(function(event) {
    var past = isPast(event.date);
    var cardClass = past ? "event-card past" : "event-card upcoming";

    var card = document.createElement("div");
    card.className = cardClass;
    card.setAttribute("data-id", event.id);

    card.innerHTML =
      '<div class="event-info">' +
        '<div class="event-name">' +
          escapeHTML(event.name) +
          (past ? '<span class="past-badge">Past</span>' : "") +
        "</div>" +
        '<div class="event-date">📅 ' + formatDate(event.date) + "</div>" +
        '<div class="event-desc">' + escapeHTML(event.description) + "</div>" +
      "</div>" +
      '<button class="delete-btn" onclick="deleteEvent(' + event.id + ')" title="Delete event">✕</button>';

    container.appendChild(card);
  });
}

// --- INITIAL RENDER on page load ---
function init() {
  // Set footer year dynamically
  document.getElementById("footerYear").textContent = new Date().getFullYear();

  // Render the pre-loaded events
  renderEvents(events);
}

// --- ADD EVENT ---
// Reads form inputs, validates, adds to array, re-renders
function addEvent() {
  var nameInput = document.getElementById("eventName");
  var dateInput = document.getElementById("eventDate");
  var descInput = document.getElementById("eventDesc");
  var warning = document.getElementById("formWarning");

  var name = nameInput.value.trim();
  var date = dateInput.value.trim();
  var desc = descInput.value.trim();

  // Validate — all fields required
  if (!name || !date || !desc) {
    warning.classList.remove("hidden");
    return;
  }

  // Hide warning if it was showing
  warning.classList.add("hidden");

  // Create new event object
  var newEvent = {
    id: nextId++,
    name: name,
    date: date,
    description: desc
  };

  // Push to events array
  events.push(newEvent);

  // Clear form fields
  nameInput.value = "";
  dateInput.value = "";
  descInput.value = "";

  // Get current search query so filter stays active after add
  var query = document.getElementById("searchInput").value.trim().toLowerCase();
  var filtered = filterEvents(query);

  renderEvents(filtered);
}

// --- DELETE EVENT ---
// Removes event by ID from the array and re-renders
function deleteEvent(id) {
  events = events.filter(function(event) {
    return event.id !== id;
  });

  // Re-apply any active search filter after deletion
  var query = document.getElementById("searchInput").value.trim().toLowerCase();
  var filtered = filterEvents(query);
  renderEvents(filtered);
}

// --- FILTER EVENTS ---
// Returns filtered array based on search query (name or date)
function filterEvents(query) {
  if (!query) return events;
  return events.filter(function(event) {
    var nameMatch = event.name.toLowerCase().includes(query);
    var dateMatch = formatDate(event.date).toLowerCase().includes(query);
    var rawDateMatch = event.date.includes(query);
    return nameMatch || dateMatch || rawDateMatch;
  });
}

// --- SEARCH INPUT LISTENER ---
// Live filtering as user types
document.getElementById("searchInput").addEventListener("input", function() {
  var query = this.value.trim().toLowerCase();
  var filtered = filterEvents(query);
  renderEvents(filtered);
});

// --- HIDE WARNING when user starts typing in any field ---
["eventName", "eventDate", "eventDesc"].forEach(function(id) {
  document.getElementById(id).addEventListener("input", function() {
    document.getElementById("formWarning").classList.add("hidden");
  });
});

// --- SECURITY: Escape HTML to prevent XSS ---
function escapeHTML(str) {
  var div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// --- KICK OFF ---
init();
