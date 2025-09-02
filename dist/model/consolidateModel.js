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
const consolidate_1 = require("../ultis/consolidate");
const operation = __importStar(require("../operation/index"));
const consolidate_2 = require("../ultis/consolidate");
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
function getFleetCustomerBoxIdConsolidate(customerCode, boxId) {
    var _a, _b, _c;
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getFleetCustomerConsolidate(pool, customerCode, boxId);
            return {
                fleet_id: (_a = result.recordsets[0][0]) === null || _a === void 0 ? void 0 : _a.fleet_id,
                customer_id: (_b = result.recordsets[0][0]) === null || _b === void 0 ? void 0 : _b.customer_id,
                device_serial_id: (_c = result.recordsets[1][0]) === null || _c === void 0 ? void 0 : _c.device_serial_id,
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function createVehicleConsolidate(fleet_id, customer_id, body, action_by) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            // get latest veh_id in consolidate type (243490xxx)
            let vehResult = yield operation.getLatestVehIdConsolidate(transaction);
            let veh_id = yield vehResult.recordset[0].veh_id;
            veh_id = parseInt(veh_id) + 1;
            // check device serial exist or not
            let deviceSerialFound = yield operation.findDeviceSerialBySerialId(transaction, body.boxId);
            let device_serial_id = (_b = (_a = deviceSerialFound.recordset[0]) === null || _a === void 0 ? void 0 : _a.device_serial_id) !== null && _b !== void 0 ? _b : null;
            if (!device_serial_id) {
                let deviceSerialBody = (0, consolidate_1.deviceSerialConsolidate)(body.boxId, body.imei, datetime);
                let deviceSerialResult = yield operation.createDeviceSerialNew(transaction, deviceSerialBody, action_by, datetime);
                device_serial_id = deviceSerialResult.recordset[0].device_serial_id;
            }
            // check vehicle exist or not
            let vehicleFound = yield operation.findVehicleByFrameNO(transaction, body.chassisNo);
            let vehicle_id = (_d = (_c = vehicleFound.recordset[0]) === null || _c === void 0 ? void 0 : _c.vehicle_id) !== null && _d !== void 0 ? _d : null;
            if (!vehicle_id) {
                let vehicleBody = (0, consolidate_2.vehicleConsolidate)(body.vehiclePlate, body.chassisNo);
                let vehicleResult = yield operation.createVehicleNew(transaction, vehicleBody, action_by, datetime);
                vehicle_id = vehicleResult.recordset[0].vehicle_id;
                let vehiclePermitBody = (0, consolidate_1.vehiclePermitConsolidate)();
                yield operation.createVehiclePermit(transaction, vehicle_id, vehiclePermitBody, action_by, datetime);
            }
            else {
                let vehicleBody = vehicleFound.recordset[0];
                vehicleBody.license_plate = body.vehiclePlate;
                yield operation.updateVehicle(transaction, vehicle_id, vehicleBody, action_by, datetime);
            }
            // check exist vehicle and device that connected
            let checkConnected = yield operation.checkExistVehicleDeviceSerialConnected(transaction, vehicle_id, device_serial_id);
            let connected = (_f = (_e = checkConnected.recordset[0]) === null || _e === void 0 ? void 0 : _e.result) !== null && _f !== void 0 ? _f : null;
            if (!connected) {
                // insert device table
                let deviceBody = (0, consolidate_2.deviceConsolidate)(String(veh_id), device_serial_id);
                let deviceResult = yield operation.createDeviceNew(transaction, deviceBody, action_by, datetime);
                let device_id = deviceResult.recordset[0].device_id;
                let deviceConfigBody = (0, consolidate_2.deviceConfigConsolidate)(body.speedLimit, body.boxId, body.telNo);
                yield operation.createDeviceConfigNew(transaction, device_id, deviceConfigBody, action_by, datetime);
                let deviceOptionBody = (0, consolidate_2.deviceOptionConsolidate)(body.minTemp, body.maxTemp, body.mic);
                yield operation.createDeviceOptionNew(transaction, device_id, deviceOptionBody, action_by, datetime);
                // delete fleet_vehicle consolidate
                let fleetIdResult = yield operation.getFleetVehicleConsolidateByVehicleId(transaction, vehicle_id);
                let vehicleResult = yield operation.getFleetVehicleConsolidateByDeviceSerialId(transaction, device_serial_id);
                let fleetIdArray = fleetIdResult.recordset;
                let vehicleIdArray = vehicleResult.recordset;
                // console.log(fleetIdArray)
                // console.log(vehicleIdArray)
                for (let i = 0; i < fleetIdArray.length; i++) {
                    yield operation.unlinkFleetVehicle(transaction, fleetIdArray[i].fleet_id, vehicle_id, action_by, datetime);
                }
                for (let j = 0; j < vehicleIdArray.length; j++) {
                    yield operation.unlinkFleetVehicle(transaction, fleet_id, vehicleIdArray[j].vehicle_id, action_by, datetime);
                }
                // clear device_serial box for new connection
                yield operation.unlinkPackageHistoryByDeviceSerialId(transaction, device_serial_id, datetime);
                // clear device_serial box for new connection
                yield operation.unlinkPackageHistoryByVehicleId(transaction, vehicle_id, datetime);
                // insert packageHistory
                yield operation.linkPackageHistory(transaction, vehicle_id, device_id, null, action_by, datetime);
                // insert fleet_vehicle, vehlcie_customer
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, action_by, datetime);
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, action_by, datetime);
            }
            //ZebraDB_Log..mbox_status
            yield operation.createMboxStatus(transaction, veh_id, datetime);
            if (body.driverName && body.driverName !== "-") {
                // check person exist or not
                let personFound = yield operation.findPersonByFullname(transaction, body.driverName);
                let person_id = (_h = (_g = personFound.recordset[0]) === null || _g === void 0 ? void 0 : _g.person_id) !== null && _h !== void 0 ? _h : null;
                if (!person_id) {
                    let personBody = (0, consolidate_1.personConsolidate)(body.driverName);
                    let personResult = yield operation.createPersonNew(transaction, personBody, action_by, datetime);
                    person_id = personResult.recordset[0].person_id;
                    yield operation.linkPersonRole(transaction, person_id, 19, action_by, datetime);
                }
                yield operation.createCardNew(transaction, { card_code_id: 16, value: body.driverId, person_id }, person_id, action_by, datetime);
                // insert fleet_person, customer_person, vehicle_person
                yield operation.linkFleetPerson(transaction, fleet_id, person_id, action_by, datetime);
                yield operation.linkCustomerPerson(transaction, customer_id, person_id, action_by, datetime);
                yield operation.linkVehiclePerson(transaction, vehicle_id, person_id, action_by, datetime);
            }
            yield operation.updateVehIdVenderVehicles(transaction, veh_id, body.boxId, body.chassisNo);
            yield transaction.commit();
        }
        catch (err) {
            // console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
exports.default = { getFleetCustomerBoxIdConsolidate, createVehicleConsolidate };
