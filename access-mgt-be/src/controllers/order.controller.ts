import { Request, Response } from "express";
import { _createOrder, _getOrders } from "../services/order.service";
import { AuthUser } from "../types/user";
import { CreateOrderDto } from "../dtos/order.dto";

export async function getOrders(req: Request, res: Response) {
    const user = req.user as AuthUser;
    const orders = await _getOrders(user);
    res.status(200).json(orders);
}

export async function createOrder(req: Request, res: Response) {
    const user = req.user as AuthUser;
    const orderDetails = req.body as CreateOrderDto['body'];
    const order = await _createOrder(user, orderDetails);
    res.status(201).json(order);
}