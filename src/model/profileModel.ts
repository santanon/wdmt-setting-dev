import { getDateTime } from "../ultis/datetime";
import { ProfileType } from "../interfaces/profile";
const devConfig = require("../config/dbconfig")
const sql = require("mssql")

import * as operation from "../operation/index"

async function getProfileTable(index: number, filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getProfileTable(pool, index, filter, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            profile: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getProfileName(user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getProfileName(pool, user_id);

        return {
            profiles: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getProfileData(profile_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getProfileData(pool, profile_id, user_id);

        return {
            profile: result.recordsets[0] ? result.recordsets[0][0] : {},
            fleet: result.recordsets[1] ? result.recordsets[1] : [],
            vehicle: result.recordsets[2] ? result.recordsets[2] : [],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function createProfileData(body: ProfileType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let profileResult = await operation.createProfileData(transaction, body.profile, user_id, datetime);
        let profile_id = profileResult.recordset[0].profile_id

        for (const fleet of body.fleetExist) {
            await operation.linkProfileFleet(transaction, profile_id, fleet, user_id, datetime);
        }

        if (body.profile.eta_code_id === 884) {
            for (const vehicle of body.vehicleExist) {
                await operation.linkProfileVehicleETA(transaction, profile_id, vehicle, 886, user_id, datetime);
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateProfileData(profile_id: string, body: ProfileType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateProfileData(transaction, profile_id, body.profile, user_id, datetime);

        for (const fleet of body.fleetDelete) {
            await operation.unlinkProfileFleet(transaction, profile_id, fleet, user_id, datetime)
        }
        for (const fleet of body.fleetExist) {
            await operation.linkProfileFleet(transaction, profile_id, fleet, user_id, datetime)
        }

        if (body.profile.eta_code_id === 884) {
            for (const vehicle of body.vehicleExist) {
                await operation.linkProfileVehicleETA(transaction, profile_id, vehicle, 886, user_id, datetime);
            }
            for (const vehicle of body.vehicleDelete) {
                await operation.unlinkProfileVehicleETA(transaction, profile_id, vehicle, 886, user_id, datetime);
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function deleteProfileData(profile_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteProfileData(transaction, profile_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

export default { getProfileTable, getProfileName, getProfileData, createProfileData, updateProfileData, deleteProfileData }