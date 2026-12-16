let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editId = null, deleteId = null, filter = "all";
let form = document.getElementById("taskForm");
let fields = ["title", "subject", "description", "priority", "date"];
function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    display();
}
function resetMode() {
    editId = null;
    document.getElementById("submit").innerText = "Add Task";
    document.getElementById("heading").innerText = "Add New Task";
    document.getElementById("cancel").hidden = true;
}
form.onsubmit = function (e) {
    e.preventDefault();
    let data = {};
    for (let f of fields) {
        data[f] = document.getElementById(f).value.trim();
        if (data[f] === "") return; 
    }
    if (editId === null) {
        data.id = Date.now();
        data.completed = false;
        tasks.push(data);
    } else {
        for (let t of tasks) {
            if (t.id === editId) {
                for (let f of fields) t[f] = data[f];
                t.completed = false;
            }
        }
        resetMode();
    }
    form.reset();
    save();
};
function display() {
    let list = document.getElementById("taskList");
    list.innerHTML = "";
    let today = new Date().toLocaleDateString("en-CA");
    for (let t of tasks) {
        if (filter === "pending" && t.completed) continue;
        if (filter === "completed" && !t.completed) continue;
        let box = document.createElement("div");
        box.className = "task";
        let overdue = !t.completed && t.date < today;
        let dueToday = !t.completed && t.date === today;
        if (overdue) box.classList.add("overdue");
        if (dueToday) box.classList.add("today");
        box.innerHTML = "<h3>" + safe(t.title) + "</h3>" +
            "<p>" + safe(t.subject) + " - " + safe(t.description) + "</p>" +
            "<p>Priority: " + safe(t.priority) + "</p>" +
            "<p>Deadline: " + safe(t.date) + "</p>" +
            "<p>" + (t.completed ? "Completed" : "Pending") + "</p>" +
            "<button onclick='completeTask(" + t.id + ")'>Status</button>" +
            "<button onclick='editTask(" + t.id + ")'>Edit</button>" +
            "<button onclick='deleteTask(" + t.id + ")'>Delete</button>" +
            (overdue ? "<p>Overdue!</p>" : "") + (dueToday ? "<p>Due Today!</p>" : "");
        if (t.completed) box.querySelector("h3").classList.add("done");
        list.appendChild(box);
    }
    stats();
}
function safe(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function completeTask(id) {
    for (let t of tasks) if (t.id === id) t.completed = !t.completed;
    save();
}
function editTask(id) {
    for (let t of tasks) if (t.id === id) for (let f of fields) document.getElementById(f).value = t[f];
    editId = id;
    document.getElementById("submit").innerText = "Update Task";
    document.getElementById("heading").innerText = "Edit Task";
    document.getElementById("cancel").hidden = false;
}
function cancelEdit() {
    form.reset();
    resetMode();
}
function deleteTask(id) {
    deleteId = id;
    document.getElementById("confirm").hidden = false;
}
function confirmDelete() {
    tasks = tasks.filter(function (t) { return t.id !== deleteId; });
    cancelDelete();
    save();
}
function cancelDelete() {
    deleteId = null;
    document.getElementById("confirm").hidden = true;
}
function showTasks(value) {
    filter = value;
    display();
}
function stats() {
    let total = tasks.length;
    let completed = tasks.filter(function (t) { return t.completed; }).length;
    let percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById("total").innerText = total;
    document.getElementById("completed").innerText = completed;
    document.getElementById("pending").innerText = total - completed;
    document.getElementById("percent").innerText = percent + "%";
    document.getElementById("progress").style.width = percent + "%";
}
display();
