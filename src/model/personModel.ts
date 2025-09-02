const devConfig = require('../config/dbconfig')
const sql = require('mssql')
import { getDateTime } from "../ultis/datetime"
import { PersonManage, PersonType } from "../interfaces/person"
import * as operation from "../operation/index"

async function getPersonTable(index: number, filter: string, role: string, user_id: string | number | null, profile_id: string | number | null) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getPersonTable(pool, index, filter, role, user_id, profile_id);
        return {
            count_data: result.recordsets[0][0].count_data,
            person: result.recordsets[1]
        };
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getDriverFleet(vehicle_id: string, filter: string) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getDriverFleet(pool, vehicle_id, filter);

        return {
            person: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getDriverByFleetId(fleet_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getDriverByFleetId(pool, fleet_id);

        return {
            persons: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getPersonName(role: string, fleet_id: string | number | null, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getPersonName(pool, role, fleet_id, user_id);

        return {
            persons: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getPersonCheck(firstname: string, lastname: string) {
    try {
        let pool = await sql.connect(devConfig);
        await operation.getPersonCheck(pool, firstname, lastname);
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getPersonData(person_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getPersonData(pool, person_id, user_id);

        return {
            person: result.recordsets[0] ? {
                ...result.recordsets[0][0],
                role: result.recordsets[1],
            } : {},
            customer: result.recordsets[2] ? result.recordsets[2] : [],
            contact: result.recordsets[3] ? result.recordsets[3] : [],
            address: result.recordsets[4] ? result.recordsets[4] : [],
            document: result.recordsets[5] ? result.recordsets[5] : [],
            card: result.recordsets[6] ? result.recordsets[6] : [],
            fleet: result.recordsets[7] ? result.recordsets[7] : [],
            vehicle: result.recordsets[8] ? result.recordsets[8] : [],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function deletePerson(person_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deletePerson(transaction, person_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

async function createPersonData(body: PersonType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin()

        let personResult = await operation.createPersonNew(transaction, body.person, user_id, datetime)
        let person_id = personResult.recordset[0].person_id

        for (const role of body.person.role) {
            await operation.linkPersonRole(transaction, person_id, role, user_id, datetime)
        }

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime)
            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const customer of body.customerExist) {
            await operation.linkCustomerPerson(transaction, customer, person_id, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetPerson(transaction, fleet, person_id, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = await vehicleResult.recordset[0].vehicle_id

            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkVehiclePerson(transaction, vehicle, person_id, user_id, datetime)
        }

        for (const contact of body.contactNew) {
            await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
        }

        for (const address of body.addressNew) {
            let addressResult = await operation.createAddressNew(transaction, address, user_id, datetime)
            const address_id = addressResult.recordset[0].address_id

            await operation.linkAddressPerson(transaction, address_id, person_id, user_id, datetime)
            for (const addressMasterCode of address.address_type_code_id) {
                await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
            }
        }
        for (const address of body.addressExist) {
            await operation.linkAddressPerson(transaction, address, person_id, user_id, datetime)
        }

        for (const card of body.cardNew) {
            await operation.createCardNew(transaction, card, person_id, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, person_id, null, null, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updatePersonDate(person_id: string, body: PersonType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updatePerson(transaction, person_id, body.person, user_id, datetime)

        for (const role of body.person.roleDelete) {
            await operation.unlinkPersonRole(transaction, person_id, role, user_id, datetime)
        }
        for (const role of body.person.role) {
            await operation.linkPersonRole(transaction, person_id, role, user_id, datetime)
        }

        for (const customer of body.customerNew) {
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, user_id, datetime)
            let customer_id = customerResult.recordset[0].customer_id

            await operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime)

            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerDelete) {
            await operation.unlinkCustomerPerson(transaction, customer, person_id, user_id, datetime)
        }
        for (const customer of body.customerExist) {
            await operation.linkCustomerPerson(transaction, customer, person_id, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime)
        }
        for (const fleet of body.fleetDelete) {
            await operation.unlinkFleetPerson(transaction, fleet, person_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetPerson(transaction, fleet, person_id, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = await vehicleResult.recordset[0].vehicle_id

            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleDelete) {
            await operation.unlinkVehiclePerson(transaction, vehicle, person_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkVehiclePerson(transaction, vehicle, person_id, user_id, datetime)
        }


        for (const contact of body.contactDelete) {
            await operation.deleteContact(transaction, contact, user_id, datetime)
        }
        for (const contact of body.contactNew) {
            await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
        }

        for (const address of body.addressNew) {
            let addressResult = await operation.createAddressNew(transaction, address, user_id, datetime)
            const address_id = addressResult.recordset[0].address_id

            await operation.linkAddressPerson(transaction, address_id, person_id, user_id, datetime)
            for (const addressMasterCode of address.address_type_code_id) {
                await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
            }
        }
        for (const address of body.addressDelete) {
            await operation.unlinkAddressPerson(transaction, address, person_id, user_id, datetime)
        }
        for (const address of body.addressExist) {
            await operation.linkAddressPerson(transaction, address, person_id, user_id, datetime)
        }

        for (const card of body.cardNew) {
            await operation.createCardNew(transaction, card, person_id, user_id, datetime)
        }
        for (const card of body.cardDelete) {
            await operation.deleteCard(transaction, card, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, person_id, null, null, user_id, datetime)
        }

        for (const document of body.documentDelete) {
            await operation.deleteDocument(transaction, document, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function personManageSearch(search: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);

        let result = await operation.personManageSearch(pool, search, user_id);

        return result.recordset;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function personManageMove(body: PersonManage, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetDeleteId = body.fleetSrc;
        let fleetExistId = body.fleetDest;

        for (let i = 0; i < body.personExist.length; i++) {
            await operation.unlinkVehiclePersonByPersonId(transaction, body.personExist[i], user_id, datetime);

            await operation.unlinkFleetPerson(transaction, fleetDeleteId, body.personExist[i], user_id, datetime);
            await operation.linkFleetPerson(transaction, fleetExistId, body.personExist[i], user_id, datetime);

        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function personManageCopy(body: PersonManage, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetExistId = body.fleetDest;

        for (let i = 0; i < body.personExist.length; i++) {
            await operation.linkFleetPerson(transaction, fleetExistId, body.personExist[i], user_id, datetime);

        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function personManageRemove(body: PersonManage, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let fleetDeleteId = body.fleetSrc;

        for (let i = 0; i < body.personExist.length; i++) {
            await operation.unlinkFleetPerson(transaction, fleetDeleteId, body.personExist[i], user_id, datetime);
        }

        await transaction.commit();
    } catch (err) {
        transaction.rollback();
        throw err;
    }
}

export default {
    getPersonTable,
    getDriverFleet,
    getDriverByFleetId,
    getPersonName,
    getPersonCheck,
    getPersonData,
    deletePerson,
    createPersonData,
    updatePersonDate,
    personManageSearch,
    personManageMove,
    personManageCopy,
    personManageRemove
}