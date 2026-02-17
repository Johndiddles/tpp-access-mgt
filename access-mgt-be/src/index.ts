import express, { Application, Request, Response } from "express";
import dotenv from "dotenv";
import { AppRouter } from "./routes";
import cors from "cors";
dotenv.config();

const app: Application = express();
const PORT: number = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.send("Welcome to TPP access management backend!");
});

app.use('/api', AppRouter );

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});