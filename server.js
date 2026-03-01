const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');  // USE CORS SO THE BROWSER DONT BLOCK TASKS FOR SEFATY REASONS          
const app = express();
app.use(cors());   // SERVER LET THE HTML TO TAKE THE TASKS         

// 1. MIDDLEWARE
app.use(express.json());

// 2. MONGODB CONNECTION 

const mongoURI = "*******";

mongoose.connect(mongoURI)
    .then(() => console.log("Συνδέθηκα στη MongoDB!"))
    .catch(err => console.error("Σφάλμα σύνδεσης:", err));

// 3. TODO MODEL (Schema)
const TodoSchema = new mongoose.Schema({
    task: { type: String, required: true },
    completed: { type: Boolean, default: false }
});

const Todo = mongoose.model('Todo', TodoSchema);

// 4. ROUTES (REST API)

// GET: Φέρε όλα τα todos από τη βάση
app.get('/todos', async (req, res) => {
    const todos = await Todo.find();
    res.json(todos);
});

// POST: Αποθήκευσε ένα νέο todo στη βάση
app.post('/todos', async (req, res) => {
    try {
        const newTodo = new Todo({
            task: req.body.task
        });
        const savedTodo = await newTodo.save();
        res.status(201).json(savedTodo);
    } catch (err) {
        res.status(400).json({ error: "Αποτυχία δημιουργίας task" });
    }
});

// PATCH: Ενημέρωσε αν ένα task ολοκληρώθηκε (Update)
app.patch('/todos/:id', async (req, res) => {
    try {
        const updatedTodo = await Todo.findByIdAndUpdate(
            req.params.id, 
            { completed: req.body.completed },
            { new: true } // Επιστρέφει το ανανεωμένο αντικείμενο
        );
        res.json(updatedTodo);
    } catch (err) {
        res.status(404).json({ error: "Δεν βρέθηκε το task" });
    }
});

// DELETE: Διάγραψε ένα task
app.delete('/todos/:id', async (req, res) => {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ message: "Το task διαγράφηκε επιτυχώς" });
});

// 5. START SERVER
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});



