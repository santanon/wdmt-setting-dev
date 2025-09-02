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
exports.resetIdentityFleet = exports.getMigrationVehicle = exports.getMigrationFleet = exports.migrationCreatePerson = exports.migrationCreateDevice = exports.migrationCreateFleet = exports.migrationGetData = void 0;
const sql = require('mssql');
function migrationGetData(transaction, fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .query(`
            EXEC sp_migration_fleet @fleet_id

            SELECT MAX(fleet_id) AS latest_fleet_id FROM Fleet

            SELECT * FROM Fleet
        `);
    });
}
exports.migrationGetData = migrationGetData;
function migrationCreateFleet(transaction, body, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_name', sql.NVARCHAR, body.fleet_name ? body.fleet_name.trim() : null)
            .input('parent_fleet_id', sql.INT, body.parent_fleet_id ? body.parent_fleet_id : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .input('ref_fleet_id', sql.INT, body.old_fleet_id ? body.old_fleet_id : null)
            .query(`
            IF NOT EXISTS (
                SELECT 1
                FROM Fleet
                WHERE ref_fleet_id = @ref_fleet_id
            )
            BEGIN
                INSERT INTO Fleet (fleet_name, parent_fleet_id, create_by, active, ref_fleet_id)
                VALUES (@fleet_name, @parent_fleet_id, @action_by, 1, @ref_fleet_id)

                DECLARE @fleet_id INT
                SET @fleet_id = SCOPE_IDENTITY()

                SELECT @fleet_id AS fleet_id

                INSERT INTO Log_Fleet (fleet_id, fleet_name, parent_fleet_id, create_by, active, action, action_by, action_date)
                VALUES (@fleet_id, @fleet_name, @parent_fleet_id, @action_by, 1, 'create', @action_by, @action_date)
            END
            ELSE BEGIN
                UPDATE Fleet
                SET parent_fleet_id = @parent_fleet_id
                WHERE ref_fleet_id = @ref_fleet_id

                SELECT fleet_id FROM Fleet WHERE ref_fleet_id = @ref_fleet_id
            END
        `);
    });
}
exports.migrationCreateFleet = migrationCreateFleet;
function migrationCreateDevice(transaction, veh_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('veh_id', sql.INT, veh_id)
            .input('action_by', sql.INT, action_by)
            .input('create_date', sql.DATETIME, datetime)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            IF NOT EXISTS (
                SELECT 1
                FROM Device
                WHERE veh_id = @veh_id AND active = 1
            )
            BEGIN
                INSERT INTO Device (veh_id, create_date, create_by, active)
                VALUES (@veh_id, @create_date, @action_by, 1)
        
                DECLARE @device_id iNT
                SET @device_id = SCOPE_IDENTITY()
        
                SELECT @device_id AS device_id
        
                INSERT INTO Log_Device (device_id, veh_id, create_date, create_by, active, action, action_by, action_date)
                VALUES (@device_id, @veh_id, @create_date, @action_by, 1, 'create', @action_by, @action_date)
            END
        `);
    });
}
exports.migrationCreateDevice = migrationCreateDevice;
function migrationCreatePerson(transaction, person, ref_person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstname', sql.NVARCHAR, person.firstname ? person.firstname.trim() : null)
            .input('lastname', sql.NVARCHAR, person.lastname ? person.lastname.trim() : null)
            .input('nickname', sql.NVARCHAR, person.nickname ? person.nickname.trim() : null)
            .input('title_code_id', sql.INT, person.title_code_id)
            .input('description', sql.NVARCHAR, person.description ? person.description.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .input('ref_person_id', sql.INT, ref_person_id)
            .query(`
            IF NOT EXISTS (
                SELECT 1
                FROM Person
                WHERE firstname = @firstname AND lastname = @lastname AND active = 1
            )
            BEGIN
                INSERT INTO Person (firstname, lastname, nickname, title_code_id, description, create_by, active, ref_person_id)
                VALUES (@firstname, @lastname, @nickname, @title_code_id, @description, @action_by, 1, @ref_person_id)
        
                DECLARE @person_id INT
                SET @person_id = SCOPE_IDENTITY()
        
                SELECT @person_id AS person_id
        
                INSERT INTO Log_Person (person_id, firstname, lastname, nickname, title_code_id, description, create_by, active, action, action_by, action_date)
                VALUES (@person_id, @firstname, @lastname, @nickname, @title_code_id, @description, @action_by, 1, 'create', @action_by, @action_date)
            END
        `);
    });
}
exports.migrationCreatePerson = migrationCreatePerson;
function getMigrationFleet(transaction, fleetIdString) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            SELECT fleet_id, ref_fleet_id FROM Fleet WHERE ref_fleet_id IN (${fleetIdString})
        `);
    });
}
exports.getMigrationFleet = getMigrationFleet;
function getMigrationVehicle(transaction, frameNoString) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            --SELECT vehicle_id, frame_no FROM Vehicle WHERE frame_no IN (${frameNoString})
            
            SELECT V.vehicle_id, V.frame_no, D.veh_id
            FROM Vehicle V
            LEFT JOIN PackageHistory PH ON PH.vehicle_id = V.vehicle_id
            LEFT JOIN Device D ON D.device_id = PH.device_id
            WHERE PH.uninstall_date IS NULL AND frame_no IN (${frameNoString})
            GROUP BY V.vehicle_id, V.frame_no, D.veh_id
        `);
    });
}
exports.getMigrationVehicle = getMigrationVehicle;
// export async function getMigrationPerson(transaction: any, fullnameString: string) {
//     return await transaction.request()
//         .query(`
//             SELECT person_id FROM Person WHERE 
//         `)
// }
function resetIdentityFleet(transaction, latest_fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('latest_fleet_id', sql.INT, latest_fleet_id)
            .query(`
            DBCC CHECKIDENT ('Fleet', RESEED, @latest_fleet_id)
        `);
    });
}
exports.resetIdentityFleet = resetIdentityFleet;
