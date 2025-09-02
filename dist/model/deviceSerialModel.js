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
const datetime_1 = require("../ultis/datetime");
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
const operation = __importStar(require("../operation/index"));
function getDeviceSerialTable(index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceSerialTable(pool, index, filter);
            return {
                count_data: result.recordsets[0][0].count_data,
                deviceSerial: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDeviceSerialId(type, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceSerialId(pool, type, user_id);
            return {
                deviceSerials: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDeviceSerialData(device_serial_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceSerialData(pool, device_serial_id);
            return {
                deviceSerial: result.recordsets[0][0],
                device: result.recordsets[1],
                installation: result.recordsets[2],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function deleteDeviceSerial(device_serial_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteDeviceSerial(transaction, device_serial_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            transaction.rollback();
            throw err;
        }
    });
}
function createDeviceSerialData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let deviceSerialResult = yield operation.createDeviceSerialNew(transaction, body.deviceSerial, user_id, datetime);
            let device_serial_id = deviceSerialResult.recordset[0].device_serial_id;
            for (const device of body.deviceNew) {
                let deviceWithDeviceSerialId = device;
                deviceWithDeviceSerialId.device['device_serial_id'] = device_serial_id;
                let deviceResult = yield operation.createDeviceNew(transaction, deviceWithDeviceSerialId.device, user_id, datetime);
                let device_id = deviceResult.recordset[0].device_id;
                yield operation.createDeviceConfigNew(transaction, device_id, deviceWithDeviceSerialId.deviceConfig, user_id, datetime);
                yield operation.createDeviceOptionNew(transaction, device_id, device.deviceOption, user_id, datetime);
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
function updateDeviceSerialData(device_serial_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateDeviceSerial(transaction, device_serial_id, body.deviceSerial, user_id, datetime);
            for (const device of body.deviceNew) {
                let deviceWithDeviceSerialId = device;
                deviceWithDeviceSerialId.device['device_serial_id'] = parseInt(device_serial_id);
                let deviceResult = yield operation.createDeviceNew(transaction, deviceWithDeviceSerialId.device, user_id, datetime);
                let device_id = deviceResult.recordset[0].device_id;
                yield operation.createDeviceConfigNew(transaction, device_id, deviceWithDeviceSerialId.deviceConfig, user_id, datetime);
                yield operation.createDeviceOptionNew(transaction, device_id, device.deviceOption, user_id, datetime);
            }
            for (const device of body.deviceDelete) {
                yield operation.deleteDevice(transaction, device, user_id, datetime);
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
exports.default = { getDeviceSerialTable, getDeviceSerialId, getDeviceSerialData, deleteDeviceSerial, createDeviceSerialData, updateDeviceSerialData };
