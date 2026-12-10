
/* =====================================
   1. INITIAL HABIT DATA
===================================== */

// Get today's date in local time
const today = new Date().toLocaleDateString('en-CA');

// Default habits for first-time visitors
const defaultHabits = [
    {
        id: 1,
        name: "Read Books",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 2,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 3,
        name: "Daily Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 5,
        name: "Learn Coding",
        emoji: "💻",
        completedDates: []
    }
];


// Load saved habits from localStorage
function loadHabits() {

    try {

        const savedData = localStorage.getItem("habitlyHabits");

        if (savedData === null) {
            return defaultHabits;
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid habit data");
        }

        return parsedData.filter(habit =>
            habit &&
            (typeof habit.id === "string" ||
             typeof habit.id === "number") &&
            typeof habit.name === "string" &&
            typeof habit.emoji === "string" &&
            Array.isArray(habit.completedDates) &&
            habit.completedDates.every(date =>
                typeof date === "string"
            )
        );

    } catch (error) {

        console.error("Error loading habits:", error);

        return defaultHabits;

    }
}


// Main habits array
let habits = loadHabits();


/* =====================================
   2. GET HTML ELEMENTS
===================================== */

const habitGrid = document.getElementById("habitGrid");

const habitForm = document.getElementById("habitForm");

const habitInput = document.getElementById("habitInput");

const habitEmoji = document.getElementById("habitEmoji");

const doneToday = document.getElementById("doneToday");

const habitCount = document.getElementById("habitCount");

const emptyState = document.getElementById("emptyState");

const formMessage = document.getElementById("formMessage");

const currentDate = document.getElementById("currentDate");


/* =====================================
   3. DISPLAY CURRENT DATE
===================================== */

currentDate.textContent = new Date().toLocaleDateString(
    'en-IN',
    {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }
);


/* =====================================
   4. SAVE HABITS
===================================== */

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );

        return true;

    } catch (error) {

        console.error("Error saving habits:", error);

        showMessage(
            "Unable to save data. Please check your browser storage.",
            true
        );

        return false;

    }

}


/* =====================================
   5. CREATE HABIT CARD
===================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


function createHabitCard(habit) {

    const isCompleted = habit.completedDates.includes(today);

    const safeName = escapeHTML(habit.name);

    const safeEmoji = escapeHTML(habit.emoji);

    return `

        <article class="habit-card ${isCompleted ? 'completed' : ''}">

            <div class="habit-top">

                <div class="habit-icon">
                    ${safeEmoji}
                </div>

                <button
                    class="delete-btn"
                    data-id="${escapeHTML(habit.id)}"
                    aria-label="Delete ${safeName}"
                    type="button"
                >
                    Delete
                </button>

            </div>

            <h3>${safeName}</h3>

            <p class="streak">
                🔥 ${habit.completedDates.length} Days Completed
            </p>

            <button
                class="complete-btn"
                data-id="${escapeHTML(habit.id)}"
                type="button"
                aria-pressed="${isCompleted}"
            >

                ${isCompleted ? '✓ Completed' : 'Complete'}

            </button>

        </article>

    `;

}


/* =====================================
   6. RENDER HABITS
===================================== */

function renderHabits() {

    // Generate all habit cards
    habitGrid.innerHTML = habits.map(createHabitCard).join("");

    // Update habit count
    habitCount.textContent =
        `${habits.length} ${habits.length === 1 ? 'Habit' : 'Habits'}`;

    // Update empty state
    emptyState.hidden = habits.length !== 0;

    // Update summary
    updateSummary();

}


/* =====================================
   7. UPDATE LIVE SUMMARY
===================================== */

function updateSummary() {

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    doneToday.textContent =
        `${completedCount}/${habits.length}`;

}


/* =====================================
   8. SHOW FORM MESSAGE
===================================== */

function showMessage(message, isError = false) {

    formMessage.textContent = message;

    formMessage.style.color = isError
        ? "#DC2626"
        : "#0F766E";

}


/* =====================================
   9. ADD NEW HABIT
===================================== */

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = habitInput.value.trim();

    const emoji = habitEmoji.value;

    // Check empty habit name
    if (name === "") {

        showMessage("Please enter a habit name.", true);

        habitInput.focus();

        return;

    }

    // Check duplicate habit name
    const duplicate = habits.some(habit =>
        habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        showMessage("This habit already exists!", true);

        habitInput.focus();

        return;

    }

    // Create new habit object
    const newHabit = {

        id: Date.now(),

        name: name,

        emoji: emoji,

        completedDates: []

    };

    // Add habit to array
    habits.push(newHabit);

    // Save and render
    saveHabits();

    renderHabits();

    // Clear input
    habitInput.value = "";

    habitEmoji.selectedIndex = 0;

    showMessage("Habit added successfully!");

    habitInput.focus();

});


/* =====================================
   10. COMPLETE / UNCOMPLETE HABIT
===================================== */

habitGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".complete-btn");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    const habit = habits.find(item =>
        String(item.id) === id
    );

    if (!habit) {
        return;
    }

    const completedIndex = habit.completedDates.indexOf(today);

    // Toggle completion
    if (completedIndex === -1) {

        habit.completedDates.push(today);

    } else {

        habit.completedDates.splice(completedIndex, 1);

    }

    // Save and update screen
    saveHabits();

    renderHabits();

});


/* =====================================
   11. DELETE HABIT
===================================== */

habitGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".delete-btn");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    const habit = habits.find(item =>
        String(item.id) === id
    );

    if (!habit) {
        return;
    }

    // Ask confirmation before deleting
    const confirmDelete = confirm(
        `Are you sure you want to delete "${habit.name}"?`
    );

    if (!confirmDelete) {
        return;
    }

    // Remove habit from array
    habits = habits.filter(item =>
        String(item.id) !== id
    );

    // Save and render
    saveHabits();

    renderHabits();

    showMessage("Habit deleted successfully!");

});


/* =====================================
   12. DAILY QUOTE
===================================== */

// Fallback quotes if API fails
const fallbackQuotes = [

    {
        quote: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    },

    {
        quote: "Success is the sum of small efforts repeated day in and day out.",
        author: "Robert Collier"
    },

    {
        quote: "The secret of getting ahead is getting started.",
        author: "Mark Twain"
    },

    {
        quote: "It always seems impossible until it's done.",
        author: "Nelson Mandela"
    },

    {
        quote: "Small steps every day lead to big results.",
        author: "Unknown"
    }

];


async function fetchDailyQuote() {

    const quoteElement = document.getElementById("dailyQuote");

    const authorElement = document.getElementById("quoteAuthor");

    quoteElement.textContent = "Loading your daily quote...";

    authorElement.textContent = "";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch quote");
        }

        const data = await response.json();

        quoteElement.textContent = `"${data.quote}"`;

        authorElement.textContent = `- ${data.author}`;

    } catch (error) {

        console.error("Quote API error:", error);

        // Select a fallback quote
        const randomIndex = Math.floor(
            Math.random() * fallbackQuotes.length
        );

        const quote = fallbackQuotes[randomIndex];

        quoteElement.textContent = `"${quote.quote}"`;

        authorElement.textContent = `- ${quote.author}`;

    }

}


/* =====================================
   13. INITIALIZE APPLICATION
===================================== */

function initializeApp() {

    renderHabits();

    fetchDailyQuote();

}


// Start the application
initializeApp();

