require('dotenv').config();
const express = require('express');
const app = express();
const port = process.env.NODE_PORT;
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const mysql = require('mysql2');
// const bcrypt = require('bcrypt'); 

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Create a MySQL connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});


app.get('/sid', (req, res) => {
    res.send(req.session.id);
})

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/homepage/index.html");
});

app.post("/isLoggedIn", (req, res) => {
    res.status(200).json({message: req.session.is_logged_in, user: req.session.user});
});

app.post('/signup', (req, res) => {
    const { firstname, lastname, email, number, password, confirm_password } = req.body;

    if (!firstname || !lastname || !email || !number || !password || password !== confirm_password) {
        return res.status(400).json({ message: 'Invalid input or passwords do not match.' });
    }

    try {
        const checkQuery = `SELECT * FROM users WHERE email = ? OR phone_number = ?`;
        db.query(checkQuery, [email, number], async (err, results) => {
            if (err) {
                console.error('Error checking user existence:', err.message);
                return res.status(500).json({ message: 'Internal server error at user checking stage.' });
            }

            if (results.length > 0) {
                return res.status(400).json({ message: 'Email or phone number already exists.' });
            }

            // Hash the password
            // const hashedPassword = await bcrypt.hash(password[0], 10);

            const insertQuery = `
                INSERT INTO users (firstname, lastname, email, phone_number, password)
                VALUES (?, ?, ?, ?, ?)
            `;
            db.query(insertQuery, [firstname, lastname, email, number, password], (err, result) => {
                if (err) {
                    console.error('Error inserting user:', err.message);
                    return res.status(500).json({ message: 'Internal server error.' });
                }
                res.sendFile(__dirname + "/public/wrongroute/registered.html");
            });
        });
    } catch (error) {
        console.error('Error handling signup:', error.message);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

app.post('/login', (req, res) =>{
    console.log(req.body);
    const { email, password } = req.body;

    if ( !email || !password ) {
        res.sendFile(__dirname + "/public/wrongroute/login_fail.html");
    }

    try{
        const checkQuery = `SELECT * FROM users WHERE email = ? AND password = ?`;
        db.query(checkQuery, [email, password], async (err, results) => {
            if (err) {
                console.error('Error checking user existence for login:', err.message);
                res.sendFile(__dirname + "/public/wrongroute/login_fail.html");
            }

            if (results.length > 0) {
                console.log(results);
                req.session.is_logged_in = true;
                req.session.user = {firstname: results[0].firstname , lastname: results[0].lastname, email: results[0].email, phone_number: results[0].phone_number };
                // res.sendFile(__dirname + "/public/homepage/index.html");
                res.redirect("/");
            } else {
                res.sendFile(__dirname + "/public/wrongroute/login_fail.html");
            }

        });

    } catch (error){
        console.error('Error handling signup:', error.message);
        res.sendFile(__dirname + "/public/wrongroute/login_fail.html");
    }
});

//route for cart data
app.get('/cart', (req, res) => {
  const cart = req.session.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const delivery = 49; // your delivery fee
  const total = subtotal + delivery;
  res.json({ cart, subtotal, delivery, total });
});



app.get('*', (req, res) => {
    res.sendFile(__dirname + "/public/wrongroute/index.html");
})


db.connect(err => {
    if (err) {
        console.error('Error connecting to MySQL DB:', err.message);
        process.exit(1);
    }

    console.log('Connected to MySQL');
    app.listen(port, () => {
        console.log(`App is running on http://localhost:${port}`);
    });
});
