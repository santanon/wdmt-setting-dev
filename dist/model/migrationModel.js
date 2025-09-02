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
const restructMigrationFleet_1 = require("../ultis/restructMigrationFleet");
const consolidate_1 = require("../ultis/consolidate");
function migrationFleet(fleet_id, customer_id, user_id) {
    var _a, _b, _c;
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let data = yield operation.migrationGetData(transaction, fleet_id);
            let latest_fleet_id = parseInt(data.recordsets[8][0].latest_fleet_id);
            let fleetData = data.recordsets[9];
            let restructFleetBody = (0, restructMigrationFleet_1.restructMigrationFleet)(data.recordsets[0], latest_fleet_id, fleetData);
            yield operation.resetIdentityFleet(transaction, latest_fleet_id);
            // create fleet and relation Fleet_Customer
            for (const fleetBody of restructFleetBody) {
                let fleetResult = yield operation.migrationCreateFleet(transaction, fleetBody, user_id, datetime);
                let fleet_id = (_a = fleetResult.recordset[0]) === null || _a === void 0 ? void 0 : _a.fleet_id;
                if (fleet_id && customer_id) {
                    yield operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
                }
            }
            // create device, deviceSerial, vehicle, packageHistory
            for (let i = 0; i < data.recordsets[2].length; i++) {
                yield operation.migrationCreateDevice(transaction, data.recordsets[2][i].veh_id, user_id, datetime);
            }
            let personIdArray = [];
            // create person
            for (let i = 0; i < data.recordsets[3].length; i++) {
                let personFound = yield operation.findPersonByFullname(transaction, data.recordsets[3][i].name);
                let person_id = (_c = (_b = personFound.recordset[0]) === null || _b === void 0 ? void 0 : _b.person_id) !== null && _c !== void 0 ? _c : null;
                if (!person_id) {
                    let personBody = (0, consolidate_1.personConsolidate)(data.recordsets[3][i].name);
                    let personResult = yield operation.migrationCreatePerson(transaction, personBody, data.recordsets[3][i].user_id, user_id, datetime);
                    person_id = personResult.recordset[0].person_id;
                }
                //push person_id
                let checkPersonDup = personIdArray.find((e) => e.person_id === person_id);
                if (!checkPersonDup) {
                    personIdArray.push({ person_id: person_id, name: data.recordsets[3][i].name });
                }
                yield operation.linkPersonRole(transaction, person_id, 19, user_id, datetime);
                if (data.recordsets[3][i].tel_no) {
                    let telContactBody = (0, consolidate_1.contactDefault)(data.recordsets[3][i].tel_no, 2, person_id, null);
                    yield operation.createContactNew(transaction, telContactBody, person_id, null, user_id, datetime);
                }
                if (data.recordsets[3][i].email) {
                    let emailContactBody = (0, consolidate_1.contactDefault)(data.recordsets[3][i].email, 3, person_id, null);
                    yield operation.createContactNew(transaction, emailContactBody, person_id, null, user_id, datetime);
                }
                // relation customer_person
                if (person_id && customer_id) {
                    yield operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
                }
            }
            let fleetIdString = getArrayOfString(restructFleetBody, "old_fleet_id", "");
            let fleetResult = yield operation.getMigrationFleet(transaction, fleetIdString);
            let frameNoString = getArrayOfString(data.recordsets[1], "frame_NO", "'");
            let vehicleResult = yield operation.getMigrationVehicle(transaction, frameNoString);
            // relation with profile (superadmin)
            let superAdminIdArray = yield operation.getProfileBySuperAdmin(transaction);
            for (let i = 0; i < superAdminIdArray.recordset.length; i++) {
                for (let j = 0; j < fleetResult.recordsets[0].length; j++) {
                    let profile_id = superAdminIdArray.recordset[i].profile_id;
                    let fleet_id = fleetResult.recordsets[0][j].fleet_id;
                    yield operation.linkProfileFleet(transaction, profile_id, fleet_id, user_id, datetime);
                }
            }
            // relation vehicle_customer
            for (let i = 0; i < vehicleResult.recordsets[0].length; i++) {
                let vehicle_id = vehicleResult.recordsets[0][i].vehicle_id;
                if (vehicle_id && customer_id) {
                    yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
                }
            }
            // relation fleet_vehicle
            for (let i = 0; i < data.recordsets[4].length; i++) {
                let old_fleet_id = data.recordsets[4][i].old_fleet_id;
                let fleetNode = fleetResult.recordsets[0].find((e) => e.ref_fleet_id === old_fleet_id) || null;
                let fleet_id = fleetNode ? fleetNode.fleet_id : null;
                let frame_no = data.recordsets[4][i].frame_no;
                let vehicleNode = vehicleResult.recordsets[0].find((e) => e.frame_no === frame_no) || null;
                let vehicle_id = vehicleNode ? vehicleNode.vehicle_id : null;
                if (fleet_id && vehicle_id) {
                    yield operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
                }
            }
            // relation fleet_person
            for (let i = 0; i < data.recordsets[5].length; i++) {
                let fleetNode = fleetResult.recordsets[0].find((e) => e.ref_fleet_id === data.recordsets[5][i].old_fleet_id) || null;
                let fleet_id = fleetNode ? fleetNode.fleet_id : null;
                let personNode = personIdArray.find((e) => e.name === data.recordsets[5][i].name) || null;
                let person_id = personNode ? personNode.person_id : null;
                if (fleet_id && person_id) {
                    yield operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime);
                }
            }
            // relation vehicle_person
            for (let i = 0; i < data.recordsets[7].length; i++) {
                let vehicleNode = vehicleResult.recordsets[0].find((e) => e.veh_id === data.recordsets[7][i].veh_id) || null;
                let vehicle_id = vehicleNode ? vehicleNode.vehicle_id : null;
                let personNode = personIdArray.find((e) => e.name === data.recordsets[7][i].name) || null;
                let person_id = personNode ? personNode.person_id : null;
                if (vehicle_id && person_id) {
                    yield operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime);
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
function getArrayOfString(data, propertyName, addition) {
    let string = "";
    for (let i = 0; i < data.length; i++) {
        if (i === 0) {
            string += addition + data[i][propertyName] + addition;
        }
        else {
            string += ", " + addition + data[i][propertyName] + addition;
        }
    }
    return string;
}
exports.default = { migrationFleet };
