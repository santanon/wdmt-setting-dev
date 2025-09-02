import { getDateTime } from "../ultis/datetime"
import { ContactType } from "../interfaces/contact"
const devConfig = require('../config/dbconfig')
const sql = require('mssql')

import * as operation from "../operation/index"

async function getContactTable(index: number, filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getContactTable(pool, index, filter, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            contact: result.recordsets[1],
        }
    } catch (err) {
        throw err;
    }
}

async function getContactData(contact_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getContactData(pool, contact_id, user_id);

        return {
            contact: result.recordsets[0] ? result.recordsets[0][0] : {},
        }
    } catch (err) {
        throw err;
    }
}

async function deleteContact(contact_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteContact(transaction, contact_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err)
        transaction.rollback();
        throw err;
    }
}

async function createContactData(body: ContactType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.createContactNew(transaction, body.contact, body.contact.person_id, body.contact.customer_id, user_id, datetime)

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateContactData(contact_id: string, body: ContactType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateContact(transaction, contact_id, body.contact, user_id, datetime)

        await transaction.commit();

    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

export default { getContactTable, getContactData, deleteContact, createContactData, updateContactData }