const express = require("express");
const app = express();

const fs = require("fs");

const port = process.env.PORT || 3000;

// Lire le secret depuis le fichier monté par Swarm
let secret;
try {
  secret = fs.readFileSync("/run/secrets/app_secret", "utf8").trim();
} catch (e) {
  secret = process.env.APP_SECRET || "non_defini";
}

app.get("/", (req, res) => {
  res.json({
    message: "Hello World",
    secret: secret,
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
