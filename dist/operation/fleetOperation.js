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
exports.fleetManageSearch = exports.updateFleetName = exports.updateFleet = exports.createFleetNew = exports.deleteFleet = exports.getFleetData = exports.getFleetName = exports.getFleetTree = exports.getFleetTable = void 0;
const sql = require("mssql");
function getFleetTable(transaction, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("fleet_name", sql.NVARCHAR, "%" + filter + "%")
            .input("user_id", sql.INT, user_id)
            .query(`
            DECLARE @profile_id INT
            DECLARE @customer_user_id INT
            DECLARE @create_by INT
            SELECT @profile_id = profile_id, @customer_user_id = customer_id, @create_by = create_by FROM UserAccount WHERE user_id = @user_id
            
            SELECT 
                F.fleet_id, 
                F.fleet_name, 
                F.parent_fleet_id,
                COALESCE(V_count.vehicle_count, 0) AS vehicle_count
            FROM Fleet F
            LEFT JOIN (
                SELECT FV.fleet_id, COUNT(*) AS vehicle_count
                FROM Fleet_Vehicle FV
                LEFT JOIN Vehicle V ON FV.vehicle_id = V.vehicle_id
                LEFT JOIN Vehicle_Customer VC ON VC.vehicle_id = V.vehicle_id
                LEFT JOIN VehicleRent VR ON VR.vehicle_id = V.vehicle_id
                WHERE V.active = 1 AND (@create_by IS NULL OR VC.customer_id = @customer_user_id OR VR.customer_lessee = @customer_user_id)
                GROUP BY FV.fleet_id
            ) V_count
            ON F.fleet_id = V_count.fleet_id
            WHERE F.active = 1
            ORDER BY F.fleet_id
                        
            SELECT PF.fleet_id
            FROM Profile_Fleet PF
            LEFT JOIN Fleet F
            ON F.fleet_id = PF.fleet_id
            WHERE profile_id = @profile_id AND F.fleet_name LIKE @fleet_name AND F.active = 1
        `);
    });
}
exports.getFleetTable = getFleetTable;
function getFleetTree(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("user_id", sql.INT, user_id)
            .query(`
            DECLARE @profile_id INT
            DECLARE @customer_user_id INT
            DECLARE @create_by INT
            SELECT @profile_id = profile_id, @customer_user_id = customer_id, @create_by = create_by FROM UserAccount WHERE user_id = @user_id

            SELECT 
                F.fleet_id, 
                F.fleet_name, 
                F.parent_fleet_id,
                COALESCE(V_count.vehicle_count, 0) AS vehicle_count
            FROM Fleet F
            LEFT JOIN (
                SELECT FV.fleet_id, COUNT(*) AS vehicle_count
                FROM Fleet_Vehicle FV
                LEFT JOIN Vehicle V ON FV.vehicle_id = V.vehicle_id
                LEFT JOIN Vehicle_Customer VC ON VC.vehicle_id = V.vehicle_id
                LEFT JOIN VehicleRent VR ON VR.vehicle_id = V.vehicle_id
                WHERE V.active = 1 AND (@create_by IS NULL OR VC.customer_id = @customer_user_id OR VR.customer_lessee = @customer_user_id)
                GROUP BY FV.fleet_id
            ) V_count
            ON F.fleet_id = V_count.fleet_id
            WHERE F.active = 1
            ORDER BY F.fleet_id

            SELECT PF.fleet_id
            FROM Profile_Fleet PF
            LEFT JOIN Fleet F
            ON F.fleet_id = PF.fleet_id
            WHERE profile_id = @profile_id AND F.active = 1
        `);
    });
}
exports.getFleetTree = getFleetTree;
function getFleetName(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            exec sp_fleetAccessible @user_id
        `);
    });
}
exports.getFleetName = getFleetName;
function getFleetData(transaction, fleet_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT F.fleet_id, COALESCE(F.fleet_name, '') as fleet_name, 
                PF.fleet_id AS parent_fleet_id, COALESCE(PF.fleet_name, '') AS parent_fleet_name
            FROM Fleet F
            LEFT JOIN Fleet PF
            ON F.parent_fleet_id = PF.fleet_id
            WHERE F.fleet_id = @fleet_id AND F.active = 1

            DECLARE @customerTable IdType
            INSERT INTO @customerTable
            EXEC sp_filterCustomer @customer_name = '%',@fleet_id = @fleet_id, @person_id = NULL, @vehicle_id = NULL, @user_id = @user_id, @rental = 0
            EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @personTable IdType
            INSERT INTO @personTable
            EXEC sp_filterPerson @fullname = '%', @customer_id = NULL, @fleet_id = @fleet_id, @vehicle_id = NULL, @user_id = @user_id, @checkRole = ''
            EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @vehicleTable IdType
            INSERT INTO @vehicleTable 
            EXEC sp_filterVehicle @license_plate = '%', @customer_id = NULL, @fleet_id = @fleet_id, @package_id = NULL, @user_id = @user_id
            EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = @user_id
        `);
    });
}
exports.getFleetData = getFleetData;
function deleteFleet(transaction, fleet_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("fleet_id", sql.INT, fleet_id)
            .input("action_by", sql.INT, action_by)
            .input("action_date", sql.DATETIME, datetime).query(`
            EXEC sp_delete_fleet @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteFleet = deleteFleet;
// export async function checkCreateFleetData(transaction: any, fleet_name: string) {
//     return await transaction.request()
//         .input('fleet_name', sql.NVARCHAR, fleet_name.trim())
//         .query(`
//             SELECT *
//             FROM Fleet
//             WHERE fleet_name = @fleet_name AND active = 1
//         `)
// }
function createFleetNew(transaction, fleet, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("fleet_name", sql.NVARCHAR, fleet.fleet_name !== "" ? fleet.fleet_name : null)
            .input("parent_fleet_id", sql.INT, fleet.parent_fleet_id ? fleet.parent_fleet_id : null)
            .input("action_by", sql.INT, action_by)
            .input("action_date", sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_fleet @fleet_name = @fleet_name, @parent_fleet_id = @parent_fleet_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createFleetNew = createFleetNew;
function updateFleet(transaction, fleet_id, fleet, action, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction
            .request()
            .input("fleet_id", sql.INT, fleet_id)
            .input("fleet_name", sql.NVARCHAR, fleet.fleet_name !== "" ? fleet.fleet_name : null)
            .input("parent_fleet_id", sql.INT, fleet.parent_fleet_id ? fleet.parent_fleet_id : null)
            .input("action_by", sql.INT, action)
            .input("action_date", sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_fleet @fleet_id = @fleet_id, @fleet_name = @fleet_name,
                @parent_fleet_id = @parent_fleet_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateFleet = updateFleet;
function updateFleetName(transaction, fleet_id, fleet_name, action, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("fleet_id", sql.INT, fleet_id)
            .input("fleet_name", sql.NVARCHAR, fleet_name)
            .input("action_by", sql.INT, action)
            .input("action_date", sql.DATETIME, datetime).query(`
            EXEC sp_update_fleet_name @fleet_id = @fleet_id, @fleet_name = @fleet_name, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateFleetName = updateFleetName;
function fleetManageSearch(transaction, search, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('search', sql.NVARCHAR, "%" + search + "%")
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @profile_id INT = (SELECT profile_id FROM UserAccount WHERE user_id = @user_id)

            SELECT 
                COALESCE(F.fleet_id, 0) AS fleet_id, 
                COALESCE(F.fleet_name, '-') AS fleet_name, 
                COALESCE(D.veh_id, 0) AS veh_id, 
                COALESCE(V.license_plate, '-') AS license_plate, 
                COALESCE(V.frame_no, '-') AS frame_no
            FROM (
                SELECT 
                    COALESCE(V1.vehicle_id, 0) AS vehicle_id, 
                    COALESCE(V1.license_plate + ' (' + M.value + ')', '-') AS license_plate, 
                    V1.frame_no,
                    V1.active
                FROM Vehicle V1
                LEFT JOIN MasterCode M ON M.code_id = V1.registration_province_code_id
            ) V
            LEFT JOIN PackageHistory PH ON PH.vehicle_id = V.vehicle_id
            LEFT JOIN Device D ON D.device_id = PH.device_id
            LEFT JOIN Fleet_Vehicle FV ON FV.vehicle_id = V.vehicle_id
            LEFT JOIN Fleet F ON F.fleet_id = FV.fleet_id
            LEFT JOIN Profile_Fleet PF ON PF.fleet_id = F.fleet_id
            WHERE PH.uninstall_date IS NULL AND PF.profile_id = @profile_id
                AND (V.license_plate LIKE @search OR V.frame_no LIKE @search OR D.veh_id LIKE @search)
                AND V.active = 1 AND F.active = 1 AND D.active = 1
            ORDER BY D.veh_id, V.license_plate, F.fleet_name 
        `);
    });
}
exports.fleetManageSearch = fleetManageSearch;
