
/* =========================================
   HABITLY - WEEK 4 FINAL JAVASCRIPT
   CodGen Frontend Internship
   Original Week 3 functionality preserved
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

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");


/* 2. DEFAULT HABITS */

const defaultHabits = [
    { id: 1, name: "Daily Exercise", emoji: "🏃", completedDates: [] },
    { id: 2, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 3, name: "Learn Coding", emoji: "💻", completedDates: [] },
    { id: 4, name: "Read book", emoji: "📚", completedDates: [] },
    { id: 5, name: "Walking", emoji: "🚶", completedDates: [] }
];


/* 3. DATE FUNCTIONS */

function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function normalizeDate(value) {

    if (typeof value !== "string") return null;

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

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


/* 7. WEEK 4 - DARK MODE */

const THEME_STORAGE_KEY = "habitlyTheme";

const prefersDarkMode = window.matchMedia(
    "(prefers-color-scheme: dark)"
);


function applyTheme(theme) {

    const isDark = theme === "dark";

    document.body.setAttribute(
        "data-theme",
        isDark ? "dark" : "light"
    );

    themeIcon.textContent = isDark ? "☀️" : "🌙";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );

    themeToggle.setAttribute(
        "title",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

}


function loadTheme() {

    let savedTheme = null;

    try {

        savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    } catch (error) {

        console.error("Unable to load theme preference:", error);

    }

    if (savedTheme === "dark" || savedTheme === "light") {

        applyTheme(savedTheme);

    } else {

        applyTheme(
            prefersDarkMode.matches ? "dark" : "light"
        );

    }

}


/* Save user's theme selection */

themeToggle.addEventListener("click", function() {

    const currentTheme = document.body.getAttribute("data-theme");

    const newTheme = currentTheme === "dark"
        ? "light"
        : "dark";

    applyTheme(newTheme);

    try {

        localStorage.setItem(
            THEME_STORAGE_KEY,
            newTheme
        );

    } catch (error) {

        console.error("Unable to save theme preference:", error);

    }

});


/* Follow device theme only if user has not selected a theme */

function handleSystemThemeChange(event) {

    let savedTheme = null;

    try {

        savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    } catch (error) {

        console.error("Unable to read theme preference:", error);

    }

    if (savedTheme !== "dark" && savedTheme !== "light") {

        applyTheme(event.matches ? "dark" : "light");

    }

}


if (typeof prefersDarkMode.addEventListener === "function") {

    prefersDarkMode.addEventListener(
        "change",
        handleSystemThemeChange
    );

} else {

    // Support older browsers

    prefersDarkMode.addListener(handleSystemThemeChange);

}


/* 8. COMPLETION CHECK */

function isCompletedToday(habit) {

    return habit.completedDates.includes(getDateString());

}


/* 9. CALCULATE STREAK */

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


/* 10. WEEK 4 - TRACK STREAK CHANGES */

const previousStreaks = new Map();


/* 11. CREATE HABIT CARD */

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
    icon.setAttribute("aria-hidden", "true");

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.setAttribute(
        "aria-label",
        `Delete ${habit.name}`
    );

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
    flame.setAttribute("aria-hidden", "true");

    const streakText = document.createElement("span");
    streakText.className = "streak-number";

    streakText.textContent =
        `${streak} ${streak === 1 ? "Day" : "Days"} Streak`;

    /* Animate streak only when its value changes */

    const previousStreak = previousStreaks.get(habit.id);

    if (
        previousStreak !== undefined &&
        previousStreak !== streak
    ) {
        streakText.classList.add("streak-changed");
    }

    previousStreaks.set(habit.id, streak);

    streakElement.append(flame, streakText);

    const completeButton = document.createElement("button");

    completeButton.type = "button";
    completeButton.className = "complete-btn";

    completeButton.textContent = completed
        ? "✓ Completed"
        : "Complete";

    completeButton.setAttribute(
        "aria-label",
        completed
            ? `Undo completion of ${habit.name}`
            : `Mark ${habit.name} as complete`
    );

    completeButton.setAttribute(
        "aria-pressed",
        String(completed)
    );

    /* WEEK 4 - COMPLETE BUTTON ANIMATION */

    completeButton.addEventListener("click", () => {

        completeButton.classList.add("pop");
        completeButton.disabled = true;

        window.setTimeout(() => {

            toggleHabit(habit.id);

        }, 180);

    });

    card.append(
        top,
        title,
        streakElement,
        completeButton
    );

    return card;

}


/* 12. RENDER HABITS */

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


/* 13. ADD HABIT */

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


/* 14. COMPLETE / UNDO HABIT */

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


/* 15. DELETE HABIT */

function deleteHabit(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this habit?"
    );

    if (!confirmed) return;

    habits = habits.filter(habit => habit.id !== id);

    previousStreaks.delete(id);

    saveHabits();

    showMessage("Habit deleted successfully.", "success");

    updateApp();

}


/* 16. FILTERS */

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        updateActiveFilter();
        renderHabits();

    });

});


function updateActiveFilter() {

    filterButtons.forEach(button => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}


/* 17. SUMMARY STATISTICS */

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


/* 18. WEEKLY PROGRESS CHART */

function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const fragment = document.createDocumentFragment();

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

        const dayColumn = document.createElement("div");
        dayColumn.className = "chart-day";

        const percentageLabel = document.createElement("span");

        percentageLabel.className = "chart-percentage";
        percentageLabel.textContent = `${percentage}%`;

        const barArea = document.createElement("div");
        barArea.className = "chart-bar-area";

        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.height = `${Math.max(percentage, 2)}%`;

        if (i === 0) {
            bar.classList.add("today");
        }

        const dayLabel = document.createElement("span");

        dayLabel.className = "chart-day-name";
        dayLabel.textContent = dayName;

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


/* 19. FORM MESSAGES */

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


/* 20. DAILY MOTIVATION */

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


/* 21. UPDATE APPLICATION */

function updateApp() {

    renderHabits();

    updateStats();

    renderWeeklyChart();

}


/* 22. INITIALIZE */

function initializeApp() {

    loadTheme();

    displayDate();

    updateActiveFilter();

    updateApp();

    loadDailyQuote();

}

initializeApp();
