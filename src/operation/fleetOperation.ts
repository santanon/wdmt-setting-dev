const sql = require("mssql");
import { Fleet } from "../interfaces/fleet";

export async function getFleetTable(transaction: any, filter: string, user_id: string | number) {
    return await transaction.request()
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
                SELECT fleet_id, COUNT(*) AS vehicle_count
                FROM Fleet_Vehicle FV
                WHERE vehicle_id IN (
                    SELECT V.vehicle_id
                    FROM Vehicle V
                    JOIN Vehicle_Customer VC ON VC.vehicle_id = V.vehicle_id
                    LEFT JOIN VehicleRent VR ON VR.vehicle_id = V.vehicle_id
                    WHERE V.active = 1 
                        AND (@create_by IS NULL OR VC.customer_id = @customer_user_id OR VR.customer_lessee = @customer_user_id) 
                    GROUP BY V.vehicle_id
                )
                GROUP BY fleet_id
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
}

export async function getFleetTree(transaction: any, user_id: string | number) {
    return await transaction.request()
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
                SELECT fleet_id, COUNT(*) AS vehicle_count
                FROM Fleet_Vehicle FV
                WHERE vehicle_id IN (
                    SELECT V.vehicle_id
                    FROM Vehicle V
                    JOIN Vehicle_Customer VC ON VC.vehicle_id = V.vehicle_id
                    LEFT JOIN VehicleRent VR ON VR.vehicle_id = V.vehicle_id
                    WHERE V.active = 1 
                        AND (@create_by IS NULL OR VC.customer_id = @customer_user_id OR VR.customer_lessee = @customer_user_id) 
                    GROUP BY V.vehicle_id
                )
                GROUP BY fleet_id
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
}

export async function getFleetName(transaction: any, user_id: string | number) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .query(`
            exec sp_fleetAccessible @user_id
        `);
}

export async function getFleetData(transaction: any, fleet_id: string, user_id: string | number) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @accessible INT
            EXEC sp_access_fleet @user_id, @fleet_id, @accessible = @accessible OUTPUT
            
            IF @accessible = 1
            BEGIN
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
                EXEC sp_filterVehicle @license_plate = '%', @customer_id = NULL, @fleet_id = @fleet_id, @package_id = NULL, @user_id = @user_id, @person_id = NULL
                EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = @user_id
            END
        `);
}

export async function deleteFleet(transaction: any, fleet_id: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input("fleet_id", sql.INT, fleet_id)
        .input("action_by", sql.INT, action_by)
        .input("action_date", sql.DATETIME, datetime).query(`
            EXEC sp_delete_fleet @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
}

// export async function checkCreateFleetData(transaction: any, fleet_name: string) {
//     return await transaction.request()
//         .input('fleet_name', sql.NVARCHAR, fleet_name.trim())
//         .query(`
//             SELECT *
//             FROM Fleet
//             WHERE fleet_name = @fleet_name AND active = 1
//         `)
// }

export async function createFleetNew(transaction: any, fleet: Fleet, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input("fleet_name", sql.NVARCHAR, fleet.fleet_name !== "" ? fleet.fleet_name : null)
        .input("parent_fleet_id", sql.INT, fleet.parent_fleet_id ? fleet.parent_fleet_id : null)
        .input("action_by", sql.INT, action_by)
        .input("action_date", sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_fleet @fleet_name = @fleet_name, @parent_fleet_id = @parent_fleet_id,
                @action_by = @action_by, @action_date = @action_date
        `);
}

export async function updateFleet(transaction: any, fleet_id: string | number,fleet: Fleet,action: string | number,datetime: object) {
    return await transaction
        .request()
        .input("fleet_id", sql.INT, fleet_id)
        .input("fleet_name",sql.NVARCHAR,fleet.fleet_name !== "" ? fleet.fleet_name : null)
        .input("parent_fleet_id",sql.INT,fleet.parent_fleet_id ? fleet.parent_fleet_id : null)
        .input("action_by", sql.INT, action)
        .input("action_date", sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_fleet @fleet_id = @fleet_id, @fleet_name = @fleet_name,
                @parent_fleet_id = @parent_fleet_id, @action_by = @action_by, @action_date = @action_date
        `);
}

export async function updateFleetName(transaction: any,fleet_id: string | number,fleet_name: string,action: string | number,datetime: object) {
    return await transaction.request()
        .input("fleet_id", sql.INT, fleet_id)
        .input("fleet_name", sql.NVARCHAR, fleet_name)
        .input("action_by", sql.INT, action)
        .input("action_date", sql.DATETIME, datetime).query(`
            EXEC sp_update_fleet_name @fleet_id = @fleet_id, @fleet_name = @fleet_name, @action_by = @action_by, @action_date = @action_date
        `);
}

export async function fleetManageSearch(transaction: any, search: string, user_id: string | number) {
    return await transaction.request()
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
        `)
}