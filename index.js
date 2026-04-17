import express from "express";
import { configDotenv } from "dotenv";
import { db } from "./db/index.js";

configDotenv();
const app = express();
app.use(express.json())

app.get('/users', async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM users");
        res.json(result)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.post('/users', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        console.log(name, email, password)
        if (email && name && password) {

            const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);

            if (userCheck.rowCount > 0) {
                return res.status(409).json({ message: "User already exists with this email" });
            }

            const result = await db.query('INSERT INTO users (name, email, password) VALUES($1, $2, $3)', [name, email, password])
            // const result = await db.query("INSERT INTO users (name, email, password) VALUES ('Test', 'test@test.com', '123')")b
            console.log(result.rowcount);
            res.status(200).json({ message: "user added succesfully" })
        } else {
            res.status(400).json({ message: "name, email and password are required" })
        }
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
})


app.put('/users', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const queryText = 'UPDATE users SET name = $1, password = $2 WHERE email = $3';
        const result = await db.query(queryText, [name, password, email]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: "No user found with that email" });
        }
        res.status(200).json({ message: "User updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/users', async (req, res) => {
    try {
        // const { email } = req.query; // From URL: ?email=...

        const { email } = req.body;

        if (!email) return res.status(400).json({ message: "Email parameter is required" });

        const result = await db.query('DELETE FROM users WHERE email = $1', [email]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "No user found with that email" });
        }

        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.listen(process.env.PORT, () => {
    console.log("system is running on port")
})