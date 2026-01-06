const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql');

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // replace with your MySQL username
    password: 'urmila@123', // replace with your MySQL password
    database: 'user_data'
});

db.connect(err => {
    if (err) throw err;
    console.log('Connected to database');
});

// Route to handle form submission
app.post('/submit', (req, res) => {
    const { name, email, address, subject } = req.body;
    const sql = 'INSERT INTO users (name, email, address, subject) VALUES (?, ?, ?, ?)';
    db.query(sql, [name, email, address, subject], (err, result) => {
        if (err) throw err;
        res.send('User data inserted successfully');
    });
});

// Serve static files (HTML, CSS, JS)
app.use(express.static('public'));

app.get('/trainers', (req, res) => {
    const sql = 'SELECT id, name, email, address, subject FROM users'; // Explicitly select fields
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database query failed' });
        }
        res.json(results); // Send the results as JSON
    });
});

app.delete('/remove-trainer', (req, res) => {
    const { id } = req.body; // Get the ID from the request body
    console.log(`Received request to delete trainer with ID: ${id}`); // Log the ID

    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Database query failed:', err); // Log the error
            return res.status(500).json({ error: 'Database query failed' });
        }
        if (result.affectedRows === 0) {
            console.log('Trainer not found'); // Log if no rows were affected
            return res.status(404).send('Trainer not found');
        }
        console.log('Trainer removed successfully'); // Log success
        res.send('Trainer removed successfully');
    });
});

// Route to search a trainer by ID
app.get('/search-trainer', (req, res) => {
    const id = req.query.id; // Get the ID from the query parameters
    console.log(`Searching for trainer with ID: ${id}`); // Log the ID

    const sql = 'SELECT * FROM users WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Database query failed:', err); // Log the error
            return res.status(500).json({ error: 'Database query failed' });
        }
        console.log('Query results:', results); // Log the results
        if (results.length === 0) {
            return res.status(404).send('Trainer not found');
        }
        res.json(results[0]); // Send the first result as JSON
    });
});
// Route to get trainers by subject
app.get('/trainer/:subject/topic', (req, res) => {
    const subject = req.params.subject; // Get the subject from the URL parameters
    console.log(`Searching for trainers with subject: ${subject}`); // Log the subject

    const sql = 'SELECT * FROM users WHERE subject = ?';
    db.query(sql, [subject], (err, results) => {
        if (err) {
            console.error('Database query failed:', err); // Log the error
            return res.status(500).json({ error: 'Database query failed' });
        }
        console.log('Query results:', results); // Log the results
        if (results.length === 0) {
            return res.status(404).send('No trainers found for this subject');
        }
        res.json(results); // Send the results as JSON
    });
});

// Route to get all subjects
app.get('/subject', (req, res) => {
    console.log('Fetching all subjects');
    
    const sql = 'SELECT * FROM subjects';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Database query failed:', err);
            return res.status(500).json({ error: 'Database query failed' });
        }
        res.json(results);
    });
});

// Route to get all subjects with their trainers
app.get('/subject/trainers', (req, res) => {
    console.log('Fetching all subjects with their trainers');
    
    // First get all subjects
    const subjectSql = 'SELECT * FROM subjects';
    db.query(subjectSql, (err, subjects) => {
        if (err) {
            console.error('Database query failed:', err);
            return res.status(500).json({ error: 'Database query failed' });
        }
        
        if (subjects.length === 0) {
            return res.json([]); // Return empty array if no subjects
        }
        
        // For each subject, get the trainers
        const subjectsWithTrainers = [];
        let completedQueries = 0;
        
        subjects.forEach(subject => {
            const trainerSql = 'SELECT * FROM users WHERE subject = ?';
            db.query(trainerSql, [subject.name], (err, trainers) => {
                if (err) {
                    console.error('Database query failed:', err);
                    return res.status(500).json({ error: 'Database query failed' });
                }
                
                // Add subject with its trainers to the result array
                subjectsWithTrainers.push({
                    id: subject.id,
                    name: subject.name,
                    trainers: trainers || []
                });
                
                completedQueries++;
                
                // When all queries are done, send the response
                if (completedQueries === subjects.length) {
                    res.json(subjectsWithTrainers);
                }
            });
        });
    });
});

// Route to add a new subject
app.post('/subject', (req, res) => {
    const { name } = req.body; // Get the subject name from the request body
    console.log(`Adding subject: ${name}`); // Log the subject name
    const sql = 'INSERT INTO subjects (name) VALUES (?)';
    db.query(sql, [name], (err, result) => {
        if (err) {
            console.error('Database query failed:', err); // Log the error
            return res.status(500).json({ error: 'Database query failed' });
        }
        res.send('Subject added successfully'); // Success message
    });
});

  

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});