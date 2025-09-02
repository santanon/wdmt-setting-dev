const sql = require('mssql')
import { Vehicle, VehiclePermit } from "../interfaces/vehicle"

export async function getVehicleTable(transaction: any, index: number, filter: string, user_id: string | number) {
    return await transaction.request()
        .input('license_plate', sql.NVARCHAR, "%" + filter.trim() + "%")
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @vehicleTable IdType
            INSERT INTO @vehicleTable 
            EXEC sp_filterVehicle @license_plate = @license_plate, @customer_id = NULL, @fleet_id = NULL, @package_id = NULL, @user_id = @user_id, @person_id = NULL

            SELECT COUNT(*) AS count_data FROM @vehicleTable
            EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex, @user_id = @user_id
        `)
}

export async function getVehicleLicensePlate(transaction: any, fleet_id: string | number | null, filter: string, user_id: string | number) {
    return await transaction.request()
        .input('fleet_id', sql.INT, fleet_id)
        .input('filter', sql.NVARCHAR, "%" + filter + "%")
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @profile_id INT
            DECLARE @create_by INT
            DECLARE @customer_user_id INT
            SELECT @profile_id = profile_id, @create_by = create_by, @customer_user_id = customer_id FROM UserAccount WHERE user_id = @user_id
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id;
                                    
            SELECT 
                V.vehicle_id, 
                D.veh_id,
                COALESCE(V.license_plate, '-') + COALESCE(' (' + M.value + ')', '') AS license_plate, 
                V.frame_no, 
                COALESCE(M_vehtype.value, '-') AS vehicle_type, 
                COALESCE(VM.brand + ' ' + VM.model, '-') AS model_type,
                P.person_id, 
                CASE 
                    WHEN P.person_id IS NULL THEN '-'
                    WHEN EXISTS (
                        SELECT 1 
                        FROM Fleet_Person FP
                        LEFT JOIN Profile_Fleet PF ON FP.fleet_id = PF.fleet_id
                        WHERE PF.profile_id = @profile_id AND FP.person_id = P.person_id
                    ) THEN P.fullname
                    ELSE 'driver ready'
                END AS driver_name,
                C.count_data
            FROM Vehicle V
            LEFT JOIN Fleet_Vehicle FV ON FV.vehicle_id = V.vehicle_id
            LEFT JOIN Profile_Fleet PF ON PF.fleet_id = FV.fleet_id
            LEFT JOIN MasterCode M ON M.code_id = V.registration_province_code_id
            LEFT JOIN VehicleModel VM ON VM.vehicle_model_id = V.vehicle_model_id
            LEFT JOIN MasterCode M_vehtype ON M_vehtype.code_id = VM.vehicle_type_code_id
            LEFT JOIN Vehicle_Person VP ON VP.vehicle_id = V.vehicle_id
            LEFT JOIN (
                SELECT
                    person_id, 
                    RTRIM(COALESCE(firstname + ' ', '') + COALESCE(lastname + ' ', '') + COALESCE('(' + nickname + ')', '')) AS fullname,
                    active
                FROM Person
            ) P ON P.person_id = VP.person_id
            LEFT JOIN PackageHistory PH ON PH.vehicle_id = V.vehicle_id
            LEFT JOIN Device D ON D.device_id = PH.device_id
            LEFT JOIN (
                SELECT vehicle_id, COUNT(*) AS count_data
                FROM Fleet_Vehicle FV
                LEFT JOIN Fleet F ON F.fleet_id = FV.fleet_id
                WHERE F.active = 1
                GROUP BY vehicle_id
            ) C ON C.vehicle_id = V.vehicle_id
            LEFT JOIN VehicleRent VR ON VR.vehicle_id = V.vehicle_id
            LEFT JOIN Vehicle_Customer VC ON VC.vehicle_id = V.vehicle_id
            WHERE V.active = 1 AND V.license_plate LIKE @filter AND
                ((@fleet_id IS NULL AND PF.profile_id = @profile_id) OR (FV.fleet_id = @fleet_id)) AND 
                PH.uninstall_date IS NULL AND (P.person_id IS NULL OR P.active = 1) AND
                (@create_by IS NULL OR V.create_by IN (SELECT user_id FROM @userIdTable) 
                    OR @customer_user_id = VR.customer_lessee OR @customer_user_id = VC.customer_id)
            GROUP BY V.vehicle_id, D.veh_id, V.license_plate, M.value, V.frame_no, M_vehtype.value, VM.brand, VM.model,P.person_id, P.fullname, C.count_data, FV.fleet_id;
        `)
}

export async function getVehicleSetupETA(transaction: any, fleet_id: string, user_id: string | number) {
    console.log(fleet_id)
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @profile_id INT = (SELECT profile_id FROM UserAccount WHERE user_id = @user_id)
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id)
            DECLARE @vehicleTable IdType

            IF @create_by IS NULL
            BEGIN
                INSERT INTO @vehicleTable
                SELECT 
                    v.vehicle_id
                FROM Fleet_Vehicle fv
                LEFT JOIN Vehicle v ON V.vehicle_id = fv.vehicle_id
                WHERE fv.fleet_id IN ${fleet_id} 
                    AND fv.vehicle_id NOT IN (SELECT vehicle_id FROM Profile_Vehicle_ETA WHERE profile_id = @profile_id)
                    
                EXEC sp_formatVehicleTable @vehicleTable, 0, 0, @user_id
            END
        `)
}

export async function getVehicleData(transaction: any, vehicle_id: string, profile_id: string | number, user_id: string | number) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('profile_id', sql.INT, profile_id)
        .input('user_id', sql.INT, user_id)
        .query(` 
            DECLARE @accessible INT
            EXEC sp_access_vehicle @user_id, @vehicle_id, @accessible = @accessible OUTPUT
            
            IF @accessible = 1
            BEGIN
                SELECT 
                    V.vehicle_id, V.frame_no, V.license_plate, 
                    COALESCE(VM.brand, '') AS brand_name, COALESCE(VM.model, '') AS model_name, V.vehicle_model_id, 
                    V.registration_province_code_id, COALESCE(M_registration_province.value, '') AS registration_province,
                    V.registration_type_code_id, COALESCE(M_registration_type.value, '') AS registration_type,
                    V.number_of_axles, V.number_of_wheels, V.number_of_tires,
                    COALESCE(V.vehicle_name, '') AS vehicle_name
                FROM Vehicle V
                LEFT JOIN VehicleModel VM
                ON V.vehicle_model_id = VM.vehicle_model_id
                LEFT JOIN MasterCode M_registration_province
                ON V.registration_province_code_id = M_registration_province.code_id
                LEFT JOIN MasterCode M_registration_type
                ON V.registration_type_code_id = M_registration_type.code_id
                LEFT JOIN MasterCode M_vehicle_type
                ON VM.vehicle_type_code_id = M_vehicle_type.code_id
                WHERE vehicle_id = @vehicle_id AND V.active = 1
            
                SELECT
                    dlt, tls, scgl, diw
                FROM VehiclePermit
                WHERE vehicle_id = @vehicle_id
            
                DECLARE @customerTable IdType
                INSERT INTO @customerTable
                EXEC sp_filterCustomer @customer_name = '%', @fleet_id = NULL, @person_id = NULL, @vehicle_id = @vehicle_id, @user_id = @user_id, @rental = 0
                EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @customerRentTable IdType
                INSERT INTO @customerRentTable
                EXEC sp_filterVehicleRent @vehicle_id = @vehicle_id
                EXEC sp_formatCustomerTable @customerTable = @customerRentTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @personTable IdType
                INSERT INTO @personTable
                EXEC sp_filterPerson @fullname = '%', @customer_id = NULL, @fleet_id = NULL, @vehicle_id = @vehicle_id, @user_id = NULL, @checkRole = ''
                EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @fleetTable IdType
                INSERT INTO @fleetTable
                EXEC sp_filterFleet @fleet_name = '%', @customer_id = NULL, @vehicle_id = @vehicle_id, @profile_id = @profile_id, @person_id = NULL
                EXEC sp_formatFleetTable @fleetTable = @fleetTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @documentTable IdType
                INSERT INTO @documentTable
                EXEC sp_filterDocument @document_name = '%', @customer_id = NULL, @person_id = NULL, 
                    @address_id = NULL, @vehicle_id = @vehicle_id, @user_id = @user_id
                EXEC sp_formatDocument @documentTable = @documentTable, @firstIndex = 0, @lastIndex = 0
                        
                DECLARE @deviceTable IdType
                INSERT INTO @deviceTable
                EXEC sp_filterDevice @device_id = '%', @device_serial_id = NULL, @package_id = NULL, @vehicle_id = @vehicle_id, @checkPackage = 0
                EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @packageHistoryTable IdType
                INSERT INTO @packageHistoryTable
                EXEC sp_filterInstallation @vehicle_id = @vehicle_id, @device_serial_id = null, @package_id = NULL
                EXEC sp_formatInstallationTable @packageHistoryTable = @packageHistoryTable, @firstIndex = 0, @lastIndex = 0

                DECLARE @vehicleRemarkTable IdType
                INSERT INTO @vehicleRemarkTable
                EXEC sp_filterVehicleRemark @vehicle_id = @vehicle_id
                EXEC sp_formatVehicleRemark @vehicleRemarkTable = @vehicleRemarkTable, @firstIndex = 0, @lastIndex = 0
            END
        `)
}

export async function deleteVehicle(transaction: any, vehicle_id: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicle @vehicle_id = @vehicle_id, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function createVehicleNew(transaction: any, vehicle: Vehicle, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('frame_no', sql.NVARCHAR, vehicle.frame_no ? vehicle.frame_no.trim() : null)
        .input('license_plate', sql.NVARCHAR, vehicle.license_plate ? vehicle.license_plate.trim() : null)
        .input('vehicle_model_id', sql.INT, vehicle.vehicle_model_id)
        .input('registration_province_code_id', sql.INT, vehicle.registration_province_code_id)
        .input('registration_type_code_id', sql.INT, vehicle.registration_type_code_id)
        .input('number_of_axles', sql.INT, vehicle.number_of_axles)
        .input('number_of_wheels', sql.INT, vehicle.number_of_wheels)
        .input('number_of_tires', sql.INT, vehicle.number_of_tires)
        .input('vehicle_name', sql.NVARCHAR, vehicle.vehicle_name ? vehicle.vehicle_name.trim() : null)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicle @frame_no = @frame_no, @license_plate = @license_plate, @vehicle_model_id = @vehicle_model_id, 
                @registration_province_code_id = @registration_province_code_id, @registration_type_code_id = @registration_type_code_id, 
                @number_of_axles = @number_of_axles, @number_of_wheels = @number_of_wheels, @number_of_tires = @number_of_tires, 
                @vehicle_name = @vehicle_name,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function createVehiclePermit(transaction: any, vehicle_id: string | number, vehiclePermit: VehiclePermit, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('dlt', sql.BIT, vehiclePermit.dlt)
        .input('tls', sql.BIT, vehiclePermit.tls)
        .input('scgl', sql.BIT, vehiclePermit.scgl)
        .input('diw', sql.BIT, vehiclePermit.diw)
        .input('ol', sql.BIT, vehiclePermit.ol)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehiclePermit @vehicle_id = @vehicle_id, 
                @dlt = @dlt, @tls = @tls, @scgl = @scgl, @diw = @diw, @ol = @ol, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateVehicle(transaction: any, vehicle_id: string | number, vehicle: Vehicle, action_by: string | number, datetime: object) {
    return transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('frame_no', sql.NVARCHAR, vehicle.frame_no ? vehicle.frame_no.trim() : null)
        .input('license_plate', sql.NVARCHAR, vehicle.license_plate ? vehicle.license_plate.trim() : null)
        .input('vehicle_model_id', sql.INT, vehicle.vehicle_model_id)
        .input('registration_province_code_id', sql.INT, vehicle.registration_province_code_id)
        .input('registration_type_code_id', sql.INT, vehicle.registration_type_code_id)
        .input('number_of_axles', sql.INT, vehicle.number_of_axles)
        .input('number_of_wheels', sql.INT, vehicle.number_of_wheels)
        .input('number_of_tires', sql.INT, vehicle.number_of_tires)
        .input('vehicle_name', sql.NVARCHAR, vehicle.vehicle_name ? vehicle.vehicle_name.trim() : null)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_vehicle @vehicle_id = @vehicle_id, @frame_no = @frame_no, @license_plate = @license_plate, 
                @vehicle_model_id = @vehicle_model_id, @registration_province_code_id = @registration_province_code_id, @registration_type_code_id = @registration_type_code_id, 
                @number_of_axles = @number_of_axles, @number_of_wheels = @number_of_wheels, @number_of_tires = @number_of_tires, 
                @vehicle_name = @vehicle_name,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateVehiclePermit(transaction: any, vehicle_id: string | number, vehiclePermit: VehiclePermit, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('dlt', sql.BIT, vehiclePermit.dlt)
        .input('tls', sql.BIT, vehiclePermit.tls)
        .input('scgl', sql.BIT, vehiclePermit.scgl)
        .input('diw', sql.BIT, vehiclePermit.diw)
        .input('ol', sql.BIT, vehiclePermit.ol)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_vehiclePermit @vehicle_id = @vehicle_id, 
                @dlt = @dlt, @tls = @tls, @scgl = @scgl, @diw = @diw, @ol = @ol, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function findVehicleByFrameNO(transaction: any, frame_no: string) {
    return await transaction.request()
        .input('frame_no', sql.NVARCHAR, frame_no.trim())
        .query(`
            SELECT *
            FROM Vehicle
            WHERE frame_no = @frame_no AND active = 1
        `)
}

export async function getDriverByVehicleId(transaction: any, vehicle_id: string | number) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .query(`
            SELECT VP.person_id
            FROM Vehicle_Person VP
            LEFT JOIN Person_Role PR ON PR.person_id = VP.person_id
            WHERE VP.vehicle_id = @vehicle_id AND PR.role_code_id = 19
        `)
}

export async function createVehicleRemark(transaction: any, vehicle_id: string | number, remark: string, remark_date: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('remark', sql.NVARCHAR, remark)
        .input('remark_date', sql.DATE, remark_date)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicleRemark 
                @vehicle_id = @vehicle_id, @remark = @remark, @remark_date = @remark_date,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function deleteVehicleRemark(transaction: any, vehicle_remark_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_remark_id', sql.INT, vehicle_remark_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicleRemark @vehicle_remark_id = @vehicle_remark_id,
                @action_by = @action_by, @action_date = @action_date    
        `)
}