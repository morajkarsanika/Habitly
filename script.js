
/* ==========================================
   HABITLY - WEEK 3
   Streaks, Chart and Filters
========================================== */


/* 1. SELECT HTML ELEMENTS */

const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitEmoji = document.getElementById("habitEmoji");

const habitGrid = document.getElementById("habitGrid");
const emptyState = document.getElementById("emptyState");
const emptyTitle = document.getElementById("emptyTitle");
const emptyDescription = document.getElementById("emptyDescription");

const formMessage = document.getElementById("formMessage");

const doneTodayElement = document.getElementById("doneToday");
const bestStreakElement = document.getElementById("bestStreak");
const weeklyProgressElement = document.getElementById("weeklyProgress");

const habitCountElement = document.getElementById("habitCount");
const currentDateElement = document.getElementById("currentDate");

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

const weeklyChart = document.getElementById("weeklyChart");

const filterButtons = document.querySelectorAll(".filter-btn");


/* 2. LOCAL STORAGE KEY */

const STORAGE_KEY = "habitly_week2_habits";


/* 3. DEFAULT HABITS */

const defaultHabits = [
    {
        id: "habit-1",
        name: "Daily Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: "habit-2",
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: "habit-3",
        name: "Learn Coding",
        emoji: "💻",
        completedDates: []
    },
    {
        id: "habit-4",
        name: "Read book",
        emoji: "📚",
        completedDates: []
    },
    {
        id: "habit-5",
        name: "Walking",
        emoji: "🚶",
        completedDates: []
    }
];


/* 4. LOAD SAVED HABITS */

function loadHabits() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData === null) {

            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));

        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid habit data");
        }

        return parsedData
            .filter(habit =>
                habit &&
                typeof habit.id === "string" &&
                typeof habit.name === "string" &&
                typeof habit.emoji === "string" &&
                Array.isArray(habit.completedDates)
            )
            .map(habit => ({
                ...habit,

                completedDates: [
                    ...new Set(
                        habit.completedDates.filter(date =>
                            typeof date === "string" &&
                            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                            isValidDateString(date)
                        )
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


/* 5. MAIN HABITS ARRAY */

let habits = loadHabits();


/* 6. CURRENT FILTER */

let currentFilter = "all";


/* 7. DATE HELPER FUNCTIONS */

/*
   Returns date in YYYY-MM-DD format.

   Uses local time, not UTC.
*/

function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


/* Validate saved date strings */

function isValidDateString(dateString) {

    const date = new Date(
        dateString + "T12:00:00"
    );

    return !Number.isNaN(date.getTime()) &&
        dateString ===
        `${date.getFullYear()}-${String(
            date.getMonth() + 1
        ).padStart(2, "0")}-${String(
            date.getDate()
        ).padStart(2, "0")}`;

}


/* Convert date string to local Date */

function parseLocalDate(dateString) {

    const [year, month, day] =
        dateString.split("-").map(Number);

    return new Date(year, month - 1, day, 12);

}


/* 8. DISPLAY CURRENT DATE */

function displayCurrentDate() {

    currentDateElement.textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


/* 9. SAVE HABITS */

function saveHabits() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(habits)
        );

        return true;

    } catch (error) {

        console.error("Error saving habits:", error);

        showMessage(
            "Unable to save data. Check browser storage.",
            "error"
        );

        return false;

    }

}


/* 10. SHOW MESSAGE */

function showMessage(message, type = "success") {

    formMessage.textContent = message;

    formMessage.className =
        `form-message ${type}`;

}


/* ==========================================
   WEEK 3 FEATURE 1: STREAK CALCULATION
========================================== */


/* 11. CALCULATE CURRENT STREAK */

/*
   If today is completed:
   Start counting from today.

   If today is pending:
   Start counting from yesterday.

   If a day is missed:
   Stop counting.
*/

function calculateStreak(completedDates) {

    const completedSet = new Set(completedDates);

    const today = getDateString();

    let daysAgo = completedSet.has(today) ? 0 : 1;

    let streak = 0;

    while (true) {

        const date = getDateString(daysAgo);

        if (!completedSet.has(date)) {
            break;
        }

        streak++;

        daysAgo++;

    }

    return streak;

}


/* ==========================================
   WEEK 3 FEATURE 2: DYNAMIC HABIT CARDS
========================================== */


/* 12. CREATE HABIT CARD */

function createHabitCard(habit) {

    const today = getDateString();

    const isCompleted =
        habit.completedDates.includes(today);

    const streakCount =
        calculateStreak(habit.completedDates);


    /* Main card */

    const card = document.createElement("div");

    card.className = isCompleted
        ? "habit-card completed"
        : "habit-card";


    /* Top section */

    const top = document.createElement("div");

    top.className = "habit-top";


    /* Emoji */

    const icon = document.createElement("div");

    icon.className = "habit-icon";

    icon.textContent = habit.emoji;


    /* Delete button */

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-btn";

    deleteButton.textContent = "Delete";

    deleteButton.setAttribute(
        "aria-label",
        `Delete ${habit.name}`
    );

    deleteButton.addEventListener("click", function () {

        deleteHabit(habit.id);

    });


    top.appendChild(icon);
    top.appendChild(deleteButton);


    /* Habit name */

    const name = document.createElement("h3");

    name.textContent = habit.name;


    /* Streak display */

    const streak = document.createElement("p");

    streak.className = "streak";

    const flame = document.createElement("span");

    flame.textContent = "🔥";

    const streakText = document.createElement("span");

    streakText.innerHTML =
        `<strong class="streak-number">${streakCount}</strong> ${streakCount === 1 ? "Day" : "Days"} Streak`;


    streak.appendChild(flame);
    streak.appendChild(streakText);


    /* Complete button */

    const completeButton = document.createElement("button");

    completeButton.type = "button";

    completeButton.className = "complete-btn";

    completeButton.textContent = isCompleted
        ? "✓ Completed"
        : "Complete";

    completeButton.addEventListener("click", function () {

        toggleCompletion(habit.id);

    });


    /* Append all elements */

    card.appendChild(top);
    card.appendChild(name);
    card.appendChild(streak);
    card.appendChild(completeButton);

    return card;

}


/* ==========================================
   WEEK 3 FEATURE 3: FILTERS
========================================== */


/* 13. GET FILTERED HABITS */

function getFilteredHabits() {

    const today = getDateString();

    if (currentFilter === "done") {

        return habits.filter(habit =>
            habit.completedDates.includes(today)
        );

    }

    if (currentFilter === "pending") {

        return habits.filter(habit =>
            !habit.completedDates.includes(today)
        );

    }

    return habits;

}


/* 14. CHANGE ACTIVE FILTER */

function setActiveFilter(filter) {

    currentFilter = filter;

    filterButtons.forEach(button => {

        const isActive =
            button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

    renderHabits();

}


/* Filter button events */

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        setActiveFilter(button.dataset.filter);

    });

});


/* ==========================================
   WEEK 3 FEATURE 4: RENDER HABITS
========================================== */


/* 15. RENDER HABITS */

function renderHabits() {

    habitGrid.innerHTML = "";

    const filteredHabits = getFilteredHabits();


    /* Create cards */

    filteredHabits.forEach(habit => {

        const card = createHabitCard(habit);

        habitGrid.appendChild(card);

    });


    /* Empty state */

    emptyState.hidden = filteredHabits.length !== 0;


    if (habits.length === 0) {

        emptyTitle.textContent = "No habits yet!";

        emptyDescription.textContent =
            "Add your first habit and start building a better routine.";

    } else if (filteredHabits.length === 0) {

        if (currentFilter === "done") {

            emptyTitle.textContent =
                "No completed habits yet!";

            emptyDescription.textContent =
                "Complete a habit today to see it here.";

        } else {

            emptyTitle.textContent =
                "All habits completed! 🎉";

            emptyDescription.textContent =
                "Great work! You have completed all your habits today.";

        }

    }


    /* Total habit count */

    habitCountElement.textContent =
        `${habits.length} ${habits.length === 1 ? "Habit" : "Habits"}`;


    /* Update other sections */

    updateSummary();

    renderWeeklyChart();

}


/* ==========================================
   WEEK 3 FEATURE 5: ADD HABIT
========================================== */


/* 16. ADD NEW HABIT */

function addHabit(event) {

    event.preventDefault();

    const name = habitInput.value.trim();

    const emoji = habitEmoji.value;


    /* Empty validation */

    if (!name) {

        showMessage(
            "Please enter a habit name.",
            "error"
        );

        habitInput.focus();

        return;

    }


    /* Duplicate validation */

    const duplicate = habits.some(habit =>
        habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        showMessage(
            "This habit already exists. Try another name.",
            "error"
        );

        habitInput.focus();

        return;

    }


    /* New habit object */

    const newHabit = {

        id: (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        )
            ? crypto.randomUUID()
            : `habit-${Date.now()}-${Math.random().toString(36).slice(2)}`,

        name: name,

        emoji: emoji,

        completedDates: []

    };


    habits.push(newHabit);


    if (!saveHabits()) {

        habits.pop();

        return;

    }


    /* Keep the currently selected filter */

    renderHabits();

    showMessage(
        "Habit added successfully!",
        "success"
    );

    habitForm.reset();

    habitInput.focus();

}


/* ==========================================
   WEEK 3 FEATURE 6: COMPLETE / UNDO
========================================== */


/* 17. TOGGLE COMPLETION */

function toggleCompletion(habitId) {

    const today = getDateString();

    const habit = habits.find(item =>
        item.id === habitId
    );

    if (!habit) return;


    const alreadyCompleted =
        habit.completedDates.includes(today);


    const previousDates = [
        ...habit.completedDates
    ];


    if (alreadyCompleted) {

        /* Undo today's completion */

        habit.completedDates =
            habit.completedDates.filter(date =>
                date !== today
            );

        showMessage(
            "Habit marked as incomplete.",
            "success"
        );

    } else {

        /* Mark completed */

        habit.completedDates.push(today);

        showMessage(
            "Great job! Habit completed today. 🎉",
            "success"
        );

    }


    if (!saveHabits()) {

        habit.completedDates = previousDates;

        return;

    }


    /*
       Re-rendering applies the same filter.
       For example, a completed habit disappears
       from Pending automatically.
    */

    renderHabits();

}


/* ==========================================
   WEEK 3 FEATURE 7: DELETE HABIT
========================================== */


/* 18. DELETE HABIT */

function deleteHabit(habitId) {

    const habit = habits.find(item =>
        item.id === habitId
    );

    if (!habit) return;


    const confirmation = confirm(
        `Are you sure you want to delete "${habit.name}"?`
    );

    if (!confirmation) return;


    const previousHabits = habits;

    habits = habits.filter(item =>
        item.id !== habitId
    );


    if (!saveHabits()) {

        habits = previousHabits;

        return;

    }


    renderHabits();

    showMessage(
        "Habit deleted successfully.",
        "success"
    );

}


/* ==========================================
   WEEK 3 FEATURE 8: SUMMARY STATISTICS
========================================== */


/* 19. CALCULATE BEST CURRENT STREAK */

function calculateBestStreak() {

    if (habits.length === 0) return 0;

    return habits.reduce(function (highest, habit) {

        const currentStreak =
            calculateStreak(habit.completedDates);

        return Math.max(highest, currentStreak);

    }, 0);

}


/* 20. CALCULATE WEEKLY PROGRESS */

function calculateWeeklyProgress() {

    if (habits.length === 0) return 0;

    let totalCompleted = 0;

    /* Last seven days */

    for (let i = 0; i < 7; i++) {

        const date = getDateString(i);

        habits.forEach(function (habit) {

            if (habit.completedDates.includes(date)) {

                totalCompleted++;

            }

        });

    }


    const totalPossible = habits.length * 7;

    return Math.round(
        (totalCompleted / totalPossible) * 100
    );

}


/* 21. UPDATE SUMMARY */

function updateSummary() {

    const today = getDateString();


    /* Done Today */

    const completedToday = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;


    doneTodayElement.textContent =
        `${completedToday}/${habits.length}`;


    /* Best current streak */

    bestStreakElement.textContent =
        `${calculateBestStreak()} Days`;


    /* Weekly progress */

    weeklyProgressElement.textContent =
        `${calculateWeeklyProgress()}%`;

}


/* ==========================================
   WEEK 3 FEATURE 9: WEEKLY CHART
========================================== */


/* 22. GET LAST SEVEN DAYS */

function getLastSevenDays() {

    const days = [];

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const dateObject = parseLocalDate(date);

        const dayName = dateObject.toLocaleDateString(
            "en-IN",
            { weekday: "short" }
        );

        days.push({

            date: date,

            day: dayName,

            isToday: i === 0

        });

    }

    return days;

}


/* 23. CALCULATE DAILY COMPLETION PERCENTAGE */

function calculateDailyProgress(date) {

    if (habits.length === 0) return 0;

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(date)
    ).length;

    return Math.round(
        (completedCount / habits.length) * 100
    );

}


/* 24. RENDER WEEKLY CHART */

function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    const days = getLastSevenDays();


    days.forEach(function (day) {

        const percentage =
            calculateDailyProgress(day.date);


        /* Chart day container */

        const dayContainer = document.createElement("div");

        dayContainer.className = "chart-day";


        /* Percentage label */

        const percentageLabel =
            document.createElement("span");

        percentageLabel.className = "chart-percentage";

        percentageLabel.textContent =
            `${percentage}%`;


        /* Bar background */

        const barArea = document.createElement("div");

        barArea.className = "chart-bar-area";


        /* Actual progress bar */

        const bar = document.createElement("div");

        bar.className = day.isToday
            ? "chart-bar today"
            : "chart-bar";


        bar.style.height = `${percentage}%`;

        bar.setAttribute("role", "img");

        bar.setAttribute(
            "aria-label",
            `${day.day}: ${percentage}% completed`
        );


        /* Day name */

        const dayName = document.createElement("span");

        dayName.className = "chart-day-name";

        dayName.textContent = day.day;


        /* Append elements */

        barArea.appendChild(bar);

        dayContainer.appendChild(percentageLabel);

        dayContainer.appendChild(barArea);

        dayContainer.appendChild(dayName);


        weeklyChart.appendChild(dayContainer);

    });

}


/* ==========================================
   WEEK 2 FEATURE: DAILY QUOTE
========================================== */


/* 25. FALLBACK QUOTES */

const fallbackQuotes = [

    {
        quote: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    },

    {
        quote: "It always seems impossible until it's done.",
        author: "Nelson Mandela"
    },

    {
        quote: "Nothing will work unless you do.",
        author: "Maya Angelou"
    },

    {
        quote: "The secret of getting ahead is getting started.",
        author: "Mark Twain"
    },

    {
        quote: "Success is the sum of small efforts repeated day in and day out.",
        author: "Robert Collier"
    }

];


/* 26. LOAD DAILY QUOTE */

async function loadDailyQuote() {

    quoteText.textContent =
        "Loading your daily motivation...";

    quoteAuthor.textContent = "";


    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {

            throw new Error("Unable to fetch quote");

        }


        const data = await response.json();


        if (!data.quote || !data.author) {

            throw new Error("Invalid quote response");

        }


        quoteText.textContent =
            `"${data.quote}"`;

        quoteAuthor.textContent =
            `- ${data.author}`;


    } catch (error) {

        console.error("Quote loading error:", error);


        const randomIndex = Math.floor(
            Math.random() * fallbackQuotes.length
        );

        const quote = fallbackQuotes[randomIndex];


        quoteText.textContent =
            `"${quote.quote}"`;

        quoteAuthor.textContent =
            `- ${quote.author}`;

    }

}


/* ==========================================
   27. EVENT LISTENERS
========================================== */


/* Add habit form */

habitForm.addEventListener(
    "submit",
    addHabit
);


/* ==========================================
   28. INITIALIZE APPLICATION
========================================== */

function initializeHabitly() {

    displayCurrentDate();

    renderHabits();

    loadDailyQuote();

}


/* START APPLICATION */

initializeHabitly();
