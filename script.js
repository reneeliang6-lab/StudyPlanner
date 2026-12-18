const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const taskList = document.getElementById("taskList");
const subjectInput = document.getElementById("subjectInput");
const statusFilter = document.getElementById("statusFilter");   
const subjectFilter = document.getElementById("subjectFilter");
let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];

function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();
    const deadline = deadlineInput.value;
    const subject = subjectInput.value;

    if (taskName === "" || deadline === "" || subject === "") {
        alert("Please fill in all fields!");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: taskName,
        subject: subject,
        deadline: deadline,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    taskInput.value = "";
    deadlineInput.value = "";
    subjectInput.value = "";
});

function displayTasks() {
    taskList.innerHTML = "";

    const visibleTasks = tasks.filter(function(task) {
    const matchesStatus =
        statusFilter.value === "all" ||
        (statusFilter.value === "completed" && task.completed) ||
        (statusFilter.value === "active" && !task.completed);

    const matchesSubject =
        subjectFilter.value === "all" ||
        task.subject === subjectFilter.value;

    return matchesStatus && matchesSubject;
    });

    visibleTasks.forEach(function(task) {
        const li = document.createElement("li");

        const taskText = document.createElement("span");

        const today = new Date();
        today.setHours(0,0,0,0);

        const deadline = new Date(task.deadline + "T00:00:00");
        const difference = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        let deadlineLabel;
        if (task.completed) {
            deadlineLabel = "Done";
        } else if (difference< 0) {
            deadlineLabel = `Overdue by ${Math.abs(difference)} day(s)`;
            li.classList.add("overdue");
        } else if (difference === 0) {
            deadlineLabel = "Due today";
        } else {
            deadlineLabel = `${difference} day(s) left`;
        }

        taskText.textContent = `${task.name} (${task.subject}) · ${task.deadline} · ${deadlineLabel}`;
        
        const completeButton = document.createElement("button");

        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", function() {
            completeTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        if (task.completed) {
            taskText.style.textDecoration = "line-through";
            taskText.style.opacity = "0.5";
        }

        li.appendChild(taskText);
        li.appendChild(completeButton);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });

    updateStats();
}

function completeTask(id) {
    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (task) {
        task.completed = !task.completed;
    }

    saveTasks();
    displayTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    displayTasks();
}

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const remaining = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("remainingTasks").textContent = remaining;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent = 
        percentage + "% completed";
}

statusFilter.addEventListener("change", displayTasks);
subjectFilter.addEventListener("change", displayTasks);

displayTasks();
