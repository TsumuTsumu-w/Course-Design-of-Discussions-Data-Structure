const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

// 提供 public 目录作为静态资源
app.use(express.static(path.join(__dirname, "public")));

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});