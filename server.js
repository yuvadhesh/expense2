const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connect MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/expenseTrackerDA', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Expense Schema
const expenseSchema = new mongoose.Schema({
  date: String,
  amount: Number,
  description: String,
  category: String
});

const Expense = mongoose.model('Expense', expenseSchema);

// Routes
app.get('/expenses', async (req, res) => {
  const expenses = await Expense.find().sort({ _id: -1 });
  res.json(expenses);
});

app.post('/expenses', async (req, res) => {
  const { date, amount, description, category } = req.body;
  const expense = new Expense({ date, amount, description, category });
  await expense.save();
  res.json(expense);
});

app.put('/expenses/:id', async (req, res) => {
  const { id } = req.params;
  const { date, amount, description, category } = req.body;
  const expense = await Expense.findByIdAndUpdate(id, { date, amount, description, category }, { new: true });
  res.json(expense);
});

app.delete('/expenses/:id', async (req, res) => {
  const { id } = req.params;
  await Expense.findByIdAndDelete(id);
  res.json({ success: true });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
