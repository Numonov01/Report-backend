import express from "express";
import cors from "cors";
import path from "path";
import router from "./routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import { env } from "./utils/env";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.get("/", (req, res) => {
  res.send("Backend TypeScript bilan ishlayapti");
});

app.use("/", router);

app.use(errorMiddleware);

app.listen(env.port, () => {
  console.log(`Server: http://localhost:${env.port}`);
});
