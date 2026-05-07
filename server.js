const express = require("express");
const app = express();
const investorRoutes = require("./routes/investorRoutes");
const fundRoutes = require("./routes/fundRoutes");
const sipRoutes = require("./routes/sipRoutes");
app.use(express.json());
const db = require("./utility/dbManager").db;

app.use("/api/investors", investorRoutes);
app.use("/api/funds", fundRoutes);
app.use("/api/sips", sipRoutes);

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
