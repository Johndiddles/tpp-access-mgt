import { Request, Response } from "express";
import { _createUser, _getUserByEmail, _getUsers, _loginUser } from "../services/user.service";
import { CreateUserDto } from "../dtos/user.dto";

export async function createUser(req: Request, res: Response) {
  const userDetails = req.body as CreateUserDto['body'];

  const existingUser = await _getUserByEmail(userDetails.email);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await _createUser(userDetails);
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

export async function getUsers(req: Request, res: Response) {
  const user = req.user!;
  const query = req.query as Record<string, string>;
  const users = await _getUsers(user, query);
  res.status(200).json(users);
}