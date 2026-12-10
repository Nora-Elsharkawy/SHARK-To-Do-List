let tasksGrid = document.querySelector(".tasks-grid");
let foldersGrid = document.querySelector(".folders-grid");
let searchInput = document.querySelector("#search-input");
let addTaskBtn = document.querySelector(".add-btn");
let addFolderBtn = document.querySelector(".text-btn");
let sideItems = document.querySelectorAll(".navbar li");

// SweetAlert Theme
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
});

const swalConfig = {
  background: "#fffaf3",
  color: "#333333",
  confirmButtonColor: "#054c46",
  cancelButtonColor: "#a38b65",

  customClass: {
    popup: "mino-popup",
    title: "mino-title",
  },
};

//Get Current Date
function getToday() {
  let today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

//Data of Tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [
  {
    id: 1,
    title: "Study JavaScript",
    description: "Review DOM manipulation and practice array methods.",
    date: getToday(),
    time: "09:00",
    duration: "2 hours",
    priority: "High",
    category: "University",
    status: "In Progress",
    color: "pink",
    completed: false,
    important: true,
    deleted: false,
  },
  {
    id: 2,
    title: "Finish UI Design",
    description: "Complete the dashboard layout and check spacing and colors.",
    date: getToday(),
    time: "13:30",
    duration: "1 hour",
    priority: "Medium",
    category: "Work & Projects",
    status: "In Progress",
    color: "yellow",
    completed: false,
    important: false,
    deleted: false,
  },
  {
    id: 3,
    title: "Read a Book",
    description: "Spend some quiet time reading a few chapters.",
    date: getToday(),
    time: "17:00",
    duration: "30 min",
    priority: "Low",
    category: "Personal",
    status: "To Do",
    color: "blue",
    completed: false,
    important: false,
    deleted: false,
  },
];

//Folders Default Names
let folders = JSON.parse(localStorage.getItem("folders")) || [
  "University",
  "Personal",
  "Work & Projects",
];

let currentFilter = "All";
let currentPage = "All";
let currentFolder = "";

//Save data in storage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
function saveFolders() {
  localStorage.setItem("folders", JSON.stringify(folders));
}

// Get tasks based on current page, filter and search
function getFilteredTasks(search = "") {
  let filteredTasks = tasks.filter((task) => {
    let matchesPage = true;

    if (currentPage === "Trash") {
      matchesPage = task.deleted;
    } else {
      matchesPage = !task.deleted;
    }

    if (currentPage === "Important") {
      matchesPage = matchesPage && task.important;
    }

    if (currentPage === "Folder") {
      matchesPage = matchesPage && task.category === currentFolder;
    }

    let matchesSearch =
      task.title.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search) ||
      task.category.toLowerCase().includes(search);

    return matchesPage && matchesSearch;
  });

  if (currentPage === "All" || currentPage === "Important") {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    if (currentFilter === "Today") {
      filteredTasks = filteredTasks.filter((task) => task.date === getToday());
    } else if (currentFilter === "This Week") {
      let nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);

      filteredTasks = filteredTasks.filter((task) => {
        let taskDate = new Date(task.date + "T00:00:00");
        return taskDate >= today && taskDate < nextWeek;
      });
    } else if (currentFilter === "This Month") {
      filteredTasks = filteredTasks.filter((task) => {
        let taskDate = new Date(task.date + "T00:00:00");

        return (
          taskDate.getMonth() === today.getMonth() &&
          taskDate.getFullYear() === today.getFullYear()
        );
      });
    }
  }

  if (currentPage === "Calendar") {
    filteredTasks.sort((a, b) => a.date.localeCompare(b.date));
  } else {
    filteredTasks.sort((a, b) => a.time.localeCompare(b.time));
  }

  return filteredTasks;
}

// cards-colors
function getTaskColor(color) {
  let colors = {
    pink: "bg-[#f0b4b6]",
    yellow: "bg-[#f0eca0]",
    blue: "bg-[#8bc2e0]",
  };

  return colors[color] || colors.blue;
}

//display tasks in page
function displayTasks() {
  let filteredTasks = getFilteredTasks(searchInput.value.toLowerCase().trim());

  tasksGrid.innerHTML =
    filteredTasks.map((task) => createTaskCard(task)).join("") ||
    `<p class="col-span-full py-5 text-center text-sm text-[#858585]">
      No tasks found!</p>`;
}

// Protect User Data
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    let entity = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entity[char];
  });
}

// Create Task unity Card
function createTaskCard(task) {
  let priorityClass = {
    High: "text-[#a93d3d]",
    Medium: "text-[#8b5c16]",
    Low: "text-[#286d8d]",
  }[task.priority];

  let displayTime = new Date(`2000-01-01T${task.time}:00`).toLocaleTimeString(
    "en-US",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  let dateLabel = task.date === getToday() ? "TODAY" : task.date;

  return `
    <article
      class="min-h-[230px] rounded-xl p-[17px] flex flex-col
      transition duration-300 hover:-translate-y-1
      ${getTaskColor(task.color)}">

      <div class="mb-2 flex items-center justify-between">

        <small class="text-[8px] text-[#6f6f6f]">
          ${escapeHTML(dateLabel)} · ${displayTime}
        </small>

        ${
          !task.deleted
            ? `<button
                onclick="deleteTask(${task.id})"
                title="Move to Trash"
                class="text-[10px] text-[#5f5f5f] hover:text-red-600">
                <i class="fa-solid fa-trash"></i></button>`
            : ""
        }
      </div>

      <div class="my-[13px] flex items-center justify-between gap-2">

        <h3 class="text-[13px] font-semibold">
          ${escapeHTML(task.title)}
        </h3>

        <span
          class="rounded-[5px] bg-white/55 px-[7px] py-1 text-[8px] ${priorityClass}">
          ${escapeHTML(task.priority)}
        </span>
      </div>

      <p class="text-[9px] leading-[1.8] text-[#5f5f5f]">${escapeHTML(task.description)}</p>

      <div class="mt-auto flex flex-wrap gap-[10px] border-b border-[#323232]/10 py-[13px] pb-[11px]">

        <span class="text-[8px] text-[#5d5d5d]">
          <i class="fa-solid fa-folder mr-1"></i>
          ${escapeHTML(task.category)}
        </span>

        <span class="text-[8px] text-[#5d5d5d]">
          <i class="fa-regular fa-clock mr-1"></i>
          ${escapeHTML(task.duration)}
        </span>
      </div>

      <div class="flex items-center justify-between pt-[10px] text-[8px] text-[#5d5d5d]">

        ${
          !task.deleted
            ? `<button
                onclick="completed_Or_Not_Task(${task.id})"
                class="hover:text-[#252525]">
                ${task.completed ? "# Completed" : "# " + escapeHTML(task.status)}
              </button>

              <button
                onclick="important_Or_Not_Task(${task.id})"
                title="Toggle Important"
                class="hover:text-[#252525]">
                <i class="${task.important ? "fa-solid" : "fa-regular"} fa-star"></i>
              </button>

              <button
                onclick="editTask(${task.id})"
                title="Edit Task"
                class="hover:text-[#252525]">
                <i class="fa-solid fa-pen"></i>
              </button>`
            : `

              <button
                onclick="restoreTask(${task.id})"
                class="hover:text-[#252525]">Restore
              </button>

              <button
                onclick="permanentDelete(${task.id})"
                class="hover:text-red-600">Delete Forever
              </button>`
        }
      </div>
    </article>`;
}

//Add New Tasks to WorkSpace
async function addTask() {
  const result = await Swal.fire({
    ...swalConfig,
    title: "Create New Task",
    html: `
      <input id="task-title" class="swal2-input" placeholder="Task title">

      <input id="task-description" class="swal2-input" placeholder="Description">

      <select id="task-category" class="swal2-select">
        ${folders
          .map(
            (folder) => `
          <option value="${escapeHTML(folder)}">${escapeHTML(folder)}</option>
        `,
          )
          .join("")}
      </select>

      <input id="task-date" type="date" class="swal2-input" value="${getToday()}">

      <input id="task-time" type="time" class="swal2-input" value="09:00">

      <select id="task-priority" class="swal2-select">
        <option value="High">High</option>
        <option value="Medium" selected>Medium</option>
        <option value="Low">Low</option>
      </select>

      <input id="task-duration" class="swal2-input" placeholder="Duration">
    `,

    showCancelButton: true,
    confirmButtonText: "Create Task",
    cancelButtonText: "Cancel",

    preConfirm: () => {
      const popup = Swal.getPopup();

      const title = popup.querySelector("#task-title").value.trim();
      const description = popup.querySelector("#task-description").value;
      const category = popup.querySelector("#task-category").value;
      const date = popup.querySelector("#task-date").value;
      const time = popup.querySelector("#task-time").value;
      const priority = popup.querySelector("#task-priority").value;
      const duration = popup.querySelector("#task-duration").value.trim();

      if (!title || !date || !time || !duration) {
        Swal.showValidationMessage("Please fill in all required fields");
        return false;
      }

      return { title, description, category, date, time, priority, duration };
    },
  });

  if (!result.isConfirmed) return;

  const { title, description, category, date, time, priority, duration } =
    result.value;

  const color = {
    High: "pink",
    Medium: "yellow",
    Low: "blue",
  };

  const newTask = {
    id: Date.now(),
    title,
    description,
    category,
    date,
    time,
    priority,
    duration,
    status: "To Do",
    color: color[priority],
    completed: false,
    important: false,
    deleted: false,
  };

  tasks.push(newTask);
  currentPage = "All";
  currentFilter = "All";
  currentFolder = "";
  searchInput.value = "";
  saveTasks();
  displayTasks();
  updateFilterButtons();
  displayFolders();

  Toast.fire({
    icon: "success",
    title: "Task created successfully!",
  });
}
addTaskBtn.addEventListener("click", addTask);

//Delete Tasks and move them to Trash
async function deleteTask(id) {
  const result = await Swal.fire({
    ...swalConfig,
    title: "Move to Trash?",
    text: "You can restore this task later.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, move it",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  const task = tasks.find((task) => task.id === id);

  if (task) {
    task.deleted = true;
  }

  saveTasks();
  renderCurrentPage();
  displayFolders();

  Toast.fire({
    icon: "success",
    title: "Task moved to Trash",
  });
}

//Show Deleted Tasks in Trash
function displaytrash() {
  let deletedTasks = getFilteredTasks(
    searchInput.value.toLowerCase().trim()
  );

  tasksGrid.innerHTML =
    deletedTasks.map((task) => createTaskCard(task)).join("") ||
    "<p>Trash is empty!</p>";
}

//To Restore Deleted Tasks From Trash
function restoreTask(id) {
  let task = tasks.find((task) => task.id === id);
  if (task) {
    task.deleted = false;
  }

  saveTasks();
  renderCurrentPage();
  displayFolders();
}

//Delete tasks from Trash permanent
async function permanentDelete(id) {
  const result = await Swal.fire({
    ...swalConfig,
    title: "Delete Forever?",
    text: "This action cannot be undone!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete Forever",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();
  renderCurrentPage();
  displayFolders();

  Toast.fire({
    icon: "success",
    title: "Task deleted permanently",
  });
}

// Determine if task is Complete or not
function completed_Or_Not_Task(id) {
  let task = tasks.find((task) => task.id === id);
  if (!task) return;
  task.completed = !task.completed;
  task.status = task.completed ? "Completed" : "To Do";

  saveTasks();
  renderCurrentPage();
  displayFolders();
}

//Determine if task is Important or not
function important_Or_Not_Task(id) {
  let task = tasks.find((task) => task.id === id);
  if (!task) return;
  task.important = !task.important;

  saveTasks();
  renderCurrentPage();
}

// Edit tasks data
async function editTask(id) {
  const task = tasks.find((task) => task.id === id);

  if (!task) return;

  const result = await Swal.fire({
    ...swalConfig,
    title: "Edit Task",

    html: `
      <input id="edit-title" class="swal2-input"
        value="${escapeHTML(task.title)}" placeholder="Title">

      <input id="edit-description" class="swal2-input"
        value="${escapeHTML(task.description)}" placeholder="Description">

      <select id="edit-priority" class="swal2-select">
        <option value="High" ${task.priority === "High" ? "selected" : ""}>High</option>
        <option value="Medium" ${task.priority === "Medium" ? "selected" : ""}>Medium</option>
        <option value="Low" ${task.priority === "Low" ? "selected" : ""}>Low</option>
      </select>
    `,

    showCancelButton: true,
    confirmButtonText: "Save Changes",
    cancelButtonText: "Cancel",

    preConfirm: () => {
      const popup = Swal.getPopup();

      const title = popup.querySelector("#edit-title").value.trim();
      const description = popup.querySelector("#edit-description").value;
      const priority = popup.querySelector("#edit-priority").value;

      if (!title) {
        Swal.showValidationMessage("Task title is required");
        return false;
      }

      return { title, description, priority };
    },
  });

  if (!result.isConfirmed) return;

  const { title, description, priority } = result.value;

  task.title = title;
  task.description = description;
  task.priority = priority;

  task.color = {
    High: "pink",
    Medium: "yellow",
    Low: "blue",
  }[priority];

  saveTasks();
  renderCurrentPage();
  displayFolders();

  Toast.fire({
    icon: "success",
    title: "Task updated successfully!",
  });
}

//Search on tasks by title or description
searchInput.addEventListener("input", function () {
  displayTasks();
});

function updateFilterButtons() {
  document.querySelectorAll(".filters").forEach((filterGroup) => {
    filterGroup.querySelectorAll("button").forEach((button) => {
      let isSelected = button.textContent.trim() === currentFilter;

      button.classList.toggle("selected", isSelected);
      button.classList.toggle("border-[#b87855]", isSelected);
      button.classList.toggle("text-[#252525]", isSelected);

      button.classList.toggle("border-transparent", !isSelected);
      button.classList.toggle("text-[#858585]", !isSelected);
    });
  });
}

// filter tasks by day,week, month
document.querySelectorAll(".filters").forEach((filterGroup) => {
  filterGroup.addEventListener("click", function (event) {
    let button = event.target.closest("button");
    if (!button) return;

    filterGroup.querySelectorAll("button").forEach((btn) => {
      btn.classList.remove("selected");
    });

    button.classList.add("selected");
    currentFilter = button.textContent.trim();
    currentPage = "All";
    currentFolder = "";
    searchInput.value = "";
    updateFilterButtons();
    displayTasks();
  });
});

//determine folders colors
function getFolderColor(index) {
  let colors = [
    {
      card: "bg-[#dff1ff]",
      icon: "text-[#8e8af0]",
    },
    {
      card: "bg-[#ffd7d7]",
      icon: "text-[#bd7958]",
    },
    {
      card: "bg-[#fffced]",
      icon: "text-[#d8d66b]",
    },
  ];
  return colors[index % colors.length];
}
// Display Folder and number of tasks
function displayFolders() {
  let foldersHTML = folders
    .map((folder, index) => {
      let folderTasks = tasks.filter(
        (task) => task.category === folder && !task.deleted,
      );

      let completedTasks = folderTasks.filter((task) => task.completed).length;

      let colors = getFolderColor(index);

      return ` <article
        class="min-h-[125px] cursor-pointer rounded-xl p-[17px]
        transition duration-300 hover:-translate-y-1
        ${colors.card}"
        data-folder="${escapeHTML(folder)}">

        <div class="mb-[13px] flex items-center justify-between">
          <i class="fa-solid fa-folder text-[29px] ${colors.icon}"></i>
          <span>
            <i class="fa-solid fa-ellipsis"></i>
          </span>
        </div>
        <h3 class="mb-1 text-[13px] font-semibold">
          ${escapeHTML(folder)}</h3>

        <p class="text-[9px] text-[#777]">
          ${folderTasks.length} tasks · ${completedTasks} completed
        </p>
      </article>`;
    })
    .join("");

  foldersGrid.innerHTML = `${foldersHTML} <button
                                              class="new-card flex min-h-[125px] flex-col items-center
                                              justify-center gap-[10px] rounded-xl border border-dashed
                                             border-[#bdbdbd] bg-transparent text-[10px] text-[#252525]
                                              transition hover:border-[#b87855] hover:bg-white
                                             hover:text-[#b87855]
                                              max-[600px]:min-h-[75px] max-[600px]:flex-row"
                                              id="create-folder-btn">
                                              <i class="fa-solid fa-folder-plus text-lg"></i>
                                              Create folder
                                          </button>`;

  foldersGrid.querySelectorAll("[data-folder]").forEach((card) => {
    card.addEventListener("click", function () {
      filterByFolder(this.dataset.folder);
    });
  });

  foldersGrid.querySelector("#create-folder-btn").addEventListener("click", addFolder);
}

//Add new Folders
async function addFolder() {
  const result = await Swal.fire({
    ...swalConfig,
    title: "Create New Folder",
    input: "text",
    inputPlaceholder: "Enter folder name",
    showCancelButton: true,
    confirmButtonText: "Create",
    cancelButtonText: "Cancel",

    inputValidator: (value) => {
      if (!value.trim()) {
        return "Please enter a folder name";
      }

      if (
        folders.some(
          (folder) => folder.toLowerCase() === value.trim().toLowerCase(),
        )
      ) {
        return "This folder already exists!";
      }
    },
  });

  if (!result.isConfirmed) return;

  folders.push(result.value.trim());

  saveFolders();
  displayFolders();

  Toast.fire({
    icon: "success",
    title: "Folder created successfully!",
  });
}
addFolderBtn.addEventListener("click", addFolder);

// Display Tasks of Specific Folder
function filterByFolder(folderName) {
  currentPage = "Folder";
  currentFolder = folderName;
  searchInput.value = "";
  renderCurrentPage();
}

// SideBar Navigation
sideItems.forEach((item) => {
  item.addEventListener("click", function (event) {
    event.preventDefault();

    sideItems.forEach((side) => {
      side.classList.remove("active");
      side.querySelector("i").classList.remove("text-[#252525]");
      side.querySelector("i").classList.remove("text-[#858585]");
      side.querySelector("a").classList.remove("text-[#252525]");
      side.querySelector("a").classList.remove("text-[#858585]");
    });

    this.classList.add("active");

    this.querySelector("i").classList.remove("text-[#858585]");
    this.querySelector("i").classList.remove("text-[#252525]");
    this.querySelector("a").classList.remove("text-[#858585]");
    this.querySelector("a").classList.remove("text-[#252525]");

    let linkText = this.querySelector("a").textContent.trim();
    searchInput.value = "";

    if (linkText === "Add New") {
      currentPage = "All";
      addTask();
    } 
    else if (linkText === "Calendar") {
      currentPage = "Calendar";
      currentFolder = "";
      renderCurrentPage();
    } 
    else if (linkText === "Important") {
      currentPage = "Important";
      currentFolder = "";
      renderCurrentPage();
    } 
    else if (linkText === "Trash") {
      currentPage = "Trash";
      currentFolder = "";
      renderCurrentPage();
    }
  });
});

// Display Current Page
function renderCurrentPage() {
  if (currentPage === "Trash") {
    displaytrash();
  } else {
    displayTasks();
  }
}

displayTasks();
displayFolders();
updateFilterButtons();
