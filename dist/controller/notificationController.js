"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const handleError_1 = require("../middleware/handleError");
const notificationModel_1 = __importDefault(require("../model/notificationModel"));
const validationText_1 = require("../ultis/validationText");
function getNotificationTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let fleet_id = req.params.fleet_id;
            let evt_id = req.params.evt_id;
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter || "";
            const result = yield notificationModel_1.default.getNotificationTable(fleet_id, evt_id, index, filter);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getNotificationData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield notificationModel_1.default.getNotificationData(req.params.id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createNotificationData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (validationNotification(body)) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            let vehicleIdString = body.vehicleExist.join(",");
            let checkDeviceConnected = yield notificationModel_1.default.checkDeviceConnected(vehicleIdString);
            for (let i = 0; i < body.vehicleExist.length; i++) {
                let found = checkDeviceConnected.find((e) => e.vehicle_id === body.vehicleExist[i]);
                if (!found) {
                    res.status(500).json({ status: 0, message: { en: "The vehicle has not yet been equipped with GPS devices.", th: "มีรถที่ยังไม่ได้รับการติดตั้งอุปกรณ์ติดตาม", cn: "" } });
                    return 0;
                }
            }
            yield notificationModel_1.default.createNotificationData(body, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateNotificationData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (validationNotification(body)) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield notificationModel_1.default.updateNotificationData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteNotificationData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield notificationModel_1.default.deleteNotificationData(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getEventName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield notificationModel_1.default.getEventName();
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getLineName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield notificationModel_1.default.getLineName(profile_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getZoneName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield notificationModel_1.default.getZoneName(profile_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = { getNotificationTable, getNotificationData, createNotificationData, updateNotificationData, deleteNotificationData, getEventName, getLineName, getZoneName };
function validationNotification(input) {
    let body = input.notification;
    let vehicleExist = input.vehicleExist;
    let notificationTypeCheck = false;
    if (!body.use_email && !body.use_line && !body.use_sms && !body.use_sms_broadcast) {
        notificationTypeCheck = true;
    }
    if (body.use_line && !body.group_id.length) {
        notificationTypeCheck = true;
    }
    let zoneCheck = false;
    if (body.evt_id === 19 || body.evt_id === 125) {
        if (!body.zone_id) {
            zoneCheck = true;
        }
    }
    if (!body.fleet_id || !body.evt_id || !body.no_day.length || !vehicleExist.length || notificationTypeCheck || zoneCheck) {
        return 1;
    }
    else {
        return 0;
    }
}
