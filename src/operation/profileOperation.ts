const sql = require('mssql')
import { Profile, ProfileType } from "../interfaces/profile"

export async function getProfileTable(transaction: any, index: number, filter: string, user_id: string | number) {
    return await transaction.request()
        .input('profile_name', sql.NVARCHAR, "%" + filter.trim() + "%")
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @profileTable IdType
            INSERT INTO @profileTable
            EXEC sp_filterProfile @profile_name = @profile_name, @user_id = @user_id

            SELECT COUNT(*) AS count_data FROM @profileTable
            EXEC sp_formatProfileTable @profileTable = @profileTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `)
}

export async function getProfileName(transaction: any, user_id: string | number) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id
                        
            SELECT 
                profile_id,
                profile_name
            FROM Profile
            WHERE active = 1 AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable))
            ORDER BY profile_name
        `)
}

export async function getProfileData(transaction: any, profile_id: string, user_id: string | number) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @accessible INT
            EXEC sp_access_profile @user_id, @profile_id, @accessible = @accessible OUTPUT
            
            IF @accessible = 1
            BEGIN
                SELECT 
                    profile_id,
                    profile_name,
                    featureJson,
                    specificFleetVisible,
                    p.eta_code_id,
                    COALESCE(m_eta_code.value, '') AS eta_type
                FROM Profile p
                LEFT JOIN MasterCode m_eta_code ON p.eta_code_id = m_eta_code.code_id
                WHERE p.profile_id = @profile_id AND p.active = 1
            
                DECLARE @fleetTable IdType
                INSERT INTO @fleetTable
                EXEC sp_filterFleet @fleet_name = '%', @customer_id = NULL, @vehicle_id = NULL, @profile_id = @profile_id, @person_id = NULL
                EXEC sp_formatFleetTable @fleetTable = @fleetTable, @firstIndex = 0, @lastIndex = 0

                DECLARE @vehicleTable IdType
                INSERT INTO @vehicleTable
                SELECT vehicle_id
                FROM Profile_Vehicle_ETA
                WHERE profile_id = 229
                EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = @user_id
            END
        `)
}

export async function createProfileData(transaction: any, body: Profile, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_name', sql.NVARCHAR, body.profile_name.trim())
        .input('featureJson', sql.NVARCHAR, JSON.stringify(body.featureJson))
        .input('specificFleetVisible', sql.BIT, body.specificFleetVisible)
        .input('eta_code_id', sql.INT, body.eta_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_profile @profile_name = @profile_name, @featureJson = @featureJson, @specificFleetVisible = @specificFleetVisible, @eta_code_id = @eta_code_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateProfileData(transaction: any, profile_id: string | number, body: Profile, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('profile_name', sql.NVARCHAR, body.profile_name.trim())
        .input('featureJson', sql.NVARCHAR, JSON.stringify(body.featureJson))
        .input('specificFleetVisible', sql.BIT, body.specificFleetVisible)
        .input('eta_code_id', sql.INT, body.eta_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_profile @profile_id = @profile_id, @profile_name = @profile_name, @featureJson = @featureJson, @specificFleetVisible = @specificFleetVisible, @eta_code_id = @eta_code_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function deleteProfileData(transaction: any, profile_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_profile @profile_id = @profile_id, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function getProfileBySuperAdmin(transaction: any) {
    return await transaction.request()
        .query(`
            SELECT profile_id
            FROM UserAccount
            WHERE create_by IS NULL
            GROUP BY profile_id
        `)
}