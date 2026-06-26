const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const SECRET_KEY = "mysecretkey";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "mini_crm"
});

db.connect((err) => {
  if (err) {
    console.log(err);
    return;
  }
  console.log("MySQL Connected");
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader)
    return res.status(401).json({
      message: "Access Denied"
    });

  const token = authHeader.split(" ")[1];

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err)
      return res.status(403).json({
        message: "Invalid Token"
      });

    req.user = user;
    next();
  });
}

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM admins WHERE email = ?",
    [email],
    async (err, results) => {
      if (err)
        return res.status(500).json(err);

      if (results.length === 0)
        return res.status(400).json({
          message: "Admin not found"
        });

      const admin = results[0];

      const validPassword =
        await bcrypt.compare(
          password,
          admin.password
        );

      if (!validPassword)
        return res.status(400).json({
          message: "Invalid Password"
        });

      const token = jwt.sign(
        {
          id: admin.id,
          email: admin.email
        },
        SECRET_KEY,
        {
          expiresIn: "1d"
        }
      );

      res.json({
        token
      });
    }
  );
});

app.post("/api/leads", (req, res) => {

  const {
    name,
    email,
    phone,
    source
  } = req.body;

  db.query(
    `INSERT INTO leads
     (name,email,phone,source)
     VALUES (?,?,?,?)`,
    [
      name,
      email,
      phone,
      source
    ],
    (err, result) => {

      if (err)
        return res.status(500).json(err);

      res.json({
        message: "Lead Created"
      });
    }
  );
});

app.get(
  "/api/leads",
  authenticateToken,
  (req, res) => {

    db.query(
      "SELECT * FROM leads ORDER BY id DESC",
      (err, results) => {

        if (err)
          return res.status(500).json(err);

        res.json(results);
      }
    );
  }
);

app.get(
  "/api/leads/:id",
  authenticateToken,
  (req, res) => {

    const leadId = req.params.id;

    db.query(
      "SELECT * FROM leads WHERE id=?",
      [leadId],
      (err, leadResult) => {

        if (err)
          return res.status(500).json(err);

        if (leadResult.length === 0)
          return res.status(404).json({
            message: "Lead Not Found"
          });

        db.query(
          "SELECT * FROM notes WHERE lead_id=?",
          [leadId],
          (err, noteResult) => {

            if (err)
              return res.status(500).json(err);

            const lead = leadResult[0];

            lead.notes = noteResult;

            res.json(lead);
          }
        );
      }
    );
  }
);

app.put(
  "/api/leads/:id/status",
  authenticateToken,
  (req, res) => {

    const { status } = req.body;

    db.query(
      "UPDATE leads SET status=? WHERE id=?",
      [status, req.params.id],
      (err) => {

        if (err)
          return res.status(500).json(err);

        res.json({
          message: "Status Updated"
        });
      }
    );
  }
);

app.post(
  "/api/leads/:id/notes",
  authenticateToken,
  (req, res) => {

    const { note } = req.body;

    db.query(
      `INSERT INTO notes
       (lead_id,note)
       VALUES (?,?)`,
      [req.params.id, note],
      (err) => {

        if (err)
          return res.status(500).json(err);

        res.json({
          message: "Note Added"
        });
      }
    );
  }
);

app.listen(5000, () => {
  console.log(
    "Server Running On Port 5000"
  );
});