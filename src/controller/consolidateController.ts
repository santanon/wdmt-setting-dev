import { NextFunction, Request, Response } from 'express';
import consolidateModel from '../model/consolidateModel';
import { VehicleConsolidate } from '../interfaces/consolidate';
import { errorMsg } from '../ultis/errorMsg';

import { CustomRequest } from "../interfaces/express";

async function createVehicleConsolidate(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const customerCode = req.params.customerCode;
        const body: VehicleConsolidate = req.body;
        let { user_id, profile_id } = req.payload;

        let result = await consolidateModel.getFleetCustomerBoxIdConsolidate(customerCode, body.boxId);
        let { fleet_id, customer_id, device_serial_id } = result;
        if (!fleet_id || !customer_id) {
            return res.status(417).json({ status: 4, message: "Vender not Register or Deactivate", result: null });
        }

        if (body.vehiclePlate === undefined || body.chassisNo === undefined || body.boxId === undefined ||
            body.imei === undefined || body.telNo === undefined || body.speedLimit === undefined ||
            body.fuelTankSize === undefined || body.mic === undefined || body.noTemp === undefined ||
            body.minTemp === undefined || body.maxTemp === undefined ||
            body.driverId === undefined || body.driverName === undefined) {
            return res.status(400).json({ status: 3, message: "Missing Normal Parameter", result: null });
        }

        if (!body.vehiclePlate || !body.chassisNo || !body.boxId || typeof (body.speedLimit) !== "number" ||
            typeof (body.fuelTankSize) !== "number" || !body.mic || typeof (body.noTemp) !== "number" /*||
            !body.driverId || !body.driverName*/ ) {
            return res.status(400).json({ status: 3, message: "Missing Required Parameter", result: null });
        }

        await consolidateModel.createVehicleConsolidate(fleet_id, customer_id, body, user_id)

        res.status(200).json({ status: 1, message: "OK", result: null });

    } catch (err: any) {
        if (err.statusCode) {
            res.status(err.statusCode).json(err.error)
        } else {
            res.status(500).json({ status: 0, message: "Internal Server Error", response: String(err) });
        }
    }
}

export default { createVehicleConsolidate }