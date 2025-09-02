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
function getDeviceTable(index, filter, checkPackage) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceTable(pool, index, filter, checkPackage);
            return {
                count_data: result.recordsets[0][0].count_data,
                device: result.recordsets[1],
            };
        }
        catch (err) {
            throw err;
        }
    });
}
function getDeviceInVehicle(vehicle_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceInVehicle(pool, vehicle_id);
            return {
                device: result.recordsets[0],
                packageHistory: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDeviceData(device_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDeviceData(pool, device_id);
            return {
                device: result.recordsets[0][0],
                deviceConfig: result.recordsets[1][0],
                deviceOption: result.recordsets[2][0],
            };
        }
        catch (err) {
            throw err;
        }
    });
}
function deleteDevice(device_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteDevice(transaction, device_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            transaction.rollback();
            throw err;
        }
    });
}
function createDeviceData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let deviceResult = yield operation.createDeviceNew(transaction, body.device, user_id, datetime);
            let device_id = yield deviceResult.recordset[0].device_id;
            yield operation.createDeviceConfigNew(transaction, device_id, body.deviceConfig, user_id, datetime);
            yield operation.createDeviceOptionNew(transaction, device_id, body.deviceOption, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateDeviceData(device_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateDevice(transaction, device_id, body.device, user_id, datetime);
            yield operation.updateDeviceConfig(transaction, device_id, body.deviceConfig, user_id, datetime);
            yield operation.updateDeviceOption(transaction, device_id, body.deviceOption, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function checkMigrateDevcie(veh_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield pool.request()
                .input('veh_id', sql.INT, veh_id)
                .query(`
                SELECT VM.veh_id, V.registration, V.frame_no, SP.serial_no
                FROM ZebraDB..veh_mobile VM
                LEFT JOIN ZebraDB..vehicle V
                ON V.veh_id = VM.veh_id
                LEFT JOIN ZebraDB..sim_profile SP
                ON SP.id = VM.mobile_id
                WHERE VM.veh_id = @veh_id
            `);
            return result.recordset[0];
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
exports.default = { getDeviceTable, getDeviceInVehicle, getDeviceData, deleteDevice, createDeviceData, updateDeviceData, checkMigrateDevcie };
