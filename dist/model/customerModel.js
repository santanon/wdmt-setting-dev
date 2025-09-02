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
const operation = __importStar(require("../operation/index"));
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
function getCustomerTable(index, filter, user_id, rental) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getCustomerTable(pool, index, filter, user_id, rental);
            return {
                count_data: result.recordsets[0][0].count_data,
                customer: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getCustomerName(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getCustomerName(pool, user_id);
            return {
                customers: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getCustomerCheck(customer_name) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            yield operation.getCustomerCheck(pool, customer_name);
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getCustomerOwnerFleet(fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getCustomerOwnerFleet(pool, fleet_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                customer: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getCustomerOwnerUser(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getCustomerOwnerUser(pool, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                customer: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getCustomerData(customer_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getCustomerData(pool, customer_id, user_id);
            return {
                customer: result.recordsets[0][0],
                customer_lessee: result.recordsets[1],
                fleet: result.recordsets[2],
                contact: result.recordsets[3],
                address: result.recordsets[4],
                person: result.recordsets[5],
                vehicle: result.recordsets[6],
                document: result.recordsets[7],
            };
        }
        catch (err) {
            throw err;
        }
    });
}
function deleteCustomer(customer_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteCustomer(transaction, customer_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            transaction.rollback();
            throw err;
        }
    });
}
function createCustomerData(body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let customerResult = yield operation.createCustomerNew(transaction, body.customer, user_id, datetime);
            let customer_id = customerResult.recordset[0].customer_id;
            for (const address of body.addressNew) {
                let addressResult = yield operation.createAddressNew(transaction, address, user_id, datetime);
                const address_id = addressResult.recordset[0].address_id;
                yield operation.linkAddressCustomer(transaction, address_id, customer_id, user_id, datetime);
                for (const addressMasterCode of address.address_type_code_id) {
                    yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
                }
            }
            for (const address of body.addressExist) {
                yield operation.linkAddressCustomer(transaction, address, customer_id, user_id, datetime);
            }
            for (const contact of body.contactNew) {
                yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
            }
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
                for (const role of person.person.role) {
                    yield operation.linkPersonRole(transaction, person_id, role, user_id, datetime);
                }
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personExist) {
                yield operation.linkCustomerPerson(transaction, customer_id, person, user_id, datetime);
            }
            for (const vehicle of body.vehicleNew) {
                let vehicleResult = yield operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime);
                let vehicle_id = yield vehicleResult.recordset[0].vehicle_id;
                yield operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime);
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
            }
            for (const vehicle of body.vehicleExist) {
                yield operation.linkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime);
            }
            for (const fleet of body.fleetNew) {
                let fleetResult = yield operation.createFleetNew(transaction, fleet, user_id, datetime);
                let fleet_id = fleetResult.recordset[0].fleet_id;
                yield operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
            }
            for (const fleet of body.fleetExist) {
                yield operation.linkFleetCustomer(transaction, fleet, customer_id, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, customer_id, null, null, null, user_id, datetime);
            }
            for (const customerRent of body.customerRentNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime);
                let rent_customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkCustomerRent(transaction, customer_id, rent_customer_id, user_id, datetime);
                for (const contact of customerRent.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerRentExist) {
                yield operation.linkCustomerRent(transaction, customer_id, customer, user_id, datetime);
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
function updateCustomerData(customer_id, body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateCustomer(transaction, customer_id, body.customer, user_id, datetime);
            for (const address of body.addressNew) {
                let addressResult = yield operation.createAddressNew(transaction, address, user_id, datetime);
                const address_id = addressResult.recordset[0].address_id;
                yield operation.linkAddressCustomer(transaction, address_id, customer_id, user_id, datetime);
                for (const addressMasterCode of address.address_type_code_id) {
                    yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
                }
            }
            for (const address of body.addressDelete) {
                yield operation.unlinkAddressCustomer(transaction, address, customer_id, user_id, datetime);
            }
            for (const address of body.addressExist) {
                yield operation.linkAddressCustomer(transaction, address, customer_id, user_id, datetime);
            }
            for (const contact of body.contactDelete) {
                yield operation.deleteContact(transaction, contact, user_id, datetime);
            }
            for (const contact of body.contactNew) {
                yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
            }
            for (const person of body.personNew) {
                let personResult = yield operation.createPersonNew(transaction, person.person, user_id, datetime);
                let person_id = personResult.recordset[0].person_id;
                yield operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
                for (const role of person.person.role) {
                    yield operation.linkPersonRole(transaction, person_id, role, user_id, datetime);
                }
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const person of body.personDelete) {
                yield operation.unlinkCustomerPerson(transaction, customer_id, person, user_id, datetime);
            }
            for (const person of body.personExist) {
                yield operation.linkCustomerPerson(transaction, customer_id, person, user_id, datetime);
            }
            for (const vehicle of body.vehicleNew) {
                let vehicleResult = yield operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime);
                let vehicle_id = yield vehicleResult.recordset[0].vehicle_id;
                yield operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime);
                yield operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
            }
            for (const vehicle of body.vehicleDelete) {
                yield operation.unlinkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime);
            }
            for (const vehicle of body.vehicleExist) {
                yield operation.linkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime);
            }
            for (const fleet of body.fleetNew) {
                let fleetResult = yield operation.createFleetNew(transaction, fleet, user_id, datetime);
                let fleet_id = fleetResult.recordset[0].fleet_id;
                yield operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
            }
            for (const fleet of body.fleetDelete) {
                yield operation.unlinkFleetCustomer(transaction, fleet, customer_id, user_id, datetime);
            }
            for (const fleet of body.fleetExist) {
                yield operation.linkFleetCustomer(transaction, fleet, customer_id, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, customer_id, null, null, null, user_id, datetime);
            }
            for (const document of body.documentDelete) {
                yield operation.deleteDocument(transaction, document, user_id, datetime);
            }
            for (const customerRent of body.customerRentNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime);
                let rent_customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkCustomerRent(transaction, customer_id, rent_customer_id, user_id, datetime);
                for (const contact of customerRent.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerRentDelete) {
                yield operation.unlinkCustomerRent(transaction, customer_id, customer, user_id, datetime);
            }
            for (const customer of body.customerRentExist) {
                yield operation.linkCustomerRent(transaction, customer_id, customer, user_id, datetime);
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
exports.default = {
    getCustomerTable,
    getCustomerName,
    getCustomerCheck,
    getCustomerOwnerFleet,
    getCustomerOwnerUser,
    getCustomerData,
    deleteCustomer,
    createCustomerData,
    updateCustomerData
};
