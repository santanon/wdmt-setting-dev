import { getDateTime } from "../ultis/datetime";
import { UserAccountType } from "../interfaces/userAccount";
const devConfig = require("../config/dbconfig")
const sql = require("mssql")

import * as operation from "../operation/index"
import e from "express";

async function getUserAccountTable(index: number, filter: string, user_id: any) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getUserAccountTable(pool, index, filter, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            userAccount: result.recordsets[1],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getUserAccountData(user_id: string, finder_user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getUserAccountData(pool, user_id, finder_user_id);

        return {
            userAccount: result.recordsets[0] ? result.recordsets[0][0] : {},
            person: result.recordsets[1] ? result.recordsets[1] : [],
            customer: result.recordsets[2] ? result.recordsets[2] : [],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function deleteUserAccountData(user_id: string, action_by: any) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteUserAccount(transaction, user_id, action_by, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function createUserAccountData(body: UserAccountType, action_by: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin()

        let person_id = null;
        let customer_id = null;

        if (body.personNew[0]) {
            let person = body.personNew[0];
            let personResult = await operation.createPersonNew(transaction, person.person, action_by, datetime);
            person_id = personResult.recordset[0].person_id;

            await operation.linkPersonRole(transaction, person_id, 20, action_by, datetime)
            for (const contact of person.contactNew) {
                await operation.createContactNew(transaction, contact, person_id, null, action_by, datetime)
            }

        } else {
            person_id = body.personExist[0];
        }

        if (body.customerNew[0]) {
            let customer = body.customerNew[0];
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, action_by, datetime);
            customer_id = customerResult.recordset[0].customer_id;

            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, action_by, datetime);
            }
        } else {
            customer_id = body.customerExist[0];
        }

        let accountResult = await operation.createUserAccountNew(transaction, body.userAccount, person_id, customer_id, action_by, datetime);
        let user_id = accountResult.recordset[0].user_id;

        await operation.createPlainPassword(transaction, user_id, body.userAccount.plain_password, action_by, datetime);

        await transaction.commit()

    } catch (err) {
        console.log(err)
        await transaction.rollback()
        throw err;
    }
}

async function updateUserAccount(user_id: string, body: UserAccountType, action_by: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction()
        await transaction.begin()

        let person_id = body.personDelete[0] ?? null;
        let customer_id = body.customerDelete[0] ?? null;

        if (body.personNew[0]) {
            let person = body.personNew[0];
            let personResult = await operation.createPersonNew(transaction, person.person, action_by, datetime);
            person_id = personResult.recordset[0].person_id;

            await operation.linkPersonRole(transaction, person_id, 20, action_by, datetime)

        } else {
            person_id = body.personExist[0];
        }

        if (body.customerNew[0]) {
            let customer = body.customerNew[0];
            let customerResult = await operation.createCustomerNew(transaction, customer.customer, action_by, datetime);
            customer_id = customerResult.recordset[0].customer_id;

            for (const contact of customer.contactNew) {
                await operation.createContactNew(transaction, contact, null, customer_id, action_by, datetime);
            }
        } else {
            customer_id = body.customerExist[0];
        }

        await operation.updateUserAccount(transaction, user_id, body.userAccount, person_id, customer_id, action_by, datetime)

        if (body.userAccount.plain_password) {
            await operation.updateUserAccountPassword(transaction, user_id, body.userAccount.password, action_by, datetime);
            await operation.createPlainPassword(transaction, user_id, body.userAccount.plain_password, action_by, datetime);
        }

        await transaction.commit()

    } catch (err) {
        console.log(err)
        await transaction.rollback()
        throw err;
    }
}

async function getAccountPassword(user_id: string) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getUserAccountPassword(pool, user_id);

        return result.recordsets[0][0]
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getPasswordByUser(username: string, email: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getPasswordByUsername(pool, username, email);
        return { userAccount: result.recordset[0] };
    } catch (err) {
        throw err;
    }
}
async function UpdateUserPassword(hashed_password: string, password: string, token: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.UpdatePassword(pool, hashed_password, password, token);
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function saveResetToken(username: string, token: string) {
    let pool = await sql.connect(devConfig);
    let transaction = pool.transaction();
    await transaction.begin();
    try {
        await operation.saveResetToken(transaction, username, token);
        await transaction.commit();
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

async function findUserByResetToken(token: string) {
    let pool = await sql.connect(devConfig);
    let result = await operation.findUserByResetToken(pool, token);
    return result.recordset[0];
}


async function updateUserAccountPassword(user_id: string, hashed_password: string, action_by: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateUserAccountPassword(transaction, user_id, hashed_password, action_by, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function resetUserAccountPassword(user_id: string, plain_password: string, hashed_password: string, action_by: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateUserAccountPassword(transaction, user_id, hashed_password, action_by, datetime);

        await operation.createPlainPassword(transaction, user_id, plain_password, action_by, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function verifyPermission(permission_id: string, profile_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.verifyPermission(pool, permission_id, profile_id);

        return result.recordset[0].verify;
    } catch (err) {
        throw String(err);
    }
}

export default {
    getUserAccountTable,
    getUserAccountData,
    deleteUserAccountData,
    createUserAccountData,
    updateUserAccount,
    getAccountPassword,
    updateUserAccountPassword,
    resetUserAccountPassword,
    verifyPermission,
    getPasswordByUser,
    saveResetToken,
    findUserByResetToken,
    UpdateUserPassword
}