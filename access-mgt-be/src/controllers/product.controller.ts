import { Request, Response } from "express";
import { _getProducts } from "../services/product.service";

export async function getProducts(req: Request, res: Response) {
    const products = await _getProducts();
    res.status(200).json(products);
}