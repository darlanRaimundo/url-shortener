import express from "express";
import dotenv from "dotenv";
import shortenRouter from "./routes/shorten";
import redirectRouter from "./routes/redirect";

dotenv.config();

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/shorten", shortenRouter);
app.use("/", redirectRouter);

app.listen(process.env.PORT || 3000, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});
