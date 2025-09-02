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
function getPersonTable(index, filter, role, user_id, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getPersonTable(pool, index, filter, role, user_id, profile_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                person: result.recordsets[1]
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDriverFleet(vehicle_id, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDriverFleet(pool, vehicle_id, filter);
            return {
                person: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDriverByFleetId(fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDriverByFleetId(pool, fleet_id);
            return {
                persons: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getPersonName(role, fleet_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getPersonName(pool, role, fleet_id, user_id);
            return {
                persons: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getPersonCheck(firstname, lastname) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            yield operation.getPersonCheck(pool, firstname, lastname);
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getPersonData(person_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getPersonData(pool, person_id, user_id);
            return {
                person: Object.assign(Object.assign({}, result.recordsets[0][0]), { role: result.recordsets[1] }),
                customer: result.recordsets[2],
                contact: result.recordsets[3],
                address: result.recordsets[4],
                document: result.recordsets[5],
                card: result.recordsets[6],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function deletePerson(person_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deletePerson(transaction, person_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            yield transaction.rollback();
            throw err;
        }
    });
}
function createPersonData(body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let personResult = yield operation.createPersonNew(transaction, body.person, user_id, datetime);
            let person_id = personResult.recordset[0].person_id;
            for (const role of body.person.role) {
                yield operation.linkPersonRole(transaction, person_id, role, user_id, datetime);
            }
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
                }
            }
            for (const customer of body.customerExist) {
                yield operation.linkCustomerPerson(transaction, customer, person_id, user_id, datetime);
            }
            for (const contact of body.contactNew) {
                yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
            }
            for (const address of body.addressNew) {
                let addressResult = yield operation.createAddressNew(transaction, address, user_id, datetime);
                const address_id = addressResult.recordset[0].address_id;
                yield operation.linkAddressPerson(transaction, address_id, person_id, user_id, datetime);
                for (const addressMasterCode of address.address_type_code_id) {
                    yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
                }
            }
            for (const address of body.addressExist) {
                yield operation.linkAddressPerson(transaction, address, person_id, user_id, datetime);
            }
            for (const card of body.cardNew) {
                yield operation.createCardNew(transaction, card, person_id, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, person_id, null, null, user_id, datetime);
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
function updatePersonDate(person_id, body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updatePerson(transaction, person_id, body.person, user_id, datetime);
            for (const role of body.person.roleDelete) {
                yield operation.unlinkPersonRole(transaction, person_id, role, user_id, datetime);
            }
            for (const role of body.person.role) {
                yield operation.linkPersonRole(transaction, person_id, role, user_id, datetime);
            }
            for (const customer of body.customerNew) {
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, user_id, datetime);
                let customer_id = customerResult.recordset[0].customer_id;
                yield operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime);
                }
            }
            for (const customer of body.customerDelete) {
                yield operation.unlinkCustomerPerson(transaction, customer, person_id, user_id, datetime);
            }
            for (const customer of body.customerExist) {
                yield operation.linkCustomerPerson(transaction, customer, person_id, user_id, datetime);
            }
            for (const contact of body.contactDelete) {
                yield operation.deleteContact(transaction, contact, user_id, datetime);
            }
            for (const contact of body.contactNew) {
                yield operation.createContactNew(transaction, contact, person_id, null, user_id, datetime);
            }
            for (const address of body.addressNew) {
                let addressResult = yield operation.createAddressNew(transaction, address, user_id, datetime);
                const address_id = addressResult.recordset[0].address_id;
                yield operation.linkAddressPerson(transaction, address_id, person_id, user_id, datetime);
                for (const addressMasterCode of address.address_type_code_id) {
                    yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
                }
            }
            for (const address of body.addressDelete) {
                yield operation.unlinkAddressPerson(transaction, address, person_id, user_id, datetime);
            }
            for (const address of body.addressExist) {
                yield operation.linkAddressPerson(transaction, address, person_id, user_id, datetime);
            }
            for (const card of body.cardNew) {
                yield operation.createCardNew(transaction, card, person_id, user_id, datetime);
            }
            for (const card of body.cardDelete) {
                yield operation.deleteCard(transaction, card, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, person_id, null, null, user_id, datetime);
            }
            for (const document of body.documentDelete) {
                yield operation.deleteDocument(transaction, document, user_id, datetime);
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
function personManageSearch(search, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.personManageSearch(pool, search, user_id);
            return result.recordset;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function personManageMove(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetDeleteId = body.fleetSrc;
            let fleetExistId = body.fleetDest;
            for (let i = 0; i < body.personExist.length; i++) {
                yield operation.unlinkVehiclePersonByPersonId(transaction, body.personExist[i], user_id, datetime);
                yield operation.unlinkFleetPerson(transaction, fleetDeleteId, body.personExist[i], user_id, datetime);
                yield operation.linkFleetPerson(transaction, fleetExistId, body.personExist[i], user_id, datetime);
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
function personManageCopy(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetExistId = body.fleetDest;
            for (let i = 0; i < body.personExist.length; i++) {
                yield operation.linkFleetPerson(transaction, fleetExistId, body.personExist[i], user_id, datetime);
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
function personManageRemove(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let fleetDeleteId = body.fleetSrc;
            for (let i = 0; i < body.personExist.length; i++) {
                yield operation.unlinkFleetPerson(transaction, fleetDeleteId, body.personExist[i], user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            transaction.rollback();
            throw err;
        }
    });
}
exports.default = {
    getPersonTable,
    getDriverFleet,
    getDriverByFleetId,
    getPersonName,
    getPersonCheck,
    getPersonData,
    deletePerson,
    createPersonData,
    updatePersonDate,
    personManageSearch,
    personManageMove,
    personManageCopy,
    personManageRemove
};
