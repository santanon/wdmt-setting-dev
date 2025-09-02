"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
const datetime_1 = require("../ultis/datetime");
const operation = __importStar(require("../operation/index"));
function getNotificationTable(fleet_id, evt_id, index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getNotificationTable(pool, index, filter, fleet_id, evt_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                notification: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getNotificationData(id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getNotificationData(pool, id);
            return {
                notification: result.recordsets[0][0],
                vehicle: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function createNotificationData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            for (const vehicle_id of body.vehicleExist) {
                for (const group_id of body.notification.group_id) {
                    for (const no_day of body.notification.no_day.sort()) {
                        yield operation.createNotificationNew(transaction, body.notification, group_id, no_day, vehicle_id, user_id, datetime);
                    }
                }
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateNotificationData(id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateNotification(transaction, id, body.notification, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function deleteNotificationData(id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteNotificationData(transaction, id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function getEventName() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getEventName(pool);
            return {
                events: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getLineName(profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getLineName(pool, profile_id);
            return {
                lines: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getZoneName(profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getZoneName(pool, profile_id);
            return {
                zone: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function checkDeviceConnected(vehicleIdString) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.checkDeviceConnected(pool, vehicleIdString);
            return result.recordset;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
exports.default = {
    getNotificationTable,
    getNotificationData,
    createNotificationData,
    updateNotificationData,
    deleteNotificationData,
    getEventName,
    getLineName,
    getZoneName,
    checkDeviceConnected
};
