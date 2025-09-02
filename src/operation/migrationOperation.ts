import { Person } from "../interfaces/person"

const sql = require('mssql')

export async function migrationGetData(transaction: any, fleet_id: string | number) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .query(`
            EXEC sp_migration_fleet @fleet_id

            SELECT MAX(fleet_id) AS latest_fleet_id FROM Fleet

            SELECT * FROM Fleet
        `)

}

export async function migrationCreateFleet(transaction: any, body: any, action_by: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function migrationCreateDevice(transaction: any, veh_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function migrationCreatePerson(transaction: any, person: Person, ref_person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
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
            ELSE
            BEGIN
                SELECT person_id
                FROM Person
                WHERE firstname = @firstname AND lastname = @lastname AND active = 1
            END
        `)
}

export async function getMigrationFleet(transaction: any, fleetIdString: string) {
    return await transaction.request()
        .query(`
            SELECT fleet_id, ref_fleet_id FROM Fleet WHERE ref_fleet_id IN (${fleetIdString})
        `)
}

export async function getMigrationVehicle(transaction: any, frameNoString: string) {
    return await transaction.request()
        .query(`
            --SELECT vehicle_id, frame_no FROM Vehicle WHERE frame_no IN (${frameNoString})
            
            SELECT V.vehicle_id, V.frame_no, D.veh_id
            FROM Vehicle V
            LEFT JOIN PackageHistory PH ON PH.vehicle_id = V.vehicle_id
            LEFT JOIN Device D ON D.device_id = PH.device_id
            WHERE PH.uninstall_date IS NULL AND frame_no IN (${frameNoString})
            GROUP BY V.vehicle_id, V.frame_no, D.veh_id
        `)
}

// export async function getMigrationPerson(transaction: any, fullnameString: string) {
//     return await transaction.request()
//         .query(`
//             SELECT person_id FROM Person WHERE 
//         `)
// }

export async function resetIdentityFleet(transaction: any, latest_fleet_id: number) {
    return await transaction.request()
        .input('latest_fleet_id', sql.INT, latest_fleet_id)
        .query(`
            DBCC CHECKIDENT ('Fleet', RESEED, @latest_fleet_id)
        `)
}

export async function disableTriggerAll(transaction: any) {
    return await transaction.request().query("EXEC sp_trigger_disable_all");
}

export async function enableTriggerAll(transaction: any) {
    return await transaction.request().query("EXEC sp_trigger_enable_all");
}

export async function disableTriggerMigration(transaction: any) {
    return await transaction.request().query("EXEC sp_trigger_disable_migration");
}

export async function enableTriggerMigration(transaction: any) {
    return await transaction.request().query("EXEC sp_trigger_enable_migration");
}