
/* =========================================
   HABITLY - WEEK 4 JAVASCRIPT
   Dark Mode, Animations and Habit Tracking
========================================= */


/* 1. SELECT HTML ELEMENTS */

const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitEmoji = document.getElementById("habitEmoji");

const habitGrid = document.getElementById("habitGrid");
const habitCount = document.getElementById("habitCount");

const doneToday = document.getElementById("doneToday");
const bestStreak = document.getElementById("bestStreak");
const weeklyPercentage = document.getElementById("weeklyPercentage");

const currentDate = document.getElementById("currentDate");
const weeklyChart = document.getElementById("weeklyChart");

const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

const filterButtons = document.querySelectorAll(".filter-btn");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");


/* 2. STORAGE KEYS */

const HABIT_STORAGE_KEY = "habitlyData";
const THEME_STORAGE_KEY = "habitlyTheme";


/* 3. DEFAULT HABITS */

const defaultHabits = [
    {
        id: 1,
        name: "Daily Exercise",
        emoji: "💪",
        completedDates: []
    },
    {
        id: 2,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 3,
        name: "Learn Coding",
        emoji: "💻",
        completedDates: []
    },
    {
        id: 4,
        name: "Read Book",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 5,
        name: "Walking",
        emoji: "🏃",
        completedDates: []
    }
];


/* 4. APPLICATION DATA */

let habits = [];
let activeFilter = "all";
let messageTimer;


/* 5. DATE FUNCTIONS */

function getDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function normalizeDate(dateValue) {
    if (!dateValue) return null;

    const value = String(dateValue);

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const oldFormat = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

    if (oldFormat) {
        const month = oldFormat[1].padStart(2, "0");
        const day = oldFormat[2].padStart(2, "0");
        const year = oldFormat[3];

        return `${year}-${month}-${day}`;
    }

    return null;
}

function displayDate() {
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


/* 6. LOCAL STORAGE - HABITS */

function loadHabits() {
    try {
        const savedData = localStorage.getItem(HABIT_STORAGE_KEY);

        if (!savedData) {
            habits = defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));

            saveHabits();
            return;
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid habit data");
        }

        habits = parsedData.map((habit, index) => {
            let dates = habit.completedDates || habit.completed || [];

            if (!Array.isArray(dates)) {
                dates = [];
            }

            return {
                id: habit.id ?? Date.now() + index,
                name: habit.name || "New Habit",
                emoji: habit.emoji || "⭐",
                completedDates: [...new Set(
                    dates.map(normalizeDate).filter(Boolean)
                )]
            };
        });

    } catch (error) {
        console.error("Unable to load habits:", error);

        habits = defaultHabits.map(habit => ({
            ...habit,
            completedDates: []
        }));
    }
}

function saveHabits() {
    try {
        localStorage.setItem(
            HABIT_STORAGE_KEY,
            JSON.stringify(habits)
        );
    } catch (error) {
        console.error("Unable to save habits:", error);
        showMessage("Unable to save changes in this browser.");
    }
}


/* 7. DARK MODE */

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
        console.error("Unable to read saved theme:", error);
    }

    if (savedTheme === "dark" || savedTheme === "light") {
        applyTheme(savedTheme);
    } else {
        applyTheme(prefersDarkMode.matches ? "dark" : "light");
    }
}

themeToggle.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

    try {
        localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
        console.error("Unable to save theme:", error);
    }
});

/* Follow device theme only when user has not selected a theme. */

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
    prefersDarkMode.addEventListener("change", handleSystemThemeChange);
} else {
    prefersDarkMode.addListener(handleSystemThemeChange);
}


/* 8. COMPLETION CHECK */

function isCompletedToday(habit) {
    return habit.completedDates.includes(getDateString());
}


/* 9. STREAK CALCULATION */

function calculateStreak(habit) {
    const completedDates = [...new Set(habit.completedDates)]
        .sort()
        .reverse();

    if (completedDates.length === 0) {
        return 0;
    }

    const today = new Date();
    const todayString = getDateString(today);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayString = getDateString(yesterday);

    let currentDateToCheck;

    if (completedDates[0] === todayString) {
        currentDateToCheck = today;
    } else if (completedDates[0] === yesterdayString) {
        currentDateToCheck = yesterday;
    } else {
        return 0;
    }

    let streak = 0;

    for (const completedDate of completedDates) {
        if (getDateString(currentDateToCheck) !== completedDate) {
            break;
        }

        streak++;

        currentDateToCheck.setDate(
            currentDateToCheck.getDate() - 1
        );
    }

    return streak;
}


/* 10. CREATE HABIT CARD */

function createHabitCard(habit, index) {
    const completed = isCompletedToday(habit);
    const streak = calculateStreak(habit);

    const card = document.createElement("article");

    card.className = `habit-card ${completed ? "completed" : ""}`;
    card.style.animationDelay = `${index * 0.06}s`;

    const top = document.createElement("div");
    top.className = "habit-top";

    const icon = document.createElement("div");
    icon.className = "habit-icon";
    icon.textContent = habit.emoji;
    icon.setAttribute("aria-hidden", "true");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute(
        "aria-label",
        `Delete ${habit.name}`
    );
    deleteButton.title = `Delete ${habit.name}`;

    deleteButton.addEventListener("click", () => {
        deleteHabit(habit.id);
    });

    top.append(icon, deleteButton);

    const title = document.createElement("h3");
    title.textContent = habit.name;

    const streakText = document.createElement("p");
    streakText.className = "habit-streak";
    streakText.append("🔥 Current streak: ");

    const streakValue = document.createElement("span");
    streakValue.className = "changed";
    streakValue.textContent = `${streak} days`;

    streakText.appendChild(streakValue);

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "complete-btn";

    completeButton.textContent = completed
        ? "✓ Completed Today"
        : "Mark as Complete";

    completeButton.setAttribute(
        "aria-label",
        completed
            ? `Mark ${habit.name} as incomplete`
            : `Mark ${habit.name} as complete`
    );

    completeButton.setAttribute(
        "aria-pressed",
        String(completed)
    );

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
        streakText,
        completeButton
    );

    return card;
}


/* 11. RENDER HABITS */

function renderHabits() {
    habitGrid.innerHTML = "";

    let filteredHabits = [...habits];

    if (activeFilter === "done") {
        filteredHabits = habits.filter(isCompletedToday);
    }

    if (activeFilter === "pending") {
        filteredHabits = habits.filter(
            habit => !isCompletedToday(habit)
        );
    }

    habitCount.textContent =
        `${habits.length} ${habits.length === 1 ? "Habit" : "Habits"}`;

    if (filteredHabits.length === 0) {
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;

        filteredHabits.forEach((habit, index) => {
            const card = createHabitCard(habit, index);
            habitGrid.appendChild(card);
        });
    }
}


/* 12. ADD NEW HABIT */

habitForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = habitInput.value.trim();
    const emoji = habitEmoji.value;

    if (name.length === 0) {
        showMessage("Please enter a habit name.");
        return;
    }

    const alreadyExists = habits.some(
        habit => habit.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
        showMessage("This habit already exists.");
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: name,
        emoji: emoji,
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();

    activeFilter = "all";
    updateActiveFilter();
    updateApp();

    habitForm.reset();
    habitInput.focus();

    showMessage("Habit added successfully!");
});


/* 13. TOGGLE HABIT */

function toggleHabit(habitId) {
    const habit = habits.find(
        item => String(item.id) === String(habitId)
    );

    if (!habit) return;

    const today = getDateString();
    const completedIndex = habit.completedDates.indexOf(today);

    if (completedIndex === -1) {
        habit.completedDates.push(today);
        showMessage("Great job! Habit completed 🎉");
    } else {
        habit.completedDates.splice(completedIndex, 1);
        showMessage("Habit marked as pending.");
    }

    saveHabits();
    updateApp();
}


/* 14. DELETE HABIT */

function deleteHabit(habitId) {
    const habit = habits.find(
        item => String(item.id) === String(habitId)
    );

    if (!habit) return;

    const confirmed = window.confirm(
        `Are you sure you want to delete "${habit.name}"?`
    );

    if (!confirmed) return;

    habits = habits.filter(
        item => String(item.id) !== String(habitId)
    );

    saveHabits();
    updateApp();

    showMessage("Habit deleted successfully.");
}


/* 15. FILTER BUTTONS */

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        updateActiveFilter();
        renderHabits();
    });
});

function updateActiveFilter() {
    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === activeFilter;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}


/* 16. UPDATE STATISTICS */

function updateStats() {
    const completedToday = habits.filter(isCompletedToday).length;

    doneToday.textContent = completedToday;

    const highestStreak = habits.reduce(
        (highest, habit) => Math.max(
            highest,
            calculateStreak(habit)
        ),
        0
    );

    bestStreak.textContent = `${highestStreak} days`;

    const today = new Date();
    const lastSevenDays = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        lastSevenDays.push(getDateString(date));
    }

    let totalCompletions = 0;

    habits.forEach(habit => {
        totalCompletions += lastSevenDays.filter(
            date => habit.completedDates.includes(date)
        ).length;
    });

    const possibleCompletions = habits.length * 7;

    const percentage = possibleCompletions === 0
        ? 0
        : Math.round(
            (totalCompletions / possibleCompletions) * 100
        );

    weeklyPercentage.textContent = `${percentage}%`;
}


/* 17. WEEKLY CHART */

function renderWeeklyChart() {
    weeklyChart.innerHTML = "";

    const today = new Date();

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const dateString = getDateString(date);

        const completedCount = habits.filter(
            habit => habit.completedDates.includes(dateString)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        const dayContainer = document.createElement("div");
        dayContainer.className = "chart-day";

        if (i === 0) {
            dayContainer.classList.add("today");
        }

        const percentLabel = document.createElement("span");
        percentLabel.className = "chart-percent";
        percentLabel.textContent = `${percentage}%`;

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";
        bar.style.height = `${percentage}%`;

        track.appendChild(bar);

        const dayLabel = document.createElement("span");
        dayLabel.className = "chart-label";
        dayLabel.textContent = days[date.getDay()];

        dayContainer.append(
            percentLabel,
            track,
            dayLabel
        );

        weeklyChart.appendChild(dayContainer);
    }
}


/* 18. SHOW MESSAGE */

function showMessage(message) {
    formMessage.textContent = message;

    window.clearTimeout(messageTimer);

    messageTimer = window.setTimeout(() => {
        formMessage.textContent = "";
    }, 3000);
}


/* 19. DAILY QUOTE */

async function loadDailyQuote() {
    const fallbackQuotes = [
        {
            quote: "Small steps every day lead to big results.",
            author: "Habitly Motivation"
        },
        {
            quote: "Success is the sum of small efforts repeated daily.",
            author: "Robert Collier"
        },
        {
            quote: "Your habits decide your future.",
            author: "Habitly Motivation"
        },
        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        }
    ];

    const fallback = fallbackQuotes[
        Math.floor(Math.random() * fallbackQuotes.length)
    ];

    try {
        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote request failed");
        }

        const data = await response.json();

        quoteText.textContent = data.quote || fallback.quote;
        quoteAuthor.textContent = data.author || fallback.author;

    } catch (error) {
        console.error("Unable to load quote:", error);

        quoteText.textContent = fallback.quote;
        quoteAuthor.textContent = fallback.author;
    }
}


/* 20. UPDATE APPLICATION */

function updateApp() {
    renderHabits();
    updateStats();
    renderWeeklyChart();
}


/* 21. INITIALIZE APPLICATION */

function initializeApp() {
    loadTheme();
    loadHabits();

    displayDate();
    updateActiveFilter();

    updateApp();
    loadDailyQuote();
}

initializeApp();
