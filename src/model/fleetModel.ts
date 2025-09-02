const devConfig = require('../config/dbconfig')
const sql = require('mssql')
import { getDateTime } from "../ultis/datetime"
import { FleetManage, FleetType } from "../interfaces/fleet";

import * as operation from "../operation/index"

async function getFleetTable(filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getFleetTable(pool, filter, user_id);

        return result.recordsets;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getFleetTree(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getFleetTree(pool, user_id);

        return result.recordsets;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getFleetName(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getFleetName(pool, user_id);

        return {
            fleets: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getFleetData(fleet_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getFleetData(pool, fleet_id, user_id);

        return {
            fleet: result.recordsets[0] ? result.recordsets[0][0] : {},
            customer: result.recordsets[1] ? result.recordsets[1] : [],
            person: result.recordsets[2] ? result.recordsets[2] : [],
            vehicle: result.recordsets[3] ? result.recordsets[3] : [],
        }
    } catch (err) {
        throw err;
    }
}

async function deleteFleet(fleet_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteFleet(transaction, fleet_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

// async function checkCreateFleetData(body: FleetType) {
//     try {
//         let pool = await sql.connect(devConfig);
//         let result = await operation.checkCreateFleetData(pool, body.fleet.fleet_name);

//         return result.recordsets[0][0];
//     } catch (err) {
//         throw err;
//     }
// }

async function createFleetData(body: FleetType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin()

        let fleetResult = await operation.createFleetNew(transaction, body.fleet, user_id, datetime)
        let fleet_id = fleetResult.recordset[0].fleet_id

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime)
            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerExist) {
            await operation.linkFleetCustomer(transaction, fleet_id, customer, user_id, datetime)
        }

        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkPersonRole(transaction, person_id, 19, user_id, datetime)

            await operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime)
            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personExist) {
            await operation.linkFleetPerson(transaction, fleet_id, person, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = vehicleResult.recordset[0].vehicle_id

            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime)
        }

        //add profile_fleet for wmdt staff profile
        let superAdminIdArray = await operation.getProfileBySuperAdmin(transaction);
        for (let i = 0; i < superAdminIdArray.recordset.length; i++) {
            let profile_id = superAdminIdArray.recordset[i].profile_id
            await operation.linkProfileFleet(transaction, profile_id, fleet_id, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function updateFleetData(fleet_id: string, body: FleetType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateFleet(transaction, fleet_id, body.fleet, user_id, datetime)

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime)
            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerDelete) {
            await operation.unlinkFleetCustomer(transaction, fleet_id, customer, user_id, datetime)
        }
        for (const customer of body.customerExist) {
            await operation.linkFleetCustomer(transaction, fleet_id, customer, user_id, datetime)
        }

        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkPersonRole(transaction, person_id, 19, user_id, datetime)

            await operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime)
            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personDelete) {
            await operation.unlinkFleetPerson(transaction, fleet_id, person, user_id, datetime)
        }
        for (const person of body.personExist) {
            await operation.linkFleetPerson(transaction, fleet_id, person, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = vehicleResult.recordset[0].vehicle_id

            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleDelete) {
            await operation.unlinkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkFleetVehicle(transaction, fleet_id, vehicle, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function fleetManageSearch(search: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);

        let result = await operation.fleetManageSearch(pool, search, user_id);

        return result.recordset;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function fleetManageMove(body: FleetManage, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetDeleteId = body.fleetSrc;
        let fleetExistId = body.fleetDest;
        let withDriver = body.withDriver;

        for (let i = 0; i < body.vehicleExist.length; i++) {
            await operation.unlinkFleetVehicle(transaction, fleetDeleteId, body.vehicleExist[i], user_id, datetime);
            await operation.linkFleetVehicle(transaction, fleetExistId, body.vehicleExist[i], user_id, datetime);

            let driverResult = await operation.getDriverByVehicleId(transaction, body.vehicleExist[i]);
            let driverIdArray = driverResult.recordsets[0];
            for (let j = 0; j < driverIdArray.length; j++) {
                await operation.unlinkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime);
                if (withDriver) {
                    await operation.unlinkFleetPerson(transaction, fleetDeleteId, driverIdArray[j].person_id, user_id, datetime);
                    await operation.linkFleetPerson(transaction, fleetExistId, driverIdArray[j].person_id, user_id, datetime);
                    await operation.linkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime)
                }
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function fleetManageCopy(body: FleetManage, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetExistId = body.fleetDest;

        for (let i = 0; i < body.vehicleExist.length; i++) {
            await operation.linkFleetVehicle(transaction, fleetExistId, body.vehicleExist[i], user_id, datetime);

            let driverResult = await operation.getDriverByVehicleId(transaction, body.vehicleExist[i]);
            let driverIdArray = driverResult.recordsets[0];
            for (let j = 0; j < driverIdArray.length; j++) {
                await operation.linkFleetPerson(transaction, fleetExistId, driverIdArray[j].person_id, user_id, datetime);
                await operation.linkVehiclePerson(transaction, body.vehicleExist[i], driverIdArray[j].person_id, user_id, datetime)
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function fleetManageRemove(body: FleetManage, user_id: any) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetDeleteId = body.fleetSrc;
        for (let i = 0; i < body.vehicleExist.length; i++) {
            await operation.unlinkFleetVehicle(transaction, fleetDeleteId, body.vehicleExist[i], user_id, datetime);
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

export default { getFleetTable, getFleetTree, getFleetName, getFleetData, deleteFleet, createFleetData, updateFleetData, fleetManageSearch, fleetManageMove, fleetManageCopy, fleetManageRemove }