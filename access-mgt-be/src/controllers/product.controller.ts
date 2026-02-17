import { Request, Response } from "express";
import { _getProducts, _createProduct } from "../services/product.service";

export async function getProducts(req: Request, res: Response) {
  const products = await _getProducts();
  res.status(200).json(products);
}

export async function createProduct(req: Request, res: Response) {
  const { name, category } = req.body;
  if (!name || !category) {
    return res.status(400).json({ message: "Name and category are required" });
  }
  const product = await _createProduct(name, category);
  res.status(201).json(product);
}
