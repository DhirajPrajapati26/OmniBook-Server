import mongoose from "mongoose";
import Provider from "../models/Provider.js";

export const createProvider = async (req, res, next) => {
  try {
    const { name, isActive, weeklySchedule, dateExceptions } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Provider name is required",
      });
    }

    if (weeklySchedule !== undefined && !Array.isArray(weeklySchedule)) {
      return res.status(400).json({
        message: "weeklySchedule must be an array",
      });
    }

    if (dateExceptions !== undefined && !Array.isArray(dateExceptions)) {
      return res.status(400).json({
        message: "dateExceptions must be an array",
      });
    }

    if (isActive !== undefined && typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be a boolean",
      });
    }

    const provider = await Provider.create({
      name: name.trim(),
      ...(isActive !== undefined && { isActive }),
      weeklySchedule: weeklySchedule ?? [],
      dateExceptions: dateExceptions ?? [],
    });

    return res.status(201).json({
      message: "Provider created successfully",
      provider,
    });
  } catch (error) {
    next(error);
  }
};

export const getProviders = async (req, res, next) => {
  try {
    const providers = await Provider.find({}).sort({ name: 1 });

    return res.status(200).json({ providers });
  } catch (error) {
    next(error);
  }
};

export const getActiveProviders = async (req, res, next) => {
  try {
    const providers = await Provider.find({ isActive: true }).sort({
      name: 1,
    });

    return res.status(200).json({ providers });
  } catch (error) {
    next(error);
  }
};

export const updateProviderSchedule = async (req, res, next) => {
  try {
    const { providerId } = req.params;
    const { weeklySchedule, dateExceptions } = req.body;

    if (!mongoose.isValidObjectId(providerId)) {
      return res.status(400).json({
        message: "Invalid provider ID",
      });
    }

    if (weeklySchedule === undefined && dateExceptions === undefined) {
      return res.status(400).json({
        message: "Provide weeklySchedule or dateExceptions to update",
      });
    }

    if (weeklySchedule !== undefined && !Array.isArray(weeklySchedule)) {
      return res.status(400).json({
        message: "weeklySchedule must be an array",
      });
    }

    if (dateExceptions !== undefined && !Array.isArray(dateExceptions)) {
      return res.status(400).json({
        message: "dateExceptions must be an array",
      });
    }

    const provider = await Provider.findById(providerId);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    if (weeklySchedule !== undefined) {
      provider.weeklySchedule = weeklySchedule;
    }

    if (dateExceptions !== undefined) {
      provider.dateExceptions = dateExceptions;
    }

    await provider.save();

    return res.status(200).json({
      message: "Provider schedule updated",
      provider,
    });
  } catch (error) {
    next(error);
  }
};