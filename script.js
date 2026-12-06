// script.js - all the JavaScript for the website

// ---------- 1. DATA ----------
// List of books (status is Finished, Reading or Want to read)
const defaultBooks = [
  { title: "Harry Potter and the Philosopher's Stone",     author: "J.K. Rowling", genre: "Fantasy", pages: 223, status: "Finished" },
  { title: "Harry Potter and the Chamber of Secrets",      author: "J.K. Rowling", genre: "Fantasy", pages: 251, status: "Finished" },
  { title: "Harry Potter and the Prisoner of Azkaban",     author: "J.K. Rowling", genre: "Fantasy", pages: 317, status: "Finished" },
  { title: "Harry Potter and the Goblet of Fire",          author: "J.K. Rowling", genre: "Fantasy", pages: 636, status: "Finished" },
  { title: "Harry Potter and the Order of the Phoenix",    author: "J.K. Rowling", genre: "Fantasy", pages: 766, status: "Reading" },
  { title: "Harry Potter and the Half-Blood Prince",       author: "J.K. Rowling", genre: "Fantasy", pages: 607, status: "Want to read" },
  { title: "Harry Potter and the Deathly Hallows",         author: "J.K. Rowling", genre: "Fantasy", pages: 607, status: "Want to read" }
];

// Load the book list from the browser (or use the default list the first time)
function loadBooks() {
  const saved = localStorage.getItem("readerBooks");
  if (saved) return JSON.parse(saved);
  return defaultBooks;
}

// Save the book list in the browser
function saveBooks() {
  localStorage.setItem("readerBooks", JSON.stringify(books));
}

let books = loadBooks();

// Reading log: each time I read a book
const defaultLog = [
  { date: "2026-07-03", book: "Harry Potter and the Philosopher's Stone", pages: 90, minutes: 100 },
  { date: "2026-07-17", book: "Harry Potter and the Philosopher's Stone", pages: 133, minutes: 140 },
  { date: "2026-08-05", book: "Harry Potter and the Chamber of Secrets", pages: 120, minutes: 130 },
  { date: "2026-08-21", book: "Harry Potter and the Chamber of Secrets", pages: 131, minutes: 140 },
  { date: "2026-09-09", book: "Harry Potter and the Prisoner of Azkaban", pages: 150, minutes: 160 },
  { date: "2026-09-25", book: "Harry Potter and the Prisoner of Azkaban", pages: 167, minutes: 175 },
  { date: "2026-10-04", book: "Harry Potter and the Goblet of Fire", pages: 200, minutes: 220 },
  { date: "2026-10-19", book: "Harry Potter and the Goblet of Fire", pages: 250, minutes: 270 },
  { date: "2026-11-02", book: "Harry Potter and the Goblet of Fire", pages: 186, minutes: 200 },
  { date: "2026-11-16", book: "Harry Potter and the Order of the Phoenix", pages: 220, minutes: 250 },
  { date: "2026-11-28", book: "Harry Potter and the Order of the Phoenix", pages: 180, minutes: 200 },
  { date: "2026-12-01", book: "Harry Potter and the Order of the Phoenix", pages: 150, minutes: 170 },
  { date: "2026-12-05", book: "Harry Potter and the Order of the Phoenix", pages: 90, minutes: 100 }
];

// Load the reading log from the browser (or use the default log the first time)
function loadLog() {
  const saved = localStorage.getItem("readerLog");
  if (saved) return JSON.parse(saved);
  return defaultLog;
}

// Save the reading log in the browser
function saveLog() {
  localStorage.setItem("readerLog", JSON.stringify(readingLog));
}

let readingLog = loadLog();

// Month names used by the chart
const monthShort = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthNumber = ["07", "08", "09", "10", "11", "12"];

// ---------- 2. LOGIN / REGISTER / LOGOUT ----------
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// Show the register form, hide the login form (and the opposite)
function showRegister() {
  loginForm.classList.add("d-none");
  registerForm.classList.remove("d-none");
}
function showLogin() {
  registerForm.classList.add("d-none");
  loginForm.classList.remove("d-none");
}

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    // Hardcoded account
    let valid = (user === "admin" && pass === "1234");

    // Accounts made on the register form (kept in the browser)
    const saved = JSON.parse(localStorage.getItem("users") || "[]");
    for (let i = 0; i < saved.length; i++) {
      if (saved[i].user === user && saved[i].pass === pass) valid = true;
    }

    if (valid) {
      sessionStorage.setItem("loggedIn", user);
      window.location.href = "dashboard.html";
    } else {
      error.textContent = "Invalid username or password. Please try again.";
      error.classList.remove("d-none");
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("newUsername").value.trim();
    const pass = document.getElementById("newPassword").value;
    const msg = document.getElementById("registerMsg");

    if (user.length < 3 || pass.length < 4) {
      msg.className = "alert alert-danger";
      msg.textContent = "Username needs 3+ characters and password needs 4+ characters.";
      return;
    }
    const saved = JSON.parse(localStorage.getItem("users") || "[]");
    saved.push({ user: user, pass: pass });
    localStorage.setItem("users", JSON.stringify(saved));

    msg.className = "alert alert-success";
    msg.textContent = "Account created. You can log in now.";
  });
}

// Pages other than the login page must be protected
function checkLogin() {
  if (!sessionStorage.getItem("loggedIn")) {
    window.location.href = "index.html";
  }
}

function logout() {
  sessionStorage.removeItem("loggedIn");
  window.location.href = "index.html";
}

// ---------- 3. HELPER FUNCTIONS ----------
// Add up all numbers in a list
function sumOf(list) {
  let total = 0;
  for (let i = 0; i < list.length; i++) total += list[i];
  return total;
}

// ---------- 4. BOOKS PAGE (CRUD) ----------
// READ: show the books in the table
function loadBookTable() {
  const body = document.getElementById("bookBody");
  const filter = document.getElementById("statusFilter").value;
  const statuses = ["Finished", "Reading", "Want to read"];
  let html = "";
  let count = 0;
  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    if (filter === "All" || b.status === filter) {
      // Dropdown to change the status of this book
      let options = "";
      for (let j = 0; j < statuses.length; j++) {
        const selected = (statuses[j] === b.status) ? " selected" : "";
        options += "<option" + selected + ">" + statuses[j] + "</option>";
      }
      html += "<tr><td>" + b.title + "</td><td>" + b.author + "</td><td>" +
              b.genre + "</td><td>" + b.pages + "</td>" +
              "<td><select class='form-select form-select-sm' onchange='changeStatus(" + i + ", this.value)'>" +
              options + "</select></td>" +
              "<td><button class='btn btn-outline-danger btn-sm' onclick='deleteBook(" + i + ")'>Delete</button></td></tr>";
      count++;
    }
  }
  body.innerHTML = html;
  document.getElementById("bookCount").textContent = count;
}

// CREATE: add a new book from the form
function addBook(e) {
  e.preventDefault();
  const book = {
    title: document.getElementById("newTitle").value.trim(),
    author: document.getElementById("newAuthor").value.trim(),
    genre: document.getElementById("newGenre").value.trim(),
    pages: Number(document.getElementById("newPages").value),
    status: document.getElementById("newStatus").value
  };
  books.push(book);
  saveBooks();
  document.getElementById("addForm").reset();
  loadBookTable();
}

// UPDATE: change the status of a book
function changeStatus(index, newStatus) {
  books[index].status = newStatus;
  saveBooks();
  loadBookTable();
}

// DELETE: remove a book from the list
function deleteBook(index) {
  if (confirm("Delete \"" + books[index].title + "\" from your list?")) {
    books.splice(index, 1);
    saveBooks();
    loadBookTable();
  }
}

// ---------- 5. READING LOG PAGE ----------
// Put all book titles into the suggestion list of the form (you can still type any title)
function fillBookDropdown() {
  let html = "";
  for (let i = 0; i < books.length; i++) {
    html += "<option>" + books[i].title + "</option>";
  }
  document.getElementById("bookList").innerHTML = html;
}

// READ: show the reading log in the table
function loadLogTable() {
  const body = document.getElementById("logBody");
  let html = "";
  for (let i = 0; i < readingLog.length; i++) {
    const r = readingLog[i];
    html += "<tr><td>" + r.date + "</td><td>" + r.book + "</td><td>" +
            r.pages + "</td><td>" + r.minutes + "</td>" +
            "<td><button class='btn btn-outline-danger btn-sm' onclick='deleteLog(" + i + ")'>Delete</button></td></tr>";
  }
  body.innerHTML = html;
  document.getElementById("logPages").textContent =
    sumOf(readingLog.map(function (r) { return r.pages; }));
  document.getElementById("logMinutes").textContent =
    sumOf(readingLog.map(function (r) { return r.minutes; }));
}

// CREATE: add a new reading record
function addLog(e) {
  e.preventDefault();
  readingLog.push({
    date: document.getElementById("logDate").value,
    book: document.getElementById("logBook").value.trim(),
    pages: Number(document.getElementById("logPagesInput").value),
    minutes: Number(document.getElementById("logMinutesInput").value)
  });
  // Keep the newest dates at the bottom
  readingLog.sort(function (a, b) { return a.date.localeCompare(b.date); });
  saveLog();
  document.getElementById("logForm").reset();
  loadLogTable();
}

// DELETE: remove a reading record
function deleteLog(index) {
  if (confirm("Delete this reading record?")) {
    readingLog.splice(index, 1);
    saveLog();
    loadLogTable();
  }
}

// ---------- 6. DASHBOARD ----------
function loadDashboard() {
  const finished = books.filter(function (b) { return b.status === "Finished"; }).length;
  const reading = books.filter(function (b) { return b.status === "Reading"; }).length;
  const wantToRead = books.filter(function (b) { return b.status === "Want to read"; }).length;
  const pagesRead = sumOf(readingLog.map(function (r) { return r.pages; }));

  document.getElementById("totalBooks").textContent = books.length;
  document.getElementById("finishedBooks").textContent = finished;
  document.getElementById("pagesRead").textContent = pagesRead;

  // Chart 1: books by status (doughnut)
  new Chart(document.getElementById("statusChart"), {
    type: "doughnut",
    data: {
      labels: ["Finished", "Reading", "Want to read"],
      datasets: [{
        data: [finished, reading, wantToRead],
        backgroundColor: ["#2b3f5c", "#d8a31a", "#9aa5b5"]
      }]
    }
  });

  // Chart 2: pages read each month (bar)
  const monthlyPages = monthNumber.map(function (m) {
    return sumOf(readingLog.filter(function (r) { return r.date.slice(5, 7) === m; })
                           .map(function (r) { return r.pages; }));
  });

  new Chart(document.getElementById("monthlyChart"), {
    type: "bar",
    data: {
      labels: monthShort,
      datasets: [{ label: "Pages read", data: monthlyPages, backgroundColor: "#2b3f5c" }]
    },
    options: { scales: { y: { beginAtZero: true } } }
  });
}
