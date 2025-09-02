import { getDateTime } from "../ultis/datetime"
import { CustomerType } from "../interfaces/customer"

import * as operation from "../operation/index"

const devConfig = require('../config/dbconfig')
const sql = require('mssql')

async function getCustomerTable(index: number, filter: string, user_id: string | number, rental: boolean) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getCustomerTable(pool, index, filter, user_id, rental);

        return {
            count_data: result.recordsets[0][0].count_data,
            customer: result.recordsets[1],
        };
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getCustomerName(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getCustomerName(pool, user_id);

        return {
            customers: result.recordsets[0],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getCustomerCheck(customer_name: string) {
    try {
        let pool = await sql.connect(devConfig);
        await operation.getCustomerCheck(pool, customer_name);
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getCustomerOwnerFleet(fleet_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getCustomerOwnerFleet(pool, fleet_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            customer: result.recordsets[1],
        };
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getCustomerOwnerUser(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getCustomerOwnerUser(pool, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            customer: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getCustomerData(customer_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getCustomerData(pool, customer_id, user_id);

        return {
            customer: result.recordsets[0] ? result.recordsets[0][0] : {},
            customer_lessee: result.recordsets[1] ? result.recordsets[1] : [],
            fleet: result.recordsets[2] ? result.recordsets[2] : [],
            contact: result.recordsets[3] ? result.recordsets[3] : [],
            address: result.recordsets[4] ? result.recordsets[4] : [],
            person: result.recordsets[5] ? result.recordsets[5] : [],
            vehicle: result.recordsets[6] ? result.recordsets[6] : [],
            document: result.recordsets[7] ? result.recordsets[7] : [],
        };
    } catch (err) {
        throw err;
    }
}

async function deleteCustomer(customer_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteCustomer(transaction, customer_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        transaction.rollback();
        throw err;
    }
}

async function createCustomerData(body: CustomerType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin()

        let customerResult = await operation.createCustomerNew(transaction, body.customer, user_id, datetime)
        let customer_id = customerResult.recordset[0].customer_id

        for (const address of body.addressNew) {
            let addressResult = await operation.createAddressNew(transaction, address, user_id, datetime)
            const address_id = addressResult.recordset[0].address_id

            await operation.linkAddressCustomer(transaction, address_id, customer_id, user_id, datetime)
            for (const addressMasterCode of address.address_type_code_id) {
                await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
            }
        }
        for (const address of body.addressExist) {
            await operation.linkAddressCustomer(transaction, address, customer_id, user_id, datetime)
        }

        for (const contact of body.contactNew) {
            await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
        }

        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime)

            for (const role of person.person.role) {
                await operation.linkPersonRole(transaction, person_id, role, user_id, datetime)
            }

            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personExist) {
            await operation.linkCustomerPerson(transaction, customer_id, person, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = await vehicleResult.recordset[0].vehicle_id
            
            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetCustomer(transaction, fleet, customer_id, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                customer_id, null, null, null, user_id, datetime)
        }

        for (const customerRent of body.customerRentNew) {
            let customerResult = await operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime)
            let rent_customer_id = customerResult.recordset[0].customer_id

            await operation.linkCustomerRent(transaction, customer_id, rent_customer_id, user_id, datetime)
            for (const contact of customerRent.contactNew) {
                await operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerRentExist) {
            await operation.linkCustomerRent(transaction, customer_id, customer, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateCustomerData(customer_id: string, body: CustomerType, files: any, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin()

        await operation.updateCustomer(transaction, customer_id, body.customer, user_id, datetime)
        
        for (const address of body.addressNew) {
            let addressResult = await operation.createAddressNew(transaction, address, user_id, datetime)
            const address_id = addressResult.recordset[0].address_id

            await operation.linkAddressCustomer(transaction, address_id, customer_id, user_id, datetime)
            for (const addressMasterCode of address.address_type_code_id) {
                await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
            }
        }
        for (const address of body.addressDelete) {
            await operation.unlinkAddressCustomer(transaction, address, customer_id, user_id, datetime)
        }
        for (const address of body.addressExist) {
            await operation.linkAddressCustomer(transaction, address, customer_id, user_id, datetime)
        }

        for (const contact of body.contactDelete) {
            await operation.deleteContact(transaction, contact, user_id, datetime)
        }
        for (const contact of body.contactNew) {
            await operation.createContactNew(transaction, contact, null, customer_id, user_id, datetime)
        }

        for (const person of body.personNew) {
            let personResult = await operation.createPersonNew(transaction, person.person, user_id, datetime)
            let person_id = personResult.recordset[0].person_id

            await operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime)

            for (const role of person.person.role) {
                await operation.linkPersonRole(transaction, person_id, role, user_id, datetime)
            }

            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, user_id, datetime)
            }
        }
        for (const person of body.personDelete) {
            await operation.unlinkCustomerPerson(transaction, customer_id, person, user_id, datetime)
        }
        for (const person of body.personExist) {
            await operation.linkCustomerPerson(transaction, customer_id, person, user_id, datetime)
        }

        for (const vehicle of body.vehicleNew) {
            let vehicleResult = await operation.createVehicleNew(transaction, vehicle.vehicle, user_id, datetime)
            let vehicle_id = await vehicleResult.recordset[0].vehicle_id

            await operation.createVehiclePermit(transaction, vehicle_id, vehicle.vehiclePermit, user_id, datetime)

            await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleDelete) {
            await operation.unlinkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime)
        }
        for (const vehicle of body.vehicleExist) {
            await operation.linkVehicleCustomer(transaction, vehicle, customer_id, user_id, datetime)
        }

        for (const fleet of body.fleetNew) {
            let fleetResult = await operation.createFleetNew(transaction, fleet, user_id, datetime)
            let fleet_id = fleetResult.recordset[0].fleet_id

            await operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime)
        }
        for (const fleet of body.fleetDelete) {
            await operation.unlinkFleetCustomer(transaction, fleet, customer_id, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkFleetCustomer(transaction, fleet, customer_id, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                customer_id, null, null, null, user_id, datetime)
        }

        for (const document of body.documentDelete) {
            await operation.deleteDocument(transaction, document, user_id, datetime)
        }
        
        for (const customerRent of body.customerRentNew) {
            let customerResult = await operation.createCustomerNew(transaction, customerRent.customer, user_id, datetime)
            let rent_customer_id = customerResult.recordset[0].customer_id

            await operation.linkCustomerRent(transaction, customer_id, rent_customer_id, user_id, datetime)
            for (const contact of customerRent.contactNew) {
                await operation.createContactNew(transaction, contact, null, rent_customer_id, user_id, datetime)
            }
        }
        for (const customer of body.customerRentDelete) {
            await operation.unlinkCustomerRent(transaction, customer_id, customer, user_id, datetime)
        }
        for (const customer of body.customerRentExist) {
            await operation.linkCustomerRent(transaction, customer_id, customer, user_id, datetime)
        }

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

export default { 
    getCustomerTable, 
    getCustomerName, 
    getCustomerCheck, 
    getCustomerOwnerFleet,
    getCustomerOwnerUser, 
    getCustomerData, 
    deleteCustomer, 
    createCustomerData, 
    updateCustomerData
} 