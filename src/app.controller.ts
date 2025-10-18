import { resolve } from "path";
import { config } from "dotenv";
config({ path: resolve("./config/.env") });

import express, {
  Application,
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import http from "http";
import { Server } from "socket.io";

import { AppError } from "./utils/classError";
import userRouter from "./modules/users/user.controller";
import { connectDB } from "./DB/connectionDB";
import PostController from "./modules/posts/post.controller";
import { authenticate } from "./middleware/Authentication";
import { multerCloud } from "./middleware/multer.cloud";
import { createPostSchema } from "./modules/posts/post.validation";
import { commentController } from "./modules/comments/comment.controller";
import { createCommentSchema } from "./modules/comments/comment.validation";
import UserService from "./modules/users/user.service";
import { socketHandler } from "./socket";

// ===== GraphQL imports =====
import { graphqlHTTP } from "express-graphql";
import { schema } from "./schema/schema";

// ===== Multer setup =====
const upload = multerCloud({
  fileTypes: ["image/png", "image/jpg", "image/jpeg"],
});

// ===== Express App =====
const app: Application = express();
const port: number = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// ===== Middleware =====
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 10,
    message: { error: "STOP......😓😓😓" },
    standardHeaders: true,
    legacyHeaders: false,
    statusCode: 429,
  })
);

// ===== GraphQL Endpoint =====
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    graphiql: true,
  })
);

// ===== Base Route =====
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "Welcome 👍👍" });
});

// ===== Users Routes =====
app.use("/users", userRouter);

// ===== Update User Role =====
app.patch(
  "/users/role/:userId",
  authenticate,
  UserService.updateRole.bind(UserService)
);

// ===== Posts Routes =====
app.post(
  "/posts",
  authenticate,
  upload.array("attachments"),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = { ...req.body };

      if (req.files && (req.files as Express.Multer.File[]).length > 0) {
        data.attachments = (req.files as Express.Multer.File[]).map((file) => ({
          filename: file.originalname,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size,
        }));
      }

      createPostSchema.parse(data);
      PostController.createPost({ ...req, body: data } as any, res, next);
    } catch (err) {
      next(err);
    }
  }
);

// ===== Comments Routes =====
app.post(
  "/comments",
  authenticate,
  upload.array("attachments"),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: any = {
        content: req.body.content,
        postId: req.body.postId,
      };

      if (req.files && (req.files as Express.Multer.File[]).length > 0) {
        data.attachments = (req.files as Express.Multer.File[]).map((file) => ({
          filename: file.originalname,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size,
        }));
      }

      createCommentSchema.parse(data);
      commentController.create({ ...req, body: data } as any, res, next);
    } catch (err) {
      next(err);
    }
  }
);

// ===== Error Handling =====
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Invalid URL ${req.originalUrl} 🚫`, 404));
});

const errorHandler: ErrorRequestHandler = (err: any, req, res, next) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  res.status(statusCode).json({
    status: "error",
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
app.use(errorHandler);

// ===== HTTP + Socket.IO =====
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

socketHandler(io);

// ===== Export =====
export { server, connectDB, port };
