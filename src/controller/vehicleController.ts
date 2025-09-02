import { NextFunction, Request, Response } from "express";
import vehicleModel from "../model/vehicleModel";
import { duplicateError } from "../middleware/handleError";
import { VehicleType } from "../interfaces/vehicle";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getVehicleTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : (req.query.page as string);
        const index = 10 * (parseInt(page) - 1) + 1;
        const filter = req.query.filter !== undefined ? (req.query.filter as string) : "";
        let { user_id, profile_id } = req.payload;

        const result = await vehicleModel.getVehicleTable(index, filter, user_id)
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleLicensePlate(req: CustomRequest, res: Response) {
    try {
        let fleet_id = req.query.fleet_id as string || null;
        const filter = req.query.filter !== undefined ? (req.query.filter as string) : "";
        let { user_id, profile_id } = req.payload;

        const result = await vehicleModel.getVehicleLicensePlate(fleet_id, filter, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleSetupETA(req: CustomRequest, res: Response) {
    try {
        const body = req.body
        let { user_id, profile_id } = req.payload;

        let fleet_id: string = "(" + body.fleetExist.join(",") + ")";

        const result = await vehicleModel.getVehicleSetupETA(fleet_id, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getVehicleData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await vehicleModel.getVehicleData(req.params.id, profile_id, user_id);

        if (result.vehicle.vehicle_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function deleteVehicle(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await vehicleModel.deleteVehicle(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        console.log(err)
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createVehicleData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: VehicleType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.vehicle.license_plate || !body.vehicle.frame_no) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await vehicleModel.createVehicleData(body, files, user_id)
        res.status(201).json({ status: 1, message: "created seccessfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function updateVehicleData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: VehicleType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.vehicle.license_plate || !body.vehicle.frame_no) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await vehicleModel.updateVehicleData(req.params.id, body, files, user_id)
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function updateVehicleDriver(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await vehicleModel.updateVehicleDriver(body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

export default {
    getVehicleTable,
    getVehicleLicensePlate,
    getVehicleSetupETA,
    getVehicleData,
    deleteVehicle,
    createVehicleData,
    updateVehicleData,
    updateVehicleDriver,
};
