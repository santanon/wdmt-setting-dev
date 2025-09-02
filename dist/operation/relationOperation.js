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
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlinkVehicleRent = exports.linkVehicleRent = exports.unlinkCustomerRent = exports.linkCustomerRent = exports.unlinkVehiclePersonByPersonId = exports.unlinkProfileFleet = exports.linkProfileFleet = exports.unlinkVehiclePerson = exports.linkVehiclePerson = exports.unlinkVehicleCustomer = exports.linkVehicleCustomer = exports.unlinkAddressMasterCode = exports.linkAddressMasterCode = exports.unlinkAddressPerson = exports.linkAddressPerson = exports.unlinkAddressCustomer = exports.linkAddressCustomer = exports.unlinkCustomerPerson = exports.linkCustomerPerson = exports.unlinkPersonRole = exports.linkPersonRole = exports.unlinkFleetVehicle = exports.linkFleetVehicle = exports.unlinkFleetPerson = exports.linkFleetPerson = exports.unlinkFleetCustomer = exports.linkFleetCustomer = void 0;
const sql = require('mssql');
function linkFleetCustomer(transaction, fleet_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
        EXEC sp_insert_fleet_customer @fleet_id = @fleet_id, @customer_id = @customer_id,
            @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.linkFleetCustomer = linkFleetCustomer;
function unlinkFleetCustomer(transaction, fleet_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('fleet_id', sql.INT, fleet_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_fleet_customer @fleet_id = @fleet_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.unlinkFleetCustomer = unlinkFleetCustomer;
function linkFleetPerson(transaction, fleet_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_fleet_person @fleet_id = @fleet_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.linkFleetPerson = linkFleetPerson;
function unlinkFleetPerson(transaction, fleet_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_fleet_person @fleet_id = @fleet_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.unlinkFleetPerson = unlinkFleetPerson;
function linkFleetVehicle(transaction, fleet_id, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_fleet_vehicle @fleet_id = @fleet_id, @vehicle_id = @vehicle_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkFleetVehicle = linkFleetVehicle;
function unlinkFleetVehicle(transaction, fleet_id, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_fleet_vehicle @fleet_id = @fleet_id, @vehicle_id = @vehicle_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkFleetVehicle = unlinkFleetVehicle;
function linkPersonRole(transaction, person_id, role_code_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('role_code_id', sql.INT, role_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_person_role @person_id = @person_id, @role_code_id = @role_code_id,
                @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.linkPersonRole = linkPersonRole;
function unlinkPersonRole(transaction, person_id, role_code_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('role_code_id', sql.INT, role_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_person_role @person_id = @person_id, @role_code_id = @role_code_id,    
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkPersonRole = unlinkPersonRole;
function linkCustomerPerson(transaction, customer_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_customer_person @customer_id = @customer_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkCustomerPerson = linkCustomerPerson;
function unlinkCustomerPerson(transaction, customer_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_customer_person @customer_id = @customer_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkCustomerPerson = unlinkCustomerPerson;
function linkAddressCustomer(transaction, address_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('address_id', sql.INT, address_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_address_customer @address_id = @address_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkAddressCustomer = linkAddressCustomer;
function unlinkAddressCustomer(transaction, address_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('address_id', sql.INT, address_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_address_customer @address_id = @address_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkAddressCustomer = unlinkAddressCustomer;
function linkAddressPerson(transaction, address_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('address_id', sql.INT, address_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
        EXEC sp_insert_address_person @address_id = @address_id, @person_id = @person_id,
            @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.linkAddressPerson = linkAddressPerson;
function unlinkAddressPerson(transaction, address_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('address_id', sql.INT, address_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_address_person @address_id = @address_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkAddressPerson = unlinkAddressPerson;
function linkAddressMasterCode(transaction, address_id, address_type_code_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('address_id', sql.INT, address_id)
            .input('address_type_code_id', sql.INT, address_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
    EXEC sp_insert_address_mastercode @address_id = @address_id, @address_type_code_id = @address_type_code_id, 
        @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.linkAddressMasterCode = linkAddressMasterCode;
function unlinkAddressMasterCode(transaction, address_id, address_type_code_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('address_id', sql.INT, address_id)
            .input('address_type_code_id', sql.INT, address_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_address_mastercode @address_id = @address_id, @address_type_code_id = @address_type_code_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkAddressMasterCode = unlinkAddressMasterCode;
function linkVehicleCustomer(transaction, vehicle_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_vehicle_customer @vehicle_id = @vehicle_id, @customer_id = @customer_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkVehicleCustomer = linkVehicleCustomer;
function unlinkVehicleCustomer(transaction, vehicle_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_vehicle_customer @vehicle_id = @vehicle_id, @customer_id = @customer_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkVehicleCustomer = unlinkVehicleCustomer;
function linkVehiclePerson(transaction, vehicle_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_vehicle_person @vehicle_id = @vehicle_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkVehiclePerson = linkVehiclePerson;
function unlinkVehiclePerson(transaction, vehicle_id, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_vehicle_person @vehicle_id = @vehicle_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkVehiclePerson = unlinkVehiclePerson;
function linkProfileFleet(transaction, profile_id, fleet_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .input('fleet_id', sql.INT, fleet_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_profile_fleet @profile_id = @profile_id, @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkProfileFleet = linkProfileFleet;
function unlinkProfileFleet(transaction, profile_id, fleet_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .input('fleet_id', sql.INT, fleet_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_profile_fleet @profile_id = @profile_id, @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkProfileFleet = unlinkProfileFleet;
function unlinkVehiclePersonByPersonId(transaction, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            DECLARE @driver_role_code_id INT = 19

            INSERT INTO Log_Vehicle_Person (vehicle_id, person_id, action, action_by, action_date)
            SELECT vehicle_id, @person_id, 'delete', @action_by, @action_date
            FROM Vehicle_Person VP
            LEFT JOIN Person_Role PR ON PR.person_id = VP.person_id
            WHERE VP.person_id = @person_id AND PR.role_code_id = @driver_role_code_id
            
            DELETE VP
            FROM Vehicle_Person VP
            JOIN Person_Role PR ON PR.person_id = VP.person_id
            WHERE VP.person_id = @person_id AND PR.role_code_id = @driver_role_code_id
        `);
    });
}
exports.unlinkVehiclePersonByPersonId = unlinkVehiclePersonByPersonId;
function linkCustomerRent(transaction, customer_lessor, customer_lessee, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_lessor', sql.INT, customer_lessor)
            .input('customer_lessee', sql.INT, customer_lessee)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_customerRent @customer_lessor = @customer_lessor, @customer_lessee = @customer_lessee, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkCustomerRent = linkCustomerRent;
function unlinkCustomerRent(transaction, customer_lessor, customer_lessee, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_lessor', sql.INT, customer_lessor)
            .input('customer_lessee', sql.INT, customer_lessee)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_customerRent @customer_lessor = @customer_lessor, @customer_lessee = @customer_lessee, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkCustomerRent = unlinkCustomerRent;
function linkVehicleRent(transaction, vehicle_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_vehicleRent @vehicle_id = @vehicle_id, @customer_lessee = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkVehicleRent = linkVehicleRent;
function unlinkVehicleRent(transaction, vehicle_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_vehicleRent @vehicle_id = @vehicle_id, @customer_lessee = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkVehicleRent = unlinkVehicleRent;
