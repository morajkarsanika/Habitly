
/* =========================================
   HABITLY - WEEK 3 FINAL JAVASCRIPT
   CodGen Frontend Internship
========================================= */


/* 1. SELECT ELEMENTS */

const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitEmoji = document.getElementById("habitEmoji");

const habitGrid = document.getElementById("habitGrid");
const habitCount = document.getElementById("habitCount");

const doneTodayElement = document.getElementById("doneToday");
const bestStreakElement = document.getElementById("bestStreak");
const weeklyPercentageElement = document.getElementById("weeklyPercentage");

const currentDateElement = document.getElementById("currentDate");
const weeklyChart = document.getElementById("weeklyChart");

const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

const filterButtons = document.querySelectorAll(".filter-btn");


/* 2. DEFAULT HABITS */

const defaultHabits = [
    { id: 1, name: "Daily Exercise", emoji: "🏃", completedDates: [] },
    { id: 2, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 3, name: "Learn Coding", emoji: "💻", completedDates: [] },
    { id: 4, name: "Read book", emoji: "📚", completedDates: [] },
    { id: 5, name: "Walking", emoji: "🚶", completedDates: [] }
];


/* 3. DATE FUNCTIONS */

// Generate local date in YYYY-MM-DD format.
// Does not depend on browser locale.

function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Normalize dates from older saved data.

function normalizeDate(value) {

    if (typeof value !== "string") return null;

    // Already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    // Older MM/DD/YYYY format
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

    if (match) {
        return `${match[3]}-${String(match[1]).padStart(2, "0")}-${String(match[2]).padStart(2, "0")}`;
    }

    return null;
}


/* 4. LOAD HABITS */

function loadHabits() {

    try {

        const savedData = localStorage.getItem("habitlyData");

        if (savedData === null) {
            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return [];
        }

        return parsedData
            .filter(habit =>
                habit &&
                Number.isFinite(habit.id) &&
                typeof habit.name === "string" &&
                typeof habit.emoji === "string" &&
                Array.isArray(habit.completedDates)
            )
            .map(habit => ({
                ...habit,
                completedDates: [
                    ...new Set(
                        habit.completedDates
                            .map(normalizeDate)
                            .filter(Boolean)
                    )
                ]
            }));

    } catch (error) {

        console.error("Error loading habits:", error);

        return defaultHabits.map(habit => ({
            ...habit,
            completedDates: []
        }));

    }

}

let habits = loadHabits();

let currentFilter = "all";


/* 5. SAVE HABITS */

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyData",
            JSON.stringify(habits)
        );

    } catch (error) {

        console.error("Error saving habits:", error);

        showMessage("Unable to save data.", "error");

    }

}


/* 6. DISPLAY DATE */

function displayDate() {

    currentDateElement.textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


/* 7. COMPLETION CHECK */

function isCompletedToday(habit) {

    return habit.completedDates.includes(getDateString());

}


/* 8. CALCULATE STREAK */

function calculateStreak(completedDates) {

    const completed = new Set(completedDates);

    let startDay;

    if (completed.has(getDateString(0))) {
        startDay = 0;
    } else if (completed.has(getDateString(1))) {
        startDay = 1;
    } else {
        return 0;
    }

    let streak = 0;

    for (let i = startDay; ; i++) {

        if (completed.has(getDateString(i))) {
            streak++;
        } else {
            break;
        }

    }

    return streak;

}


/* 9. CREATE HABIT CARD */

function createHabitCard(habit) {

    const completed = isCompletedToday(habit);
    const streak = calculateStreak(habit.completedDates);

    const card = document.createElement("div");

    card.className = completed
        ? "habit-card completed"
        : "habit-card";

    const top = document.createElement("div");
    top.className = "habit-top";

    const icon = document.createElement("div");
    icon.className = "habit-icon";
    icon.textContent = habit.emoji;

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
        deleteHabit(habit.id);
    });

    top.append(icon, deleteButton);

    const title = document.createElement("h3");
    title.textContent = habit.name;

    const streakElement = document.createElement("div");
    streakElement.className = "streak";

    const flame = document.createElement("span");
    flame.textContent = "🔥";

    const streakText = document.createElement("span");
    streakText.className = "streak-number";

    streakText.textContent =
        `${streak} ${streak === 1 ? "Day" : "Days"} Streak`;

    streakElement.append(flame, streakText);

    const completeButton = document.createElement("button");

    completeButton.type = "button";
    completeButton.className = "complete-btn";

    completeButton.textContent = completed
        ? "✓ Completed"
        : "Complete";

    completeButton.addEventListener("click", () => {
        toggleHabit(habit.id);
    });

    card.append(
        top,
        title,
        streakElement,
        completeButton
    );

    return card;

}


/* 10. RENDER HABITS */

function renderHabits() {

    habitGrid.innerHTML = "";

    let filteredHabits = habits;

    if (currentFilter === "done") {

        filteredHabits = habits.filter(isCompletedToday);

    } else if (currentFilter === "pending") {

        filteredHabits = habits.filter(
            habit => !isCompletedToday(habit)
        );

    }

    habitCount.textContent =
        `${habits.length} ${habits.length === 1 ? "Habit" : "Habits"}`;

    if (filteredHabits.length === 0) {

        emptyState.hidden = false;

        if (habits.length === 0) {

            emptyState.querySelector("h3").textContent = "No habits yet!";

            emptyState.querySelector("p").textContent =
                "Add your first habit to start building a better routine.";

        } else {

            emptyState.querySelector("h3").textContent = "No habits found!";

            emptyState.querySelector("p").textContent =
                "Try selecting another filter.";

        }

        return;

    }

    emptyState.hidden = true;

    filteredHabits.forEach(habit => {

        habitGrid.appendChild(createHabitCard(habit));

    });

}


/* 11. ADD HABIT */

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = habitInput.value.trim();
    const emoji = habitEmoji.value;

    if (!name) {
        showMessage("Please enter a habit name.", "error");
        return;
    }

    const duplicate = habits.some(habit =>
        habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showMessage("This habit already exists!", "error");
        return;
    }

    habits.push({
        id: Date.now(),
        name,
        emoji,
        completedDates: []
    });

    saveHabits();

    currentFilter = "all";
    updateActiveFilter();

    habitForm.reset();
    habitInput.focus();

    showMessage("Habit added successfully!", "success");

    updateApp();

});


/* 12. COMPLETE / UNDO HABIT */

function toggleHabit(id) {

    const habit = habits.find(item => item.id === id);

    if (!habit) return;

    const today = getDateString();

    const index = habit.completedDates.indexOf(today);

    if (index !== -1) {

        habit.completedDates.splice(index, 1);

        showMessage("Habit marked as pending.", "success");

    } else {

        habit.completedDates.push(today);

        showMessage("Great job! Habit completed.", "success");

    }

    saveHabits();
    updateApp();

}


/* 13. DELETE HABIT */

function deleteHabit(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this habit?"
    );

    if (!confirmed) return;

    habits = habits.filter(habit => habit.id !== id);

    saveHabits();

    showMessage("Habit deleted successfully.", "success");

    updateApp();

}


/* 14. FILTERS */

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        updateActiveFilter();
        renderHabits();

    });

});


function updateActiveFilter() {

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

}


/* 15. SUMMARY STATISTICS */

function updateStats() {

    const total = habits.length;

    const completedToday = habits.filter(
        isCompletedToday
    ).length;

    doneTodayElement.textContent =
        `${completedToday}/${total}`;

    let bestStreak = 0;

    habits.forEach(habit => {

        bestStreak = Math.max(
            bestStreak,
            calculateStreak(habit.completedDates)
        );

    });

    bestStreakElement.textContent =
        `${bestStreak} ${bestStreak === 1 ? "Day" : "Days"}`;


    let totalWeeklyCompletions = 0;

    for (let day = 0; day < 7; day++) {

        const date = getDateString(day);

        totalWeeklyCompletions += habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

    }

    const weeklyPercentage = total === 0
        ? 0
        : Math.round(
            (totalWeeklyCompletions / (total * 7)) * 100
        );

    weeklyPercentageElement.textContent =
        `${weeklyPercentage}%`;

}


/* 16. WEEKLY PROGRESS CHART */

function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const fragment = document.createDocumentFragment();

    // Oldest day first, today last.

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round(
                (completedCount / habits.length) * 100
            );

        const dateObject = new Date(date + "T12:00:00");

        const dayName = dateObject.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        // Day column

        const dayColumn = document.createElement("div");
        dayColumn.className = "chart-day";

        // Percentage

        const percentageLabel = document.createElement("span");

        percentageLabel.className = "chart-percentage";
        percentageLabel.textContent = `${percentage}%`;

        // Bar background

        const barArea = document.createElement("div");
        barArea.className = "chart-bar-area";

        // Progress bar

        const bar = document.createElement("div");

        bar.className = "chart-bar";

        // Minimum 3px ensures zero values remain visible.
        bar.style.height = `${Math.max(percentage, 2)}%`;

        if (i === 0) {
            bar.classList.add("today");
        }

        // Day name

        const dayLabel = document.createElement("span");

        dayLabel.className = "chart-day-name";
        dayLabel.textContent = dayName;

        // Correct element nesting

        barArea.appendChild(bar);

        dayColumn.append(
            percentageLabel,
            barArea,
            dayLabel
        );

        fragment.appendChild(dayColumn);

    }

    weeklyChart.appendChild(fragment);

    console.log(
        "Weekly chart rendered:",
        weeklyChart.children.length,
        "days"
    );

}


/* 17. FORM MESSAGES */

let messageTimeout;

function showMessage(message, type) {

    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {

        formMessage.textContent = "";
        formMessage.className = "form-message";

    }, 3000);

}


/* 18. DAILY MOTIVATION */

async function loadDailyQuote() {

    const fallbackQuotes = [

        {
            quote: "Nothing will work unless you do.",
            author: "Maya Angelou"
        },

        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },

        {
            quote: "The secret of getting ahead is getting started.",
            author: "Mark Twain"
        }

    ];

    const fallback = fallbackQuotes[
        new Date().getDate() % fallbackQuotes.length
    ];

    quoteText.textContent = fallback.quote;
    quoteAuthor.textContent = `- ${fallback.author}`;

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote request failed");
        }

        const data = await response.json();

        if (data.quote && data.author) {

            quoteText.textContent = data.quote;
            quoteAuthor.textContent = `- ${data.author}`;

        }

    } catch (error) {

        console.log("Using offline motivational quote.");

    }

}


/* 19. UPDATE APPLICATION */

function updateApp() {

    renderHabits();

    updateStats();

    renderWeeklyChart();

}


/* 20. INITIALIZE */

function initializeApp() {

    displayDate();

    updateActiveFilter();

    updateApp();

    loadDailyQuote();

}

initializeApp();
