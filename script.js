
const clock = document.getElementById("clock");
const dateDisplay = document.getElementById("date");
const themeToggle = document.getElementById("theme-toggle");
const dashboardContainer = document.querySelector(".container");
const mathSubjectPanel = document.getElementById("math-subject-panel");
const physicsSubjectPanel = document.getElementById("phy-subject-panel");
const programmingSubjectPanel = document.getElementById("programming-subject-panel");

const checkboxes = [
    ...document.querySelectorAll(".task input[type='checkbox']")
];

const subcheckboxes = [
    ...document.querySelectorAll(".syllabus-task input[type='checkbox']")
];

const mathSyllabusTasks = [
    ...document.querySelectorAll(".subject-grid-math .syllabus-task")
];

const physicsSyllabusTasks = [
    ...document.querySelectorAll(".subject-grid-physics .syllabus-task")
];

const programmingCheckboxes = [
    ...document.querySelectorAll(".subject-grid-program .syllabus-task input[type='checkbox']")
];

const programmingTopicInputs = [
    ...document.querySelectorAll(".subject-grid-program .syllabus-topic-input")
];

const programmingTopicTitle = document.querySelector(".syllabus-topic-title");

const roadmapCards = [
    ...document.querySelectorAll(".roadmap-card")
];

const STORAGE_KEY = "learning-dashboard-progress";
const THEME_KEY = "learning-dashboard-theme";
const PROGRAMMING_STORAGE_KEY = "learning-dashboard-programming-syllabus";


// 1. CLOCK & DATE


function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    dateDisplay.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

updateClock(); // called directly
setInterval(updateClock, 1000); // called repeatedly


// 2. SAVE & LOAD CHECKLIST


function saveProgress() {
    const progress = checkboxes.map(box => box.checked);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(progress)
    );
    // to set the item in localStorage
}

function loadProgress() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "null"
        );
        // to get the item from localStorage

        if (!Array.isArray(saved)) return;

        checkboxes.forEach((box, index) => {
            box.checked = saved[index] === true;
        });
    } catch (error) {
        console.warn("Could not load saved progress.", error);
    }
}


// 3. UPDATE ROADMAP


function updateDashboard() {
    let completedTasks = 0;

    roadmapCards.forEach(card => {
        const tasks = [
            ...card.querySelectorAll(".task input")
        ];

        const completed = tasks.filter(
            task => task.checked
        ).length;

        completedTasks += completed;

        const status = card.querySelector(".stage-status");

        card.classList.remove("completed", "in-progress"); // reset classes for if conditions below

        if (completed === tasks.length) {
            status.textContent = "COMPLETED";
            card.classList.add("completed");
        } else if (completed > 0) {
            status.textContent = "IN PROGRESS";
            card.classList.add("in-progress");
        } else {
            status.textContent = "NOT STARTED";
        }
    });

    const totalTasks = checkboxes.length;

    const percentage = totalTasks
        ? Math.round(completedTasks / totalTasks * 100)
        : 0;

    document.getElementById("overall-progress")
        .style.width = `${percentage}%`;

    document.getElementById("overall-count").textContent =
        `${completedTasks} / ${totalTasks} COMPLETED`;

    updateFocus();
}

// * MATH PRECENTAGE

function updateMathProgress() {
    const mathCheckboxes = mathSyllabusTasks.flatMap(task => [
        ...task.querySelectorAll("input[type='checkbox']")
    ]);
    const completedSubtasks = mathCheckboxes.filter(
        task => task.checked
    ).length;
    const percentage = mathCheckboxes.length
        ? Math.round(completedSubtasks / mathCheckboxes.length * 100)
        : 0;

    document.getElementById("math-progress").style.width = `${percentage}%`;
    document.querySelector(".subject-percent[data-subject='math']")
        .textContent = `${percentage}%`;
}

// * PHYSICS PERCENTAGE

function updatePhysicsProgress() {
    const physicsCheckboxes = physicsSyllabusTasks.flatMap(task => [
        ...task.querySelectorAll("input[type='checkbox']")
    ]);
    const completedSubtasks = physicsCheckboxes.filter(
        task => task.checked
    ).length;
    const percentage = physicsCheckboxes.length
        ? Math.round(completedSubtasks / physicsCheckboxes.length * 100)
        : 0;

    document.getElementById("physics-progress").style.width = `${percentage}%`;
    document.querySelector(".subject-percent[data-subject='physics']")
        .textContent = `${percentage}%`;
}

// * PROGRAMMING PERCENTAGE

function updateProgrammingProgress() {
    const completedTasks = programmingCheckboxes.filter(
        task => task.checked
    ).length;
    const percentage = programmingCheckboxes.length
        ? Math.round(completedTasks / programmingCheckboxes.length * 100)
        : 0;

    document.getElementById("programming-progress").style.width = `${percentage}%`;
    document.querySelector(".subject-percent[data-subject='programming']")
        .textContent = `${percentage}%`;
}

function saveProgrammingProgress() {
    const progress = programmingTopicInputs.map((input, index) => ({
        topic: input.value,
        completed: programmingCheckboxes[index].checked
    }));

    localStorage.setItem(PROGRAMMING_STORAGE_KEY, JSON.stringify(progress));
}

function loadProgrammingProgress() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(PROGRAMMING_STORAGE_KEY) || "null"
        );

        if (!Array.isArray(saved)) return;

        saved.forEach((task, index) => {
            if (index >= programmingTopicInputs.length || !task || typeof task !== "object") {
                return;
            }

            if (typeof task.topic === "string") {
                programmingTopicInputs[index].value = task.topic;
            }
            programmingCheckboxes[index].checked = task.completed === true;
        });
    } catch (error) {
        console.warn("Could not load saved programming syllabus.", error);
    }
}

function resizeProgrammingTopicTitle() {
    if (!programmingTopicTitle) return;

    const context = document.createElement("canvas").getContext("2d");
    if (!context) return;

    const styles = getComputedStyle(programmingTopicTitle);
    context.font = styles.font;
    const title = programmingTopicTitle.value || programmingTopicTitle.placeholder;
    programmingTopicTitle.style.width =
        `${Math.ceil(context.measureText(title).width + 2)}px`;
}

// 4. CURRENT FOCUS


function updateFocus() {
    const focusTitle = document.getElementById("focus-title");
    const focusDescription = document.getElementById(
        "focus-description"
    );
    const focusStatus = document.getElementById("focus-status");

    const activeStage = [...roadmapCards].reverse().find(card => {
        const tasks = [...card.querySelectorAll(".task input[type='checkbox']")];
        const completedTasks = tasks.filter(task => task.checked).length;

        return completedTasks > 0 && completedTasks < tasks.length;
    });

    const focusStage = activeStage || roadmapCards.find(card =>
        [...card.querySelectorAll(".task input[type='checkbox']")]
            .some(task => !task.checked)
    );
    const nextTask = focusStage
        ? [...focusStage.querySelectorAll(".task input[type='checkbox']")]
            .find(task => !task.checked)
        : null;

    if (!nextTask) {
        focusTitle.textContent = "All tasks completed!";
        focusDescription.textContent =
            "Review what you learned or create a new milestone.";
        focusStatus.textContent = "ROADMAP COMPLETED";
        return;
    }

    const card = nextTask.closest(".roadmap-card");
    const stageTitle = card.querySelector("h3").textContent;
    const taskTitle = nextTask.nextElementSibling.textContent;

    focusTitle.textContent = taskTitle;
    focusDescription.textContent = `Current stage: ${stageTitle}`;
    focusStatus.textContent = "READY TO LEARN";
}

// listen for checklist changes.
checkboxes.forEach(box => {
    box.addEventListener("change", () => {
        saveProgress();
        updateDashboard();
    });
});

subcheckboxes.forEach(box => {
    box.addEventListener("change", () => {
        updateMathProgress();
        updatePhysicsProgress();
        updateProgrammingProgress();

        if (box.closest(".subject-grid-program")) {
            saveProgrammingProgress();
        }
    });
});

programmingTopicInputs.forEach(input => {
    input.addEventListener("input", saveProgrammingProgress);
});

programmingTopicTitle?.addEventListener("input", resizeProgrammingTopicTitle);
window.addEventListener("resize", resizeProgrammingTopicTitle);
resizeProgrammingTopicTitle();


// 5. DARK MODE


function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeToggle.textContent = theme === "dark" ? "☀" : "◐";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );

    localStorage.setItem(THEME_KEY, theme);
}

const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark");

    applyTheme(isDark ? "light" : "dark");
});


// 6. SUBJECT NAVIGATION

function showMathSubject() {
    if (!dashboardContainer || !mathSubjectPanel) return;

    dashboardContainer.style.display = "none";
    mathSubjectPanel.classList.add("is-visible");
    window.scrollTo({ top: 0, behavior: "smooth" });
    }


function hideMathSubject() {
    if (!dashboardContainer || !mathSubjectPanel) return;

    mathSubjectPanel.classList.remove("is-visible");
    dashboardContainer.style.display = "block";
}

function showPhysicsSubject() {
    if (!dashboardContainer || !physicsSubjectPanel) return;

    dashboardContainer.style.display = "none";
    physicsSubjectPanel.classList.add("is-visible");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function hidePhysicsSubject() {
    if (!dashboardContainer || !physicsSubjectPanel) return;

    physicsSubjectPanel.classList.remove("is-visible");
    dashboardContainer.style.display = "block";
}

function showProgrammingSubject() {
    if (!dashboardContainer || !programmingSubjectPanel) return;

    dashboardContainer.style.display = "none";
    programmingSubjectPanel.classList.add("is-visible");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function hideProgrammingSubject() {
    if (!dashboardContainer || !programmingSubjectPanel) return;

    programmingSubjectPanel.classList.remove("is-visible");
    dashboardContainer.style.display = "block";
}

document.querySelectorAll(".subject-link").forEach(button => {
    button.addEventListener("click", (event) => {
        event.stopPropagation();
        const subject = button.dataset.target;

        const descriptions = {
            math: "Mathematics: logic, structures & proofs.",
            physics: "Physics: models, laws & the universe.",
            programming: "Programming: algorithms, systems & projects."
        };

        document.getElementById("focus-title").textContent =
            button.closest(".subject-card").querySelector("h3").textContent;

        document.getElementById("focus-description").textContent =
            descriptions[subject];

        document.getElementById("focus-status").textContent =
            "SUBJECT SELECTED";

        if (subject === "math") {
            showMathSubject();
        }

        else if (subject === "physics") {
            showPhysicsSubject();
        }
        else if (subject === "programming") {
            showProgrammingSubject();
        }

        document.getElementById("roadmap").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});


document.querySelector(".subject-card.subject-card1").addEventListener("click", () => {
    showMathSubject();
});

document.querySelector(".subject-card.subject-card2").addEventListener("click", () => {
    showPhysicsSubject();
});

document.querySelector(".subject-card.subject-card3").addEventListener("click", () => {
    showProgrammingSubject();
});

document.querySelectorAll(".back-button").forEach(button => {
    button.addEventListener("click", () => {
        hideMathSubject();
        hidePhysicsSubject();
        hideProgrammingSubject();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});


// 7. RESET PROGRESS


document.getElementById("reset-progress")
    .addEventListener("click", () => {
        const confirmed = confirm(
            "Reset all checklist progress? This cannot be undone."
        );

        if (!confirmed) return;

        checkboxes.forEach(box => {
            box.checked = false;
        });

        subcheckboxes.forEach(box => {
            box.checked = false;
        });

        programmingTopicInputs.forEach(input => {
            input.value = "";
        });

        programmingTopicTitle.value = "";

        saveProgress();
        updateDashboard();
        updateMathProgress();
        updatePhysicsProgress();
        updateProgrammingProgress();
        saveProgrammingProgress();
    });


// 9. INITIALIZE


loadProgress();
loadProgrammingProgress();
updateDashboard();
updateMathProgress();
updatePhysicsProgress();
updateProgrammingProgress();
