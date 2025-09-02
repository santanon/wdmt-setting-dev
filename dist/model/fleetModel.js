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
function getFleetTable(filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getFleetTable(pool, filter, user_id);
            return result.recordsets;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getFleetTree(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getFleetTree(pool, user_id);
            return result.recordsets;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getFleetName(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getFleetName(pool, user_id);
            return {
                fleets: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getFleetData(fleet_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getFleetData(pool, fleet_id, user_id);
            return {
                fleet: result.recordsets[0][0],
                customer: result.recordsets[1],
                person: result.recordsets[2],
                vehicle: result.recordsets[3],
            };
        }
        catch (err) {
            throw err;
        }
    });
}
function deleteFleet(fleet_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteFleet(transaction, fleet_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            yield transaction.rollback();
            throw err;
        }
    });
}
// async function checkCreateFleetData(body: FleetType) {
//     try {
//         let pool = await sql.connect(devConfig);
//         let result = await operation.checkCreateFleetData(pool, body.fleet.fleet_name);
//         return result.recordsets[0][0];
//     } catch (err) {
//         throw err;
//     }
// }
function createFleetData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetResult = yield operation.createFleetNew(transaction, body.fleet, user_id, datetime);
            let fleet_id = fleetResult.recordset[0].fleet_id;
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerExist) {
                yield operation.linkFleetCustomer(transaction, fleet_id, customer, user_id, datetime);
            }
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 19, user_id, datetime);
                yield operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime);
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personExist) {
                yield operation.linkFleetPerson(transaction, fleet_id, person, user_id, datetime);
            }
            for (const vehicle of body.vehicleNew) {
                let vehicleResult = yield operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime);
                let vehicle_id = vehicleResult.recordset[0].vehicle_id;
                yield operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime);
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
            }
            for (const vehicle of body.vehicleExist) {
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime);
            }
            //add profile_fleet for wmdt staff profile
            let superAdminIdArray = yield operation.getProfileBySuperAdmin(transaction);
            for (let i = 0; i < superAdminIdArray.recordset.length; i++) {
                let profile_id = superAdminIdArray.recordset[i].profile_id;
                yield operation.linkProfileFleet(transaction, profile_id, fleet_id, user_id, datetime);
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
function updateFleetData(fleet_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateFleet(transaction, fleet_id, body.fleet, user_id, datetime);
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerDelete) {
                yield operation.unlinkFleetCustomer(transaction, fleet_id, customer, user_id, datetime);
            }
            for (const customer of body.customerExist) {
                yield operation.linkFleetCustomer(transaction, fleet_id, customer, user_id, datetime);
            }
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 19, user_id, datetime);
                yield operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime);
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personDelete) {
                yield operation.unlinkFleetPerson(transaction, fleet_id, person, user_id, datetime);
            }
            for (const person of body.personExist) {
                yield operation.linkFleetPerson(transaction, fleet_id, person, user_id, datetime);
            }
            for (const vehicle of body.vehicleNew) {
                let vehicleResult = yield operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime);
                let vehicle_id = vehicleResult.recordset[0].vehicle_id;
                yield operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime);
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
            }
            for (const vehicle of body.vehicleDelete) {
                yield operation.unlinkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime);
            }
            for (const vehicle of body.vehicleExist) {
                yield operation.linkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function fleetManageSearch(search, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.fleetManageSearch(pool, search, user_id);
            return result.recordset;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function fleetManageMove(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetDeleteId = body.fleetSrc;
            let fleetExistId = body.fleetDest;
            let withDriver = body.withDriver;
            for (let i = 0; i < body.vehicleExist.length; i++) {
                yield operation.unlinkFleetVehicle(transaction, fleetDeleteId, body.vehicleExist[i], user_id, datetime);
                yield operation.linkFleetVehicle(transaction, fleetExistId, body.vehicleExist[i], user_id, datetime);
                let driverResult = yield operation.getDriverByVehicleId(transaction, body.vehicleExist[i]);
                let driverIdArray = driverResult.recordsets[0];
                for (let j = 0; j < driverIdArray.length; j++) {
                    yield operation.unlinkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime);
                    if (withDriver) {
                        yield operation.unlinkFleetPerson(transaction, fleetDeleteId, driverIdArray[j].person_id, user_id, datetime);
                        yield operation.linkFleetPerson(transaction, fleetExistId, driverIdArray[j].person_id, user_id, datetime);
                        yield operation.linkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime);
                    }
                }
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function fleetManageCopy(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetExistId = body.fleetDest;
            for (let i = 0; i < body.vehicleExist.length; i++) {
                yield operation.linkFleetVehicle(transaction, fleetExistId, body.vehicleExist[i], user_id, datetime);
                let driverResult = yield operation.getDriverByVehicleId(transaction, body.vehicleExist[i]);
                let driverIdArray = driverResult.recordsets[0];
                for (let j = 0; j < driverIdArray.length; j++) {
                    yield operation.linkFleetPerson(transaction, fleetExistId, driverIdArray[j].person_id, user_id, datetime);
                    yield operation.linkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime);
                }
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function fleetManageRemove(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetDeleteId = body.fleetSrc;
            for (let i = 0; i < body.vehicleExist.length; i++) {
                yield operation.unlinkFleetVehicle(transaction, fleetDeleteId, body.vehicleExist[i], user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
exports.default = { getFleetTable, getFleetTree, getFleetName, getFleetData, deleteFleet, createFleetData, updateFleetData, fleetManageSearch, fleetManageMove, fleetManageCopy, fleetManageRemove };
