// script.js - all the JavaScript for the website

// ---------- 1. DATA ----------
// List of books (status is Finished, Reading or Want to read)
const defaultBooks = [
  { title: "Atomic Habits",                  author: "James Clear",     genre: "Self-help",  pages: 320, status: "Finished" },
  { title: "Laskar Pelangi",                 author: "Andrea Hirata",   genre: "Novel",      pages: 529, status: "Finished" },
  { title: "The Alchemist",                  author: "Paulo Coelho",    genre: "Fiction",    pages: 197, status: "Finished" },
  { title: "Rich Dad Poor Dad",              author: "Robert Kiyosaki", genre: "Finance",    pages: 336, status: "Finished" },
  { title: "Salina",                         author: "A. Samad Said",   genre: "Novel",      pages: 468, status: "Reading" },
  { title: "Deep Work",                      author: "Cal Newport",     genre: "Self-help",  pages: 304, status: "Reading" },
  { title: "Sapiens",                        author: "Yuval Harari",    genre: "History",    pages: 443, status: "Want to read" },
  { title: "Thinking, Fast and Slow",        author: "Daniel Kahneman", genre: "Psychology", pages: 499, status: "Want to read" },
  { title: "1984",                           author: "George Orwell",   genre: "Fiction",    pages: 328, status: "Want to read" },
  { title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", genre: "Fantasy", pages: 223, status: "Finished" }
];

// Load the book list from the browser (or use the default list the first time)
function loadBooks() {
  const saved = localStorage.getItem("books");
  if (saved) return JSON.parse(saved);
  return defaultBooks;
}

// Save the book list in the browser
function saveBooks() {
  localStorage.setItem("books", JSON.stringify(books));
}

let books = loadBooks();

// Reading log: each time I read a book
const readingLog = [
  { date: "2026-07-03", book: "Atomic Habits",     pages: 60,  minutes: 70 },
  { date: "2026-07-17", book: "Atomic Habits",     pages: 90,  minutes: 100 },
  { date: "2026-08-05", book: "The Alchemist",     pages: 80,  minutes: 85 },
  { date: "2026-08-21", book: "Laskar Pelangi",    pages: 120, minutes: 150 },
  { date: "2026-09-09", book: "Laskar Pelangi",    pages: 150, minutes: 180 },
  { date: "2026-09-25", book: "Rich Dad Poor Dad", pages: 70,  minutes: 75 },
  { date: "2026-10-04", book: "Rich Dad Poor Dad", pages: 110, minutes: 120 },
  { date: "2026-10-19", book: "Harry Potter and the Philosopher's Stone", pages: 130, minutes: 140 },
  { date: "2026-11-02", book: "Salina",            pages: 100, minutes: 130 },
  { date: "2026-11-16", book: "Salina",            pages: 140, minutes: 165 },
  { date: "2026-11-28", book: "Deep Work",         pages: 60,  minutes: 80 },
  { date: "2026-12-01", book: "Deep Work",         pages: 90,  minutes: 95 },
  { date: "2026-12-05", book: "Salina",            pages: 75,  minutes: 90 }
];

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
function loadLogTable() {
  const body = document.getElementById("logBody");
  let html = "";
  for (let i = 0; i < readingLog.length; i++) {
    const r = readingLog[i];
    html += "<tr><td>" + r.date + "</td><td>" + r.book + "</td><td>" +
            r.pages + "</td><td>" + r.minutes + "</td></tr>";
  }
  body.innerHTML = html;
  document.getElementById("logPages").textContent =
    sumOf(readingLog.map(function (r) { return r.pages; }));
  document.getElementById("logMinutes").textContent =
    sumOf(readingLog.map(function (r) { return r.minutes; }));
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
