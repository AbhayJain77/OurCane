const express = require("express");
const cors = require("cors");
const { processRepo } = require("./utils/processRepo");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/submit", async (req, res) => {
  const { repoURL } = req.body;

  if (!repoURL) {
    return res.status(400).json({ error: "Missing repo URL" });
  }

  try {
    const result = await processRepo(repoURL);
    res.json(result);
  } catch (err) {
    console.error("[Server Error]", err);
    res.status(500).json({ error: err.message || "Failed to process repo" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
