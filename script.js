// =======================
// Calculator functionality
// =======================
let calcValue = '';
const calcDisplay = document.getElementById("calcDisplay");

function press(val) {
  calcValue += val;
  calcDisplay.value = calcValue;
}

function calculate() {
  try {
    calcValue = eval(calcValue).toString();
    calcDisplay.value = calcValue;
  } catch {
    calcDisplay.value = "Error";
    calcValue = '';
  }
}

function clearCalc() {
  calcValue = '';
  calcDisplay.value = '';
}

// Keyboard support for calculator
document.addEventListener('keydown', function(e) {
  if (document.activeElement.tagName === 'INPUT' && document.activeElement.id !== 'calcDisplay') {
    // Skip if typing in other inputs
    return;
  }

  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.'].includes(e.key)) {
    press(e.key);
  } else if (e.key === 'Enter') {
    calculate();
  } else if (e.key === 'Backspace') {
    calcValue = calcValue.slice(0, -1);
    calcDisplay.value = calcValue;
  } else if (e.key === 'Escape') {
    clearCalc();
  }
});

// =======================
// Expense Tracker
// =======================
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let chart;

function addExpense() {
  const date = document.getElementById("dateInput").value;
  const amount = document.getElementById("expAmount").value;
  const desc = document.getElementById("expDesc").value;
  const cat = document.getElementById("categoryInput").value;
  const addBtn = document.getElementById("addBtn");

  if (!date || !amount || !desc) {
    alert("Please fill all fields!");
    return;
  }

  const editId = addBtn.dataset.editId;

  if (editId) {
    // Update expense and move to top
    const index = expenses.findIndex(e => e.id == editId);
    if (index !== -1) {
      expenses.splice(index, 1); // remove original
      expenses.unshift({
        id: Number(editId),
        date: date,
        amount: Number(amount),
        description: desc,
        category: cat
      });
    }
    addBtn.innerText = "Add Expense";
    delete addBtn.dataset.editId;
  } else {
    // Add new expense at top
    expenses.unshift({
      id: Date.now(),
      date: date,
      amount: Number(amount),
      description: desc,
      category: cat
    });
  }

  localStorage.setItem("expenses", JSON.stringify(expenses));

  // Reset form
  document.getElementById("dateInput").value = "";
  document.getElementById("expAmount").value = "";
  document.getElementById("expDesc").value = "";
  document.getElementById("categoryInput").value = "Food";

  renderList();
  updateChart();
}

function renderList() {
  const list = document.getElementById("expenseList");
  list.innerHTML = "";

  expenses.forEach(exp => {
    const item = document.createElement("div");
    item.className = "item";
    item.innerHTML = `
      <div>
        <strong>${exp.date}</strong><br>
        ₹${exp.amount} - ${exp.description} (${exp.category})
      </div>
      <div>
        <button class="edit-btn" onclick="editExpense(${exp.id})">Edit</button>
        <button class="delete-btn" onclick="removeExpense(${exp.id})">Delete</button>
      </div>
    `;
    list.appendChild(item);
  });
}

function editExpense(id) {
  const exp = expenses.find(e => e.id === id);
  if (!exp) return;

  document.getElementById("dateInput").value = exp.date;
  document.getElementById("expAmount").value = exp.amount;
  document.getElementById("expDesc").value = exp.description;
  document.getElementById("categoryInput").value = exp.category;

  const addBtn = document.getElementById("addBtn");
  addBtn.innerText = "Update Expense";
  addBtn.dataset.editId = id;
}

function removeExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderList();
  updateChart();
}

function updateChart() {
  const ctx = document.getElementById("chart").getContext("2d");
  const categoryTotals = {};
  expenses.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  const colors = labels.map(label => {
    switch(label) {
      case "Food": return "#007bff";
      case "Transport": return "#28a745";
      case "Shopping": return "#ffc107";
      case "Gym": return "#8e44ad";
      case "Other": return "#dc3545";
      default: return "#6c757d";
    }
  });

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Expenses by Category",
        data: data,
        backgroundColor: colors,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Expense by Category" }
      }
    }
  });
}

function exportExcel() {
  if (expenses.length === 0) {
    alert("No data to export!");
    return;
  }

  const excelData = [["ID","Date","Amount","Description","Category"]];
  expenses.forEach(exp => {
    excelData.push([exp.id, exp.date, exp.amount, exp.description, exp.category]);
  });

  const ws = XLSX.utils.aoa_to_sheet(excelData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Expenses");
  XLSX.writeFile(wb, "expense_report.xlsx");
}


// Initial load
renderList();
updateChart();
function updateMonthlyCharts() {
    const container = document.getElementById("monthlyCharts");
    container.innerHTML = "";  // Clear previous charts

    const monthGroups = {};

    // Group expenses by YYYY-MM
    expenses.forEach(exp => {
        const month = exp.date.slice(0, 7);   // 2025-01
        if (!monthGroups[month]) monthGroups[month] = [];
        monthGroups[month].push(exp);
    });

    Object.keys(monthGroups).forEach(month => {
        const div = document.createElement("div");
        div.className = "month-block";

        div.innerHTML = `
            <h3>📅 ${month}</h3>
            <canvas id="chart_${month.replace("-", "_")}"></canvas>
        `;

        container.appendChild(div);

        const totals = {};

        monthGroups[month].forEach(e => {
            totals[e.category] = (totals[e.category] || 0) + e.amount;
        });

        const labels = Object.keys(totals);
        const data = Object.values(totals);

        new Chart(document.getElementById(`chart_${month.replace("-", "_")}`), {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "Expenses",
                    data,
                }]
            }
        });
    });
}
