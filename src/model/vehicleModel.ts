import { getDateTime } from "../ultis/datetime";
import { VehicleType } from "../interfaces/vehicle";
const devConfig = require("../config/dbconfig")
const sql = require("mssql")

import * as operation from "../operation/index"

async function getVehicleTable(index: number, filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleTable(pool, index, filter, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            vehicle: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getVehicleLicensePlate(fleet_id: string | number | null, filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleLicensePlate(pool, fleet_id, filter, user_id);

        return {
            vehicle: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getVehicleSetupETA(fleet_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleSetupETA(pool, fleet_id, user_id);
        return {
            vehicle: result.recordsets[0] ? result.recordsets[0] : [],
        };
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getVehicleData(vehicle_id: string, profile_id: string | number, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleData(pool, vehicle_id, profile_id, user_id);

        return {
            vehicle: result.recordsets[0] ? result.recordsets[0][0] : {},
            vehiclePermit: result.recordsets[1] ? result.recordsets[1][0] : {},
            customer: result.recordsets[2] ? result.recordsets[2] : [],
            customer_lessee: result.recordsets[3] ? result.recordsets[3] : [],
            person: result.recordsets[4] ? result.recordsets[4] : [],
            fleet: result.recordsets[5] ? result.recordsets[5] : [],
            document: result.recordsets[6] ? result.recordsets[6] : [],
            device: result.recordsets[7] ? result.recordsets[7] : [],
            installation: result.recordsets[8] ? result.recordsets[8] : [],
            vehicleRemark: result.recordsets[9] ? result.recordsets[9] : [],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function deleteVehicle(vehicle_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteVehicle(transaction, vehicle_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function createVehicleData(body: VehicleType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin();

        let vehicleResult = await operation.createVehicleNew(transaction, body.vehicle, user_id, datetime)
        let vehicle_id = await vehicleResult.recordset[0].vehicle_id

        await operation.createVehiclePermit(transaction, vehicle_id, body.vehiclePermit, user_id, datetime)

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime)
            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerExist) {
            await operation.linkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime)
        }
        // 
        for (const customerRent of body.customerRentNew) {
            let customerResult = await operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime)
            let rent_customer_id = customerResult.recordset[0].customer_id

            await operation.linkVehicleRent(transaction, vehicle_id, rent_customer_id, user_id, datetime);
            for (const contact of customerRent.contactNew) {
                await operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerRentExist) {
            await operation.linkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
        }
        // 
        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkPersonRole(transaction, person_id, 19, user_id, datetime)

            await operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime)
            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personExist) {
            await operation.linkVehiclePerson(transaction, vehicle_id, person, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, null, null, vehicle_id, user_id, datetime)
        }

        for (const device of body.deviceNew) {
            let deviceResult = await operation.createDeviceNew(transaction, device.device, user_id, datetime)
            let device_id = await deviceResult.recordset[0].device_id

            await operation.createDeviceConfigNew(transaction, device_id, device.deviceConfig, user_id, datetime)

            await operation.linkPackageHistory(transaction, vehicle_id, device_id, null, user_id, datetime)
        }
        for (const device of body.deviceExist) {
            await operation.linkPackageHistory(transaction, vehicle_id, device, null, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateVehicleData(vehicle_id: string, body: VehicleType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateVehicle(transaction, vehicle_id, body.vehicle, user_id, datetime)

        await operation.updateVehiclePermit(transaction, vehicle_id, body.vehiclePermit, user_id, datetime)

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime)
            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerDelete) {
            await operation.unlinkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime)
        }
        for (const customer of body.customerExist) {
            await operation.linkVehicleCustomer(transaction, vehicle_id, customer, user_id, datetime)
        }

        for (const customerRent of body.customerRentNew) {
            let customerResult = await operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime)
            let rent_customer_id = customerResult.recordset[0].customer_id

            await operation.linkVehicleRent(transaction, vehicle_id, rent_customer_id, user_id, datetime);
            for (const contact of customerRent.contactNew) {
                await operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerRentDelete) {
            await operation.unlinkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
        }
        for (const customer of body.customerRentExist) {
            await operation.linkVehicleRent(transaction, vehicle_id, customer, user_id, datetime);
        }

        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkPersonRole(transaction, person_id, 19, user_id, datetime)

            await operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime)
            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personDelete) {
            await operation.unlinkVehiclePerson(transaction, vehicle_id, person, user_id, datetime)
        }
        for (const person of body.personExist) {
            await operation.linkVehiclePerson(transaction, vehicle_id, person, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime)
        }
        for (const fleet of body.fleetDelete) {
            await operation.unlinkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetVehicle(transaction, fleet, vehicle_id, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, null, null, vehicle_id, user_id, datetime)
        }
        for (const document of body.documentDelete) {
            await operation.deleteDocument(transaction, document, user_id, datetime)
        }

        for (const device of body.deviceNew) {
            let deviceResult = await operation.createDeviceNew(transaction, device.device, user_id, datetime)
            let device_id = await deviceResult.recordset[0].device_id

            await operation.createDeviceConfigNew(transaction, device_id, device.deviceConfig, user_id, datetime)

            await operation.linkPackageHistory(transaction, vehicle_id, device_id, null, user_id, datetime)
        }
        for (const device of body.deviceDelete) {
            let remove_reason = body.removeReason.find((e: any) => e.device_id === device)?.description ?? "";

            await operation.unlinkPackageHistory(transaction, vehicle_id, device, remove_reason, user_id, datetime)
        }

        for (const device of body.deviceExist) {
            await operation.linkPackageHistory(transaction, vehicle_id, device, null, user_id, datetime)
        }
        for (const device of body.deviceSwap) {
            let remove_reason = body.removeReason.find((e: any) => e.device_id === device.old_device_id)?.description ?? "";

            await operation.unlinkPackageHistory(transaction, vehicle_id, device.old_device_id, remove_reason, user_id, datetime)
            await operation.linkPackageHistory(transaction, vehicle_id, device.new_device_id, device.old_device_id, user_id, datetime)
        }

        for (const remark of body.vehicleRemarkNew) {
            await operation.createVehicleRemark(transaction, vehicle_id, remark.remark, remark.remark_date, user_id, datetime)
        }
        for (const remark of body.vehicleRemarkDelete) {
            await operation.deleteVehicleRemark(transaction, remark, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateVehicleDriver(body: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin();

        if (body.person_id) {
            await operation.linkVehiclePerson(transaction, body.vehicle_id, body.person_id, user_id, datetime);
        } else {
            await operation.unlinkVehiclePerson(transaction, body.vehicle_id, null, user_id, datetime);
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

export default { getVehicleTable, getVehicleLicensePlate, getVehicleSetupETA, getVehicleData, deleteVehicle, createVehicleData, updateVehicleData, updateVehicleDriver }