import { Request, Response } from "express";
import { _createOrder, _deleteOrder, _getOrderById, _getOrders, _updateOrder } from "../services/order.service";
import { AuthUser } from "../types/user";
import { CreateOrderDto, UpdateOrderDto } from "../dtos/order.dto";
import { Role } from "../../generated/prisma/enums";
import { _getUserById } from "../services/user.service";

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

export async function updateOrder(req: Request, res: Response) {
    const user = req.user as AuthUser;
    const orderId = req.params.id as string;
    const orderDetails = req.body as UpdateOrderDto['body'];

    const existingOrder = await _getOrderById(orderId);
    if (!existingOrder) {
        return res.status(404).json({ message: 'Order not found' });
    }
    const customer = await _getUserById(existingOrder?.customerId);
    if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
    }

    if (
        user.role === Role.LOCATION_MANAGER && user.managedLocationId !== customer.locationId ||
        (
            user.role === Role.PRODUCT_MANAGER && 
            !existingOrder.items.some(item => item.productId === user.managedProductId)
        ) ||
        (
            user.role === Role.CUSTOMER && existingOrder.customerId !== user.id
        )
    ) {
        return res.status(403).json({ message: 'Forbidden' });
    }

    const order = await _updateOrder(orderId, orderDetails);
    res.status(200).json(order);
}

export async function deleteOrder(req: Request, res: Response) {
    const user = req.user as AuthUser;
    const orderId = req.params.id as string;
    const existingOrder = await _getOrderById(orderId);
    if (!existingOrder) {
        return res.status(404).json({ message: 'Order not found' });
    }
    const customer = await _getUserById(existingOrder?.customerId);
    if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
    }

    if (
        user.role === Role.LOCATION_MANAGER && user.managedLocationId !== customer.locationId ||
        (
            user.role === Role.PRODUCT_MANAGER && 
            !existingOrder.items.some(item => item.productId === user.managedProductId)
        ) ||
        (
            user.role === Role.CUSTOMER && existingOrder.customerId !== user.id
        )
    ) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    const order = await _deleteOrder(orderId);
    res.status(200).json(order);
}