import dotenv from "dotenv";
import express, {
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { edgestoreHandler } from "@repo/edgestore"
import { createServer } from "http";
import { getIO, initSocket } from "@repo/socket";
import dashboardRouter from "../routes/dashboard.js";
import { auth } from "@repo/auth";
import categoryRouter from "../routes/category.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

initSocket(httpServer);

app.set("io", getIO());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/edgestore/*splat", edgestoreHandler);
app.post("/edgestore/*splat", edgestoreHandler);

app.use("/api/dashboard", dashboardRouter);
app.use("/api/category", categoryRouter);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello from the backend!");
});

app.get("/api/me", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  res.status(200).json({ session });
});


app.use((err: any, req: Request, res: Response, next: any) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.status(500).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});