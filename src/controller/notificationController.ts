import { NextFunction, Request, Response } from "express";
import { duplicateError } from '../middleware/handleError';
import notificationModel from "../model/notificationModel";

import { CustomRequest } from "../interfaces/express";
import { NotificationType } from "../interfaces/notification";
import { fillMessage } from "../ultis/validationText";

async function getNotificationTable(req: CustomRequest, res: Response) {
    try {
        let fleet_id = req.params.fleet_id;
        let evt_id = req.params.evt_id;
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter as string || "";

        const result = await notificationModel.getNotificationTable(fleet_id, evt_id, index, filter);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getNotificationData(req: CustomRequest, res: Response) {
    try {
        const result = await notificationModel.getNotificationData(req.params.id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createNotificationData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: NotificationType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (validationNotification(body)) {
            res.status(500).json(fillMessage)
            return 0;
        }

        let vehicleIdString = body.vehicleExist.join(",");
        let checkDeviceConnected = await notificationModel.checkDeviceConnected(vehicleIdString);
        for (let i = 0; i < body.vehicleExist.length; i++) {
            let found = checkDeviceConnected.find((e: any) => e.vehicle_id === body.vehicleExist[i]);
            if (!found) {
                res.status(500).json({ status: 0, message: { en: "The vehicle has not yet been equipped with GPS devices.", th: "มีรถที่ยังไม่ได้รับการติดตั้งอุปกรณ์ติดตาม", cn: "" } });
                return 0;
            }
        }

        await notificationModel.createNotificationData(body, user_id);

        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function updateNotificationData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: NotificationType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (validationNotification(body)) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await notificationModel.updateNotificationData(req.params.id, body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function deleteNotificationData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await notificationModel.deleteNotificationData(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getEventName(req: CustomRequest, res: Response) {
    try {
        const result = await notificationModel.getEventName();
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getLineName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await notificationModel.getLineName(profile_id);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getZoneName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        let { fleet_id }: any = req.query;

        const result = await notificationModel.getZoneName(profile_id, fleet_id ?? null);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

export default { getNotificationTable, getNotificationData, createNotificationData, updateNotificationData, deleteNotificationData, getEventName, getLineName, getZoneName }

function validationNotification(input: NotificationType) {
    let body = input.notification;
    let vehicleExist = input.vehicleExist;

    let notificationTypeCheck: boolean = false;
    if (!body.use_email && !body.use_line && !body.use_sms && !body.use_sms_broadcast) {
        notificationTypeCheck = true;
    }
    // if (body.use_line && !body.group_id.length) {
    //     console.log("❌ ใช้ Line แต่ไม่ได้เลือก group_id");
    //     notificationTypeCheck = true;
    // }
    let zoneCheck: boolean = false;
    if (body.evt_id === 19 || body.evt_id === 125) {
        if (!body.zone_id) {
            zoneCheck = true;
        }
    }

    if (!body.fleet_id || !body.evt_id || !body.no_day.length || !vehicleExist.length || notificationTypeCheck || zoneCheck) {
        return 1;
    } else {
        return 0;
    }
}