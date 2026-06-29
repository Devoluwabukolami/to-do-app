const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyState = document.getElementById("emptyState");
const themeToggle = document.getElementById("themeToggle");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

/* INITIAL RENDER */
renderTasks();

/* ADD TASK */
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addTask();
    }
});

/* DARK MODE */
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

/* FILTERS */
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });

});

function addTask() {

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task");
        return;
    }

    tasks.push({
        id: Date.now(),
        text: text,
        completed: false
    });

    saveTasks();

    renderTasks();

    taskInput.value = "";
    taskInput.focus();
}

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach((task) => {

        const li = document.createElement("li");

        li.draggable = true;
        li.dataset.id = task.id;

        li.innerHTML = `
            <span class="task-text ${task.completed ? "completed" : ""}">
                ${task.text}
            </span>

            <div class="actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        /* COMPLETE TASK */
        li.querySelector(".task-text")
            .addEventListener("click", () => {

                task.completed = !task.completed;

                saveTasks();
                renderTasks();
            });

        /* EDIT TASK */
        li.querySelector(".edit-btn")
            .addEventListener("click", () => {

                const newText =
                    prompt("Edit Task:", task.text);

                if (newText && newText.trim() !== "") {

                    task.text = newText.trim();

                    saveTasks();
                    renderTasks();
                }
            });

        /* DELETE TASK */
        li.querySelector(".delete-btn")
            .addEventListener("click", () => {

                tasks = tasks.filter(t => t.id !== task.id);

                saveTasks();
                renderTasks();
            });

        /* DRAG START */
        li.addEventListener("dragstart", () => {
            li.classList.add("dragging");
        });

        /* DRAG END */
        li.addEventListener("dragend", () => {

            li.classList.remove("dragging");

            updateTaskOrder();
        });

        taskList.appendChild(li);
    });

    updateCount();

    emptyState.style.display =
        tasks.length === 0
            ? "block"
            : "none";
}

/* DRAG OVER */
taskList.addEventListener("dragover", (e) => {

    e.preventDefault();

    const afterElement =
        getDragAfterElement(taskList, e.clientY);

    const draggable =
        document.querySelector(".dragging");

    if (!draggable) return;

    if (afterElement == null) {

        taskList.appendChild(draggable);

    } else {

        taskList.insertBefore(
            draggable,
            afterElement
        );
    }
});

function getDragAfterElement(container, y) {

    const draggableElements =
        [...container.querySelectorAll(
            "li:not(.dragging)"
        )];

    return draggableElements.reduce(
        (closest, child) => {

            const box =
                child.getBoundingClientRect();

            const offset =
                y - box.top - box.height / 2;

            if (
                offset < 0 &&
                offset > closest.offset
            ) {

                return {
                    offset: offset,
                    element: child
                };
            }

            return closest;

        },
        {
            offset: Number.NEGATIVE_INFINITY
        }
    ).element;
}

/* SAVE NEW ORDER */
function updateTaskOrder() {

    const ids =
        [...taskList.children]
            .map(li => Number(li.dataset.id));

    tasks = ids.map(id =>
        tasks.find(task => task.id === id)
    );

    saveTasks();
}

/* TASK COUNTER */
function updateCount() {

    const remaining =
        tasks.filter(task =>
            !task.completed
        ).length;

    taskCount.textContent =
        `${remaining} tasks left`;
}

/* LOCAL STORAGE */
function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}