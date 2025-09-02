import { getDateTime } from "../ultis/datetime"
import { deviceSerialConsolidate, personConsolidate, vehiclePermitConsolidate } from "../ultis/consolidate"
import { VehicleConsolidate } from "../interfaces/consolidate"

import * as operation from "../operation/index"
import { deviceConfigConsolidate, deviceConsolidate, deviceOptionConsolidate, vehicleConsolidate } from "../ultis/consolidate"

const devConfig = require('../config/dbconfig')
const sql = require('mssql')

async function getFleetCustomerBoxIdConsolidate(customerCode: string, boxId: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getFleetCustomerConsolidate(pool, customerCode, boxId);

        return {
            fleet_id: result.recordsets[0][0]?.fleet_id,
            customer_id: result.recordsets[0][0]?.customer_id,
            device_serial_id: result.recordsets[1][0]?.device_serial_id,
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function createVehicleConsolidate(fleet_id: number, customer_id: number, body: VehicleConsolidate, action_by: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin()

        // get latest veh_id in consolidate type (243490xxx)
        let vehResult = await operation.getLatestVehIdConsolidate(transaction)
        let veh_id = await vehResult.recordset[0].veh_id
        veh_id = parseInt(veh_id) + 1;

        // check device serial exist or not
        let deviceSerialFound = await operation.findDeviceSerialBySerialId(transaction, body.boxId);
        let device_serial_id = deviceSerialFound.recordset[0]?.device_serial_id ?? null;
        if (!device_serial_id) {
            let deviceSerialBody = deviceSerialConsolidate(body.boxId, body.imei, datetime);
            let deviceSerialResult = await operation.createDeviceSerialNew(transaction, deviceSerialBody, action_by, datetime)
            device_serial_id = deviceSerialResult.recordset[0].device_serial_id;
        }

        // check vehicle exist or not
        let vehicleFound = await operation.findVehicleByFrameNO(transaction, body.chassisNo);
        let vehicle_id = vehicleFound.recordset[0]?.vehicle_id ?? null;
        if (!vehicle_id) {
            let vehicleBody = vehicleConsolidate(body.vehiclePlate, body.chassisNo);
            let vehicleResult = await operation.createVehicleNew(transaction, vehicleBody, action_by, datetime)
            vehicle_id = vehicleResult.recordset[0].vehicle_id

            let vehiclePermitBody = vehiclePermitConsolidate();
            await operation.createVehiclePermit(transaction, vehicle_id, vehiclePermitBody, action_by, datetime);
        } else {
            let vehicleBody = vehicleFound.recordset[0];
            vehicleBody.license_plate = body.vehiclePlate;
            await operation.updateVehicle(transaction, vehicle_id, vehicleBody, action_by, datetime)
        }

        // check exist vehicle and device that connected
        let checkConnected = await operation.checkExistVehicleDeviceSerialConnected(transaction, vehicle_id, device_serial_id);
        let connected = checkConnected.recordset[0]?.result ?? null;
        if (!connected) {
            // insert device table
            let deviceBody = deviceConsolidate(String(veh_id), device_serial_id);
            let deviceResult = await operation.createDeviceNew(transaction, deviceBody, action_by, datetime);
            let device_id = deviceResult.recordset[0].device_id;

            let deviceConfigBody = deviceConfigConsolidate(body.speedLimit, body.boxId, body.telNo);
            await operation.createDeviceConfigNew(transaction, device_id, deviceConfigBody, action_by, datetime)
            let deviceOptionBody = deviceOptionConsolidate(body.minTemp, body.maxTemp, body.mic);
            await operation.createDeviceOptionNew(transaction, device_id, deviceOptionBody, action_by, datetime);

            // delete fleet_vehicle consolidate
            let fleetIdResult = await operation.getFleetVehicleConsolidateByVehicleId(transaction, vehicle_id);
            let vehicleResult = await operation.getFleetVehicleConsolidateByDeviceSerialId(transaction, device_serial_id);
            let fleetIdArray = fleetIdResult.recordset;
            let vehicleIdArray = vehicleResult.recordset;
            // console.log(fleetIdArray)
            // console.log(vehicleIdArray)
            for (let i = 0; i < fleetIdArray.length; i++) {
                await operation.unlinkFleetVehicle(transaction, fleetIdArray[i].fleet_id, vehicle_id, action_by, datetime);
            }
            for (let j = 0; j < vehicleIdArray.length; j++) {
                await operation.unlinkFleetVehicle(transaction, fleet_id, vehicleIdArray[j].vehicle_id, action_by, datetime)
            }
            // clear device_serial box for new connection
            await operation.unlinkPackageHistoryByDeviceSerialId(transaction, device_serial_id, datetime);
            // clear device_serial box for new connection
            await operation.unlinkPackageHistoryByVehicleId(transaction, vehicle_id, datetime);

            // insert packageHistory
            await operation.linkPackageHistory(transaction, vehicle_id, device_id, null, action_by, datetime)
            // insert fleet_vehicle, vehlcie_customer
            await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, action_by, datetime)
            await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, action_by, datetime)
            
            // ZebraDB_Log..mbox_status
            await operation.createMboxStatus(transaction, veh_id, datetime);
            // update ConsolidateDB..venders_vehicle (veh_id)
            await operation.updateVehIdVenderVehicles(transaction, veh_id, body.boxId, body.chassisNo);
        } else {
            await operation.updateVehIdVenderVehicles(transaction, null, body.boxId, body.chassisNo);
        }

        if (body.driverName && body.driverName.toLowerCase() !== "null" && body.driverName.toLocaleLowerCase() !== "n/a" && body.driverName !== "0") {
            // check person exist or not
            let personFound = await operation.findPersonByFullname(transaction, body.driverName)
            let person_id = personFound.recordset[0]?.person_id ?? null;
            if (!person_id) {
                let personBody = personConsolidate(body.driverName);
                let personResult = await operation.createPersonNew(transaction, personBody, action_by, datetime)
                person_id = personResult.recordset[0].person_id

                await operation.linkPersonRole(transaction, person_id, 19, action_by, datetime)
            }
            if (body.driverId && body.driverId.toLowerCase() !== "null" && body.driverId.toLocaleLowerCase() !== "n/a" && body.driverId !== "0") {
                await operation.createCardNew(transaction, { card_code_id: 16, value: body.driverId, person_id }, person_id, action_by, datetime);
            }

            // insert fleet_person, customer_person, vehicle_person
            await operation.linkFleetPerson(transaction, fleet_id, person_id, action_by, datetime);
            await operation.linkCustomerPerson(transaction, customer_id, person_id, action_by, datetime);
            await operation.linkVehiclePerson(transaction, vehicle_id, person_id, action_by, datetime);
        } else {
            await operation.unlinkVehiclePerson(transaction, vehicle_id, null, action_by, datetime)
        }

        await transaction.commit()

    } catch (err) {
        // console.log(err);
        await transaction.rollback()
        throw err;
    }
}

export default { getFleetCustomerBoxIdConsolidate, createVehicleConsolidate }