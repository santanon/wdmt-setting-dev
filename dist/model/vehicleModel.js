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
const devConfig = require("../config/dbconfig");
const sql = require("mssql");
const operation = __importStar(require("../operation/index"));
function getVehicleTable(index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getVehicleTable(pool, index, filter, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                vehicle: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getVehicleLicensePlate(fleet_id, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getVehicleLicensePlate(pool, fleet_id, filter, user_id);
            return {
                vehicle: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getVehicleData(vehicle_id, profile_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getVehicleData(pool, vehicle_id, profile_id, user_id);
            return {
                vehicle: result.recordsets[0][0],
                vehiclePermit: result.recordsets[1][0],
                customer: result.recordsets[2],
                customer_lessee: result.recordsets[3],
                person: result.recordsets[4],
                fleet: result.recordsets[5],
                document: result.recordsets[6],
                device: result.recordsets[7],
                installation: result.recordsets[8],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function deleteVehicle(vehicle_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteVehicle(transaction, vehicle_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function createVehicleData(body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let vehicleResult = yield operation.createVehicleNew(transaction, body.vehicle, user_id, datetime);
            let vehicle_id = yield vehicleResult.recordset[0].vehicle_id;
            yield operation.createVehiclePermit(transaction, vehicle_id, body.vehiclePermit, user_id, datetime);
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerExist) {
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime);
            }
            // 
            for (const customerRent of body.customerRentNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime);
                let rent_customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkVehicleRent(transaction, vehicle_id, rent_customer_id, user_id, datetime);
                for (const contact of customerRent.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerRentExist) {
                yield operation.linkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
            }
            // 
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 19, user_id, datetime);
                yield operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime);
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personExist) {
                yield operation.linkVehiclePerson(transaction, vehicle_id, person, user_id, datetime);
            }
            for (const fleet of body.fleetNew) {
                let fleetResult = yield operation.createFleetNew(transaction, fleet, user_id, datetime);
                let fleet_id = fleetResult.recordset[0].fleet_id;
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
            }
            for (const fleet of body.fleetExist) {
                yield operation.linkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, null, null, vehicle_id, user_id, datetime);
            }
            for (const device of body.deviceNew) {
                let deviceResult = yield operation.createDeviceNew(transaction, device.device, user_id, datetime);
                let device_id = yield deviceResult.recordset[0].device_id;
                yield operation.createDeviceConfigNew(transaction, device_id, device.deviceConfig, user_id, datetime);
                yield operation.linkPackageHistory(transaction, vehicle_id, device_id, null, user_id, datetime);
            }
            for (const device of body.deviceExist) {
                yield operation.linkPackageHistory(transaction, vehicle_id, device, null, user_id, datetime);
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
function updateVehicleData(vehicle_id, body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateVehicle(transaction, vehicle_id, body.vehicle, user_id, datetime);
            yield operation.updateVehiclePermit(transaction, vehicle_id, body.vehiclePermit, user_id, datetime);
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerDelete) {
                yield operation.unlinkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime);
            }
            for (const customer of body.customerExist) {
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime);
            }
            for (const customerRent of body.customerRentNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime);
                let rent_customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkVehicleRent(transaction, vehicle_id, rent_customer_id, user_id, datetime);
                for (const contact of customerRent.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerRentDelete) {
                yield operation.unlinkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
            }
            for (const customer of body.customerRentExist) {
                yield operation.linkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
            }
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 19, user_id, datetime);
                yield operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime);
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personDelete) {
                yield operation.unlinkVehiclePerson(transaction, vehicle_id, person, user_id, datetime);
            }
            for (const person of body.personExist) {
                yield operation.linkVehiclePerson(transaction, vehicle_id, person, user_id, datetime);
            }
            for (const fleet of body.fleetNew) {
                let fleetResult = yield operation.createFleetNew(transaction, fleet, user_id, datetime);
                let fleet_id = fleetResult.recordset[0].fleet_id;
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
            }
            for (const fleet of body.fleetDelete) {
                yield operation.unlinkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime);
            }
            for (const fleet of body.fleetExist) {
                yield operation.linkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, null, null, vehicle_id, user_id, datetime);
            }
            for (const document of body.documentDelete) {
                yield operation.deleteDocument(transaction, document, user_id, datetime);
            }
            for (const device of body.deviceNew) {
                let deviceResult = yield operation.createDeviceNew(transaction, device.device, user_id, datetime);
                let device_id = yield deviceResult.recordset[0].device_id;
                yield operation.createDeviceConfigNew(transaction, device_id, device.deviceConfig, user_id, datetime);
                yield operation.linkPackageHistory(transaction, vehicle_id, device_id, null, user_id, datetime);
            }
            for (const device of body.deviceDelete) {
                yield operation.unlinkPackageHistory(transaction, vehicle_id, device, user_id, datetime);
            }
            for (const device of body.deviceExist) {
                yield operation.linkPackageHistory(transaction, vehicle_id, device, null, user_id, datetime);
            }
            for (const device of body.deviceSwap) {
                yield operation.unlinkPackageHistory(transaction, vehicle_id, device.old_device_id, user_id, datetime);
                yield operation.linkPackageHistory(transaction, vehicle_id, device.new_device_id, device.old_device_id, user_id, datetime);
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
function updateVehicleDriver(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            if (body.person_id) {
                yield operation.linkVehiclePerson(transaction, body.vehicle_id, body.person_id, user_id, datetime);
            }
            else {
                yield operation.unlinkVehiclePerson(transaction, body.vehicle_id, null, user_id, datetime);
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
exports.default = { getVehicleTable, getVehicleLicensePlate, getVehicleData, deleteVehicle, createVehicleData, updateVehicleData, updateVehicleDriver };
