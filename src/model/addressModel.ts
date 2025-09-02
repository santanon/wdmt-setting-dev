const devConfig = require('../config/dbconfig')
import sql from "mssql"
import { getDateTime } from "../ultis/datetime";
import { AddressType } from "../interfaces/address"

import * as operation from "../operation/index"

async function getAddressTable(index: number, filter: string, user_id: string | number) {
    try {
        
        let pool = await sql.connect(devConfig)
        let result = await operation.getAddressTable(pool, index, filter, user_id);


        return {
            count_data: result.recordsets[0][0].count_data,
            address: result.recordsets[1],
        };
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getAddressLocation(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getAddressLocation(pool, user_id)

        return {
            addresses: result.recordsets[0],
        }
    } catch (err) {
        console.log(err)
        throw err;
    }
}

async function getAddressData(address_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getAddressData(pool, address_id, user_id);

        return {
            address: result.recordsets[0] ? {
                ...result.recordsets[0][0],
                address_type: result.recordsets[1],
            } : {},
            document: result.recordsets[2] ? result.recordsets[2] : [],
        };
    } catch (err) {
        throw err;
    }
}

async function createAddressData(body: AddressType, files: any, user_id: string | number) {
    let transaction:any;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin();

        let addressResult = await operation.createAddressNew(transaction, body.address, user_id, datetime)
        let address_id = addressResult.recordset[0].address_id

        for (const addressMasterCode of body.address.address_type_code_id) {
            await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, null, address_id, null, user_id, datetime)
        }

        transaction.commit();

    } catch (err) {
        transaction.rollback();
        throw err
    }
}

async function updateAddressData(address_id: string, body: AddressType, files: any, user_id: string | number) {
    let transaction:any;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig)
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateAddress(transaction, address_id, body.address, user_id, datetime)

        for (const addressMasterCode of body.address.address_type_code_idDelete) {
            await operation.unlinkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
        }
        for (const addressMasterCode of body.address.address_type_code_id) {
            await operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime)
        }

        for (let i = 0; i < files.length; i++) {
            let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');

            await operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer,
                null, null, address_id, null, user_id, datetime)
        }
        for (const document of body.documentDelete) {
            await operation.deleteDocument(transaction, document, user_id, datetime)
        }

        transaction.commit();

    } catch (err) {
        console.log(err)
        transaction.rollback();
        throw err;
    }
}

async function deleteAddress(address_id: string, user_id: string | number) {
    let transaction:any;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteAddressData(transaction, address_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err)
        transaction.rollback();
        throw err;
    }
}

async function getAddressProvince() {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getAddressProvince(pool);

        return {
            provinces: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getAddressDistrict(province: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getAddressDistrict(pool, province)

        return {
            districts: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getAddressSubDistrict(province: string, district: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getAddressSubDistrict(pool, province, district);

        return {
            sub_districts: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export default {
    getAddressTable,
    getAddressLocation,
    getAddressData,
    createAddressData,
    updateAddressData,
    deleteAddress,
    getAddressProvince,
    getAddressDistrict,
    getAddressSubDistrict,
}