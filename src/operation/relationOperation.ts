const sql = require('mssql')

export async function linkFleetCustomer(transaction: any, fleet_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
        EXEC sp_insert_fleet_customer @fleet_id = @fleet_id, @customer_id = @customer_id,
            @action_by = @action_by, @action_date = @action_date
    `)
}
export async function unlinkFleetCustomer(transaction: any, fleet_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_id', sql.INT, customer_id)
        .input('fleet_id', sql.INT, fleet_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_fleet_customer @fleet_id = @fleet_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
    `)
}

export async function linkFleetPerson(transaction: any, fleet_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('person_id', sql.INT, person_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_fleet_person @fleet_id = @fleet_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
    `)
}
export async function unlinkFleetPerson(transaction: any, fleet_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('person_id', sql.INT, person_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_fleet_person @fleet_id = @fleet_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
    `)
}

export async function linkFleetVehicle(transaction: any, fleet_id: string | number, vehicle_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_fleet_vehicle @fleet_id = @fleet_id, @vehicle_id = @vehicle_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}
export async function unlinkFleetVehicle(transaction: any, fleet_id: string | number, vehicle_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_fleet_vehicle @fleet_id = @fleet_id, @vehicle_id = @vehicle_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkPersonRole(transaction: any, person_id: string | number, role_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('role_code_id', sql.INT, role_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_person_role @person_id = @person_id, @role_code_id = @role_code_id,
                @action_by = @action_by, @action_date = @action_date
    `)
}
export async function unlinkPersonRole(transaction: any, person_id: string | number, role_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('role_code_id', sql.INT, role_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_person_role @person_id = @person_id, @role_code_id = @role_code_id,    
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkCustomerPerson(transaction: any, customer_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_id', sql.INT, customer_id)
        .input('person_id', sql.INT, person_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_customer_person @customer_id = @customer_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}
export async function unlinkCustomerPerson(transaction: any, customer_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_customer_person @customer_id = @customer_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkAddressCustomer(transaction: any, address_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_id', sql.INT, customer_id)
        .input('address_id', sql.INT, address_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_address_customer @address_id = @address_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}
export async function unlinkAddressCustomer(transaction: any, address_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_id', sql.INT, customer_id)
        .input('address_id', sql.INT, address_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_address_customer @address_id = @address_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkAddressPerson(transaction: any, address_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('address_id', sql.INT, address_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
        EXEC sp_insert_address_person @address_id = @address_id, @person_id = @person_id,
            @action_by = @action_by, @action_date = @action_date
    `)
}
export async function unlinkAddressPerson(transaction: any, address_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('address_id', sql.INT, address_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_address_person @address_id = @address_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkAddressMasterCode(transaction: any, address_id: string | number, address_type_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('address_id', sql.INT, address_id)
        .input('address_type_code_id', sql.INT, address_type_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
    EXEC sp_insert_address_mastercode @address_id = @address_id, @address_type_code_id = @address_type_code_id, 
        @action_by = @action_by, @action_date = @action_date
    `)
}
export async function unlinkAddressMasterCode(transaction: any, address_id: string | number, address_type_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('address_id', sql.INT, address_id)
        .input('address_type_code_id', sql.INT, address_type_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_address_mastercode @address_id = @address_id, @address_type_code_id = @address_type_code_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkVehicleCustomer(transaction: any, vehicle_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicle_customer @vehicle_id = @vehicle_id, @customer_id = @customer_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}
export async function unlinkVehicleCustomer(transaction: any, vehicle_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_id', sql.INT, customer_id)
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicle_customer @vehicle_id = @vehicle_id, @customer_id = @customer_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkVehiclePerson(transaction: any, vehicle_id: string | number, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('person_id', sql.INT, person_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicle_person @vehicle_id = @vehicle_id, @person_id = @person_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkVehiclePerson(transaction: any, vehicle_id: string | number, person_id: string | number | null, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('person_id', sql.INT, person_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicle_person @vehicle_id = @vehicle_id, @person_id = @person_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkProfileFleet(transaction: any, profile_id: string | number, fleet_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('fleet_id', sql.INT, fleet_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_profile_fleet @profile_id = @profile_id, @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkProfileFleet(transaction: any, profile_id: string | number, fleet_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('fleet_id', sql.INT, fleet_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_profile_fleet @profile_id = @profile_id, @fleet_id = @fleet_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkVehiclePersonByPersonId(transaction: any, person_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function linkCustomerRent(transaction: any, customer_lessor: string | number, customer_lessee: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_lessor', sql.INT, customer_lessor)
        .input('customer_lessee', sql.INT, customer_lessee)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_customerRent @customer_lessor = @customer_lessor, @customer_lessee = @customer_lessee, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkCustomerRent(transaction: any, customer_lessor: string | number, customer_lessee: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('customer_lessor', sql.INT, customer_lessor)
        .input('customer_lessee', sql.INT, customer_lessee)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_customerRent @customer_lessor = @customer_lessor, @customer_lessee = @customer_lessee, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkVehicleRent(transaction: any, vehicle_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicleRent @vehicle_id = @vehicle_id, @customer_lessee = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkVehicleRent(transaction: any, vehicle_id: string | number, customer_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicleRent @vehicle_id = @vehicle_id, @customer_lessee = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function linkProfileVehicleETA(transaction: any, profile_id: string | number, vehicle_id: string | number, eta_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('eta_code_id', sql.INT, eta_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_profile_vehicle_eta @profile_id = @profile_id, @vehicle_id = @vehicle_id, @eta_code_id = @eta_code_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkProfileVehicleETA(transaction: any, profile_id: string | number, vehicle_id: string | number, eta_code_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('profile_id', sql.INT, profile_id)
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('eta_code_id', sql.INT, eta_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_profile_vehicle_eta @profile_id = @profile_id, @vehicle_id = @vehicle_id, @eta_code_id = @eta_code_id,
                @action_by = @action_by, @action_date = @action_date
        `)
}