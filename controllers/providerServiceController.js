import mongoose from "mongoose";
import Provider from "../models/Provider.js";
import Service from "../models/Service.js";
import ProviderService from "../models/ProviderService.js";

export const assignServiceToProvider = async (req, res, next) => {
  try {
    const { providerId, serviceId } = req.body;

    if (!providerId || !serviceId) {
      return res.status(400).json({
        message: "providerId and serviceId are required",
      });
    }

    if (
      !mongoose.isValidObjectId(providerId) ||
      !mongoose.isValidObjectId(serviceId)
    ) {
      return res.status(400).json({
        message: "Invalid providerId or serviceId",
      });
    }

    const [provider, service] = await Promise.all([
      Provider.findById(providerId),
      Service.findById(serviceId),
    ]);

    if (!provider || !provider.isActive) {
      return res.status(404).json({
        message: "Active provider not found",
      });
    }

    if (!service || !service.isActive) {
      return res.status(404).json({
        message: "Active service not found",
      });
    }

    const assignment = await ProviderService.findOneAndUpdate(
      {
        provider: providerId,
        service: serviceId,
      },
      {
        $set: { isActive: true },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.status(200).json({
      message: "Service assigned to provider",
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

export const getProvidersByService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    if (!mongoose.isValidObjectId(serviceId)) {
      return res.status(400).json({
        message: "Invalid service ID",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "Active service not found",
      });
    }

    const assignments = await ProviderService.find({
      service: serviceId,
      isActive: true,
    }).populate({
      path: "provider",
      match: { isActive: true },
    });

    const providers = assignments
      .map((assignment) => assignment.provider)
      .filter(Boolean);

    return res.status(200).json({ providers });
  } catch (error) {
    next(error);
  }
};