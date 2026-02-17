import { Request, Response } from "express";
import { _createLocation, _getLocations } from "../services/location.service";

export async function getLocations(req: Request, res: Response) {
  try {
    const locations = await _getLocations();
    res.status(200).json(locations);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch locations" });
  }
}

export async function createLocation(req: Request, res: Response) {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  try {
    const location = await _createLocation(name);
    res.status(201).json(location);
  } catch (error: any) {
    if (error.message === "Location already exists") {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: "Failed to create location" });
  }
}
