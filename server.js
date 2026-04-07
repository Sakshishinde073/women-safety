const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql2");
const fs = require("fs");

const app = express();

app.use(bodyParser.json({ limit: "50mb" }));
app.use(express.static("public"));

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "sakshi123", // change if needed
  database: "safety_app"
});

db.connect(err => {
  if (err) {
    console.log("DB Error:", err);
  } else {
    console.log("MySQL Connected");
  }
});

// ================= ALERT =================
app.post("/alert", (req, res) => {
  const { lat, lon, message } = req.body;

  const sql = "INSERT INTO alerts (latitude, longitude, message) VALUES (?, ?, ?)";

  db.query(sql, [lat, lon, message], (err) => {
    if (err) {
      console.log(err);
      res.send("Error saving alert");
    } else {
      res.send("Alert Stored Successfully");
    }
  });
});

// ================= IMAGE UPLOAD =================
app.post("/upload", (req, res) => {
  const { image } = req.body;

  if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
  }

  const base64Data = image.replace(/^data:image\/png;base64,/, "");
  const fileName = "uploads/" + Date.now() + ".png";

  fs.writeFile(fileName, base64Data, "base64", (err) => {
    if (err) {
      console.log(err);
      return res.send("Error saving image");
    }

    const sql = "INSERT INTO photos (img_path) VALUES (?)";

    db.query(sql, [fileName], (err) => {
      if (err) {
        res.send("DB Error");
      } else {
        res.send("Image Saved");
      }
    });
  });
});

// ================= CONTACT =================
app.post("/save-contact", (req, res) => {
  const { name, phone } = req.body;

  const sql = "INSERT INTO contacts (name, phone) VALUES (?, ?)";

  db.query(sql, [name, phone], (err) => {
    if (err) {
      res.send("Error saving contact");
    } else {
      res.send("Contact Saved");
    }
  });
});

// ================= GET CONTACTS =================
app.get("/contacts", (req, res) => {
  db.query("SELECT * FROM contacts", (err, result) => {
    if (err) {
      res.send("Error");
    } else {
      res.json(result);
    }
  });
});

// ================= WHATSAPP LINKS =================
app.get("/send-alert", (req, res) => {

  db.query("SELECT * FROM contacts", (err, contacts) => {
    if (err) return res.send("Error");

    let links = contacts.map(c => {
      return `https://wa.me/91${c.phone}?text=I am in danger! Please help!`;
    });

    res.json(links);
  });

});

// ================= SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});