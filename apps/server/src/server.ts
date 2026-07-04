import dotenv from "dotenv";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import morgan from "morgan";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { createServer } from "http";

import { getIO, initSocket } from "../lib/socket";

dotenv.config();
const app: Application = express();
const PORT = process.env.PORT || 5000;
// Create HTTP Server
const httpServer = createServer(app);

//  Initialize Socket.IO globally 👈
initSocket(httpServer);

// Make 'io' accessible in Express req.app.get("io") for backwards compatibility
app.set("io", getIO());

// Middleware => security, parsing, etc.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// parsing
app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.json());

// logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}


app.get("/", (req: Request, res: Response) => {
  res.send("Hello from the backend!");
});


// global error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.status(500).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// Start the server
httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});