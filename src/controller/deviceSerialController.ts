import { NextFunction, Request, Response } from "express";
import deviceSerialModel from "../model/deviceSerialModel";
import { duplicateError } from '../middleware/handleError';
import { DeviceSerialType } from "../interfaces/deviceSerial";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getDeviceSerialTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";

        const result = await deviceSerialModel.getDeviceSerialTable(index, filter)
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getDeviceSerialId(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const type = req.query.type as string || "";

        const result = await deviceSerialModel.getDeviceSerialId(type, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getDeviceSerialData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await deviceSerialModel.getDeviceSerialData(req.params.id, user_id);
            
        if (result.deviceSerial.device_serial_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function deleteDeviceSerial(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await deviceSerialModel.deleteDeviceSerial(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createDeviceSerialData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: DeviceSerialType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.deviceSerial.serial_id || !body.deviceSerial.device_type_code_id) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await deviceSerialModel.createDeviceSerialData(body, user_id);
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateDeviceSerialData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: DeviceSerialType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.deviceSerial.serial_id || !body.deviceSerial.device_type_code_id) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await deviceSerialModel.updateDeviceSerialData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

export default { getDeviceSerialTable, getDeviceSerialId, getDeviceSerialData, deleteDeviceSerial, createDeviceSerialData, updateDeviceSerialData }