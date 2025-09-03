const express = require('express');
const router = express.Router();
const db = require('../db'); // PostgreSQL connection (pg.Pool or pg.Client)
const bcrypt = require('bcrypt');

// Home
router.get('/', (req, res) => {
    res.render('index', { user: req.session.user });
});

// Register page
router.get('/register', (req, res) => {
    res.render('register', { user: req.session.user });
});

// Register user
router.post('/register', async (req, res) => {
    const { fullName, email, password, confirmPassword } = req.body;
    const [first_name, last_name] = fullName.split(' ');

    if (!fullName || !email || !password || !confirmPassword) {
        return res.status(400).send('All fields are required');
    }
    if (password !== confirmPassword) {
        return res.status(400).send('Passwords do not match');
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const query = `
            INSERT INTO username (first_name, last_name, email, password, authen)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING iduser
        `;
        const values = [first_name, last_name, email, hashedPassword, 1];

        const result = await db.query(query, values);
        console.log('User registered successfully:', result.rows[0]);

        res.redirect('/login');
    } catch (err) {
        console.error('Error inserting user:', err);
        res.status(500).send('Internal server error');
    }
});

// Login page
router.get('/login', (req, res) => {
    res.render('login');
});

// Login user
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log('Login attempt for email:', email);
    console.log('Login attempt for password:', password);

    if (!email || !password) {
        return res.status(400).send('Email and password are required');
    }

     try {
        const query = 'SELECT * FROM username WHERE email=$1';
        const values = [email];
        const result = await db.query(query, values);

        if (result.rows.length > 0) {
            const user = result.rows[0];
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                req.session.user = user.email;
                console.log('User logged in successfully:', user);
                console.log('Session user:', req.session.user);

                return res.redirect('/blogs');
            }
        }

        console.log('Invalid email or password for email:', email);
        return res.status(401).send('Invalid email or password');
    } catch (err) {
        console.error('Error querying database:', err);
        return res.status(500).send('Internal server error');
    }
});

module.exports = router;