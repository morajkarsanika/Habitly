
/* =========================================
   HABITLY - WEEK 3 JAVASCRIPT
   CodGen Frontend Internship
========================================= */


/* 1. SELECT HTML ELEMENTS */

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


/* 2. INITIAL DATA */

const defaultHabits = [
    {
        id: 1,
        name: "Daily Exercise",
        emoji: "🏃",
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
        name: "Read book",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 5,
        name: "Walking",
        emoji: "🚶",
        completedDates: []
    }
];


/* 3. LOAD DATA FROM LOCAL STORAGE */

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

        return parsedData.filter(habit =>
            habit &&
            Number.isFinite(habit.id) &&
            typeof habit.name === "string" &&
            typeof habit.emoji === "string" &&
            Array.isArray(habit.completedDates)
        );

    } catch (error) {

        console.error("Unable to load habits:", error);

        return defaultHabits.map(habit => ({
            ...habit,
            completedDates: []
        }));

    }

}

let habits = loadHabits();

let currentFilter = "all";


/* 4. SAVE DATA */

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyData",
            JSON.stringify(habits)
        );

    } catch (error) {

        console.error("Unable to save habits:", error);

        showMessage("Unable to save data. Check browser storage.", "error");

    }

}


/* 5. LOCAL DATE STRING */

function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    return date.toLocaleDateString("en-CA");

}


/* 6. DISPLAY CURRENT DATE */

function displayDate() {

    const today = new Date();

    currentDateElement.textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


/* 7. CHECK COMPLETION */

function isCompletedToday(habit) {

    return habit.completedDates.includes(
        getDateString()
    );

}


/* 8. CALCULATE STREAK */

function calculateStreak(completedDates) {

    const completed = new Set(completedDates);

    let streak = 0;

    const today = getDateString();

    const yesterday = getDateString(1);

    let startDay;

    if (completed.has(today)) {
        startDay = 0;
    } else if (completed.has(yesterday)) {
        startDay = 1;
    } else {
        return 0;
    }

    for (let i = startDay; ; i++) {

        if (completed.has(getDateString(i))) {
            streak++;
        } else {
            break;
        }

    }

    return streak;

}


/* 9. DISPLAY HABIT CARDS */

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


/* 10. RENDER ALL HABITS */

function renderHabits() {

    habitGrid.innerHTML = "";

    let filteredHabits = habits;

    if (currentFilter === "done") {

        filteredHabits = habits.filter(habit =>
            isCompletedToday(habit)
        );

    } else if (currentFilter === "pending") {

        filteredHabits = habits.filter(habit =>
            !isCompletedToday(habit)
        );

    }

    habitCount.textContent =
        `${habits.length} ${habits.length === 1 ? "Habit" : "Habits"}`;


    if (filteredHabits.length === 0) {

        emptyState.hidden = false;

        if (habits.length === 0) {
            emptyState.querySelector("h3").textContent =
                "No habits yet!";
            emptyState.querySelector("p").textContent =
                "Add your first habit to start building a better routine.";
        } else {
            emptyState.querySelector("h3").textContent =
                "No habits found!";
            emptyState.querySelector("p").textContent =
                "Try selecting another filter.";
        }

    } else {

        emptyState.hidden = true;

        filteredHabits.forEach(habit => {

            const card = createHabitCard(habit);

            habitGrid.appendChild(card);

        });

    }

}


/* 11. ADD NEW HABIT */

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

    const newHabit = {

        id: Date.now(),

        name: name,

        emoji: emoji,

        completedDates: []

    };

    habits.push(newHabit);

    saveHabits();

    currentFilter = "all";

    updateActiveFilter();

    habitForm.reset();

    habitInput.focus();

    showMessage("Habit added successfully!", "success");

    updateApp();

});


/* 12. COMPLETE OR UNDO HABIT */

function toggleHabit(id) {

    const habit = habits.find(item =>
        item.id === id
    );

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

    habits = habits.filter(habit =>
        habit.id !== id
    );

    saveHabits();

    showMessage("Habit deleted successfully.", "success");

    updateApp();

}


/* 14. FILTER HABITS */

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


/* 15. UPDATE SUMMARY STATISTICS */

function updateStats() {

    const total = habits.length;

    const completedToday = habits.filter(habit =>
        isCompletedToday(habit)
    ).length;

    doneTodayElement.textContent =
        `${completedToday}/${total}`;


    let bestStreak = 0;

    habits.forEach(habit => {

        const streak = calculateStreak(
            habit.completedDates
        );

        if (streak > bestStreak) {
            bestStreak = streak;
        }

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


/* 16. GENERATE WEEKLY CHART */

function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const days = [];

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

        const dateObject = new Date(
            date + "T12:00:00"
        );

        const dayName = dateObject.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        days.push({
            date,
            dayName,
            percentage
        });

    }


    /* CREATE EACH DAY COLUMN */

    days.forEach(day => {

        const dayColumn = document.createElement("div");

        dayColumn.className = "chart-day";


        /* Percentage */

        const percentageLabel =
            document.createElement("span");

        percentageLabel.className = "chart-percentage";

        percentageLabel.textContent =
            `${day.percentage}%`;


        /* Bar background */

        const barArea = document.createElement("div");

        barArea.className = "chart-bar-area";


        /* Actual progress bar */

        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.height = `${day.percentage}%`;


        if (day.date === getDateString()) {

            bar.classList.add("today");

        }


        /* Day name */

        const dayLabel = document.createElement("span");

        dayLabel.className = "chart-day-name";

        dayLabel.textContent = day.dayName;


        /* IMPORTANT: Correct nesting */

        barArea.appendChild(bar);

        dayColumn.appendChild(percentageLabel);

        dayColumn.appendChild(barArea);

        dayColumn.appendChild(dayLabel);


        weeklyChart.appendChild(dayColumn);

    });

}


/* 17. DISPLAY FORM MESSAGES */

let messageTimeout;

function showMessage(message, type) {

    formMessage.textContent = message;

    formMessage.className =
        `form-message ${type}`;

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

            quoteAuthor.textContent =
                `- ${data.author}`;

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


/* 20. INITIALIZE APPLICATION */

function initializeApp() {

    displayDate();

    updateActiveFilter();

    updateApp();

    loadDailyQuote();

}

initializeApp();
