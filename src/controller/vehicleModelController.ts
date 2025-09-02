import { NextFunction, Request, Response } from "express";
import vehicleModelModel from "../model/vehicleModelModel";
import { duplicateError } from "../middleware/handleError";
import { VehicleModelType } from "../interfaces/vehicleModel";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getVehicleModelTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";

        const result = await vehicleModelModel.getVehicleModelTable(index, filter);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleModelData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await vehicleModelModel.getVehicleModelData(req.params.id, user_id);
        
        if (result.vehicleModel.vehicle_model_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createVehicleModelData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: VehicleModelType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.vehicleModel.brand || !body.vehicleModel.model) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await vehicleModelModel.createVehicleModelData(body, user_id);
        res.status(201).json({ status: 1, message: "created seccessfully" });
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateVehicleModelData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: VehicleModelType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.vehicleModel.brand || !body.vehicleModel.model) {
            res.status(500).json(fillMessage)
            return 0;
        }
        
        await vehicleModelModel.updateVehicleModelData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated seccessfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function deleteVehicleModelData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const id = req.params.id;
        let { user_id, profile_id } = req.payload;

        await vehicleModelModel.deleteVehicleModelData(id, user_id)
        res.status(200).json({ status: 1, message: "deleted seccessfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleModelBrand(req: CustomRequest, res: Response) {
    try {
        const result = await vehicleModelModel.getVehicleModelBrand();
        res.status(200).json({ status: 1, message: "ok", response: result})
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleModelModel(req: CustomRequest, res: Response) {
    try {
        const brand = req.query.brand !== undefined ? req.query.brand as string : "%";
        const result = await vehicleModelModel.getVehicleModelModel(brand);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}


export default { getVehicleModelTable, getVehicleModelData, createVehicleModelData, updateVehicleModelData, deleteVehicleModelData, getVehicleModelBrand, getVehicleModelModel }