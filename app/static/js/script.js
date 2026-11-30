const form = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");

let transactions = [];
let expenseChart = null;

// Format currency
function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

// Fetch transactions from Flask
async function loadTransactions() {
    try {
        const response = await fetch("/api/transactions");

        if (!response.ok) {
            throw new Error("Unable to fetch transactions");
        }

        transactions = await response.json();

        displayTransactions();
        updateDashboard();

    } catch (error) {
        console.error(error);
        alert("Could not load transactions from server.");
    }
}

// Update dashboard
function updateDashboard() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expenses").textContent =
        formatMoney(expenses);

    document.getElementById("balance").textContent =
        formatMoney(income - expenses);

    updateChart();
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    transactions.forEach(t => {

        const row = document.createElement("tr");

        const title = document.createElement("td");
        title.textContent = t.title;

        const category = document.createElement("td");
        category.textContent = t.category;

        const date = document.createElement("td");
        date.textContent = t.date;

        const type = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = t.type === "income"
            ? "income-badge"
            : "expense-badge";

        badge.textContent = t.type;

        type.appendChild(badge);

        const amount = document.createElement("td");

        amount.className = t.type === "income"
            ? "income-text"
            : "expense-text";

        amount.textContent =
            (t.type === "income" ? "+" : "-") +
            formatMoney(t.amount);

        const action = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.className = "btn btn-sm btn-outline-danger";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(t.id);
        });

        action.appendChild(deleteButton);

        [
            title,
            category,
            date,
            type,
            amount,
            action
        ].forEach(cell => row.appendChild(cell));

        transactionList.appendChild(row);
    });
}

// Add transaction through Flask
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const transaction = {
        title: document.getElementById("title").value.trim(),
        amount: Number(document.getElementById("amount").value),
        type: document.getElementById("type").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value
    };

    if (
        !transaction.title ||
        !transaction.date ||
        !Number.isFinite(transaction.amount) ||
        transaction.amount <= 0
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    try {

        const response = await fetch("/api/transactions", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(transaction)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to add transaction");
        }

        form.reset();

        await loadTransactions();

        alert("Transaction added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

// Delete transaction through Flask
async function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    try {

        const response = await fetch(`/api/transactions/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete transaction");
        }

        await loadTransactions();

        alert("Transaction deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// Expense chart
function updateChart() {

    const categoryTotals = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            categoryTotals[t.category] =
                (categoryTotals[t.category] || 0) +
                Number(t.amount);

        });

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    if (expenseChart) {

        expenseChart.data.labels = labels;
        expenseChart.data.datasets[0].data = values;
        expenseChart.update();

        return;
    }

    expenseChart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "doughnut",

            data: {
                labels: labels,

                datasets: [{
                    data: values,

                    backgroundColor: [
                        "#3979df",
                        "#16a05a",
                        "#e45454",
                        "#f2b84b",
                        "#8b5cf6",
                        "#14b8a6"
                    ]
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}

// Load data when page opens
loadTransactions();
