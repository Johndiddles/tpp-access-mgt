import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { hashPassword, verifyPassword } from "../util/password";
import { _createUser, _loginUser } from "../services/user.service";

export async function createUser(req: Request, res: Response) {
  const { email, password } = req.body;

  const user = await _createUser(email, password);
  res.status(201).json(user);
}

export async function loginUser(req: Request, res: Response) {
  const { email, password } = req.body;
  try {
    const { token, user } = await _loginUser(email, password);
    res.status(200).json({ token, user });
  } catch (error) {
    res.status(401).json({ message: "Invalid credentials" });
  }
}