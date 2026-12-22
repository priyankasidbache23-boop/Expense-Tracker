const form = document.getElementById("expense-form");
const nameInput = document.getElementById("expense-name");
const amountInput = document.getElementById("expense-amount");
const dateInput = document.getElementById("expense-date");
const expenseList = document.getElementById("expense-list");
const totalDisplay = document.getElementById("total");
const categoryInput = document.getElementById("expense-category");
let expenses = [];

try {
    const savedExpenses = localStorage.getItem("myExpenses");
    const parsedExpenses = savedExpenses
        ? JSON.parse(savedExpenses)
        : [];

    if (Array.isArray(parsedExpenses)) {
        expenses = parsedExpenses.filter(function (expense) {
            return (
                expense &&
                typeof expense.id === "number" &&
                typeof expense.name === "string" &&
                expense.name.trim() !== "" &&
                typeof expense.amount === "number" &&
                Number.isFinite(expense.amount) &&
                expense.amount > 0 &&
                typeof expense.date === "string"
            );
        });


        expenses.forEach(function (expense) {
            if (expense.name.toLowerCase() === "bus") {
                expense.category = "Travel";
            } else if (expense.name.toLowerCase() === "lunch") {
                expense.category = "Food";
            }
        });
    }
    
} catch (error) {
    expenses = [];
}

function saveExpenses() {
    try {
        localStorage.setItem("myExpenses", JSON.stringify(expenses));
    } catch (error) {
        alert("Could not save expenses in this browser.");
    }
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const category = categoryInput.value;
    if (!name || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid name, amount, and date.");
        return;
    }
const expense = {
    id: Date.now() + Math.random(),
    name: name,
    amount: amount,
    date: date,
    category: category
};
    expenses.push(expense);
    saveExpenses();
    renderExpenses();
    form.reset();
});

function renderExpenses() {
    expenseList.replaceChildren();

    let total = 0;

    expenses.forEach(function (expense) {
        total += expense.amount;

        const item = document.createElement("li");
        const details = document.createElement("span");
        const deleteButton = document.createElement("button");

         details.textContent =
    `${expense.name} (${expense.category}) — ₹${expense.amount.toFixed(2)} (${expense.date})`;

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function () {
            expenses = expenses.filter(function (entry) {
                return entry.id !== expense.id;
            });

            saveExpenses();
            renderExpenses();
        });

        item.append(details, deleteButton);
        expenseList.appendChild(item);
    });

    totalDisplay.textContent = total.toFixed(2);
    renderExpenseChart();
const monthlyTotalDisplay = document.getElementById("monthly-total");

const now = new Date();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const monthlyTotal = expenses.reduce(function (sum, expense) {
    const expenseDate = new Date(expense.date + "T00:00:00");

    if (
        expenseDate.getMonth() === currentMonth &&
        expenseDate.getFullYear() === currentYear
    ) {
        return sum + expense.amount;
    }

    return sum;
}, 0);

monthlyTotalDisplay.textContent =
    "This month: ₹" + monthlyTotal.toFixed(2);
}
const categorySummary = document.getElementById("category-summary");
categorySummary.replaceChildren();

const categoryTotals = {};

expenses.forEach(function (expense) {
    const category = expense.category || "Other";
    categoryTotals[category] =
        (categoryTotals[category] || 0) + expense.amount;
});

Object.keys(categoryTotals).sort().forEach(function (category) {
    const item = document.createElement("li");
    item.textContent =
        category + ": ₹" + categoryTotals[category].toFixed(2);
    categorySummary.appendChild(item);
});
let expenseChart;

function renderExpenseChart() {
    const canvas = document.getElementById("expense-chart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const categoryTotals = {};

    expenses.forEach(function (expense) {
        const category = expense.category || "Other";
        categoryTotals[category] =
            (categoryTotals[category] || 0) + expense.amount;
    });

    const labels = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(canvas, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: amounts,
                backgroundColor: [
                    "#2563eb",
                    "#16a34a",
                    "#f59e0b",
                    "#9333ea",
                    "#ef4444"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}
renderExpenses();