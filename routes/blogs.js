const express = require('express');
const router = express.Router();
const db = require('../db'); // PostgreSQL connection (pg.Pool or pg.Client)

function isLoggedIn(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

router.get('/blogs', isLoggedIn,(req, res) => {
        res.render('index', { user: req.user });
});

router.get('/post_blog', isLoggedIn, (req, res) => {
    res.render('post_blog', { user: req.user });
});


module.exports = router;