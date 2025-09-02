import { getDateTime } from "../ultis/datetime"
const devConfig = require('../config/dbconfig')
const sql = require('mssql')

import * as operation from "../operation/index"
import { restructMigrationFleet } from "../ultis/restructMigrationFleet";
import { personConsolidate, contactDefault } from "../ultis/consolidate";

async function migrationFleet(fleet_id: string | number, customer_id: string | number, user_id: string | number, admin_user_id: string | number = 1) {
    let transaction;
    let pool = await sql.connect(devConfig);
    try {
        let datetime = getDateTime();
        transaction = pool.transaction();
        await transaction.begin();

        let data = await operation.migrationGetData(transaction, fleet_id);

        // ปิดการทำงานของ trigger ทุกตัว
        await operation.disableTriggerMigration(transaction);

        let latest_fleet_id = parseInt(data.recordsets[8][0].latest_fleet_id);
        let fleetData = data.recordsets[9];

        let restructFleetBody = restructMigrationFleet(data.recordsets[0], latest_fleet_id, fleetData);
        await operation.resetIdentityFleet(transaction, latest_fleet_id);
        // create fleet and relation Fleet_Customer
        for (const fleetBody of restructFleetBody) {
            let fleetResult = await operation.migrationCreateFleet(transaction, fleetBody, user_id, datetime);
            let fleet_id = fleetResult.recordset[0]?.fleet_id;
            if (fleet_id && customer_id) {
                await operation.linkFleetCustomer(transaction, fleet_id, customer_id, user_id, datetime);
            }
        }

        // create device, deviceSerial, vehicle, packageHistory
        for (let i = 0; i < data.recordsets[2].length; i++) {
            await operation.migrationCreateDevice(transaction, data.recordsets[2][i].veh_id, user_id, datetime);
        }

        // create person
        let personIdArray: any = [];
        for (let i = 0; i < data.recordsets[3].length; i++) {
            let personFound = await operation.findPersonByFullname(transaction, data.recordsets[3][i].name);
            let person_id = personFound.recordset[0]?.person_id ?? null;
            if (!person_id) {
                let personBody = personConsolidate(data.recordsets[3][i].name);
                let personResult = await operation.migrationCreatePerson(transaction, personBody, data.recordsets[3][i].user_id, admin_user_id, datetime);
                person_id = personResult.recordset[0].person_id;
            }
            //push person_id
            let checkPersonDup = personIdArray.find((e: any) => e.person_id === person_id);
            if (!checkPersonDup) {
                personIdArray.push({ person_id: person_id, name: data.recordsets[3][i].name });
            }

            await operation.linkPersonRole(transaction, person_id, 19, admin_user_id, datetime);
            if (data.recordsets[3][i].tel_no) {
                let telContactBody = contactDefault(data.recordsets[3][i].tel_no, 2, person_id, null);
                await operation.createContactNew(transaction, telContactBody, person_id, null, admin_user_id, datetime);
            }
            if (data.recordsets[3][i].email) {
                let emailContactBody = contactDefault(data.recordsets[3][i].email, 3, person_id, null);
                await operation.createContactNew(transaction, emailContactBody, person_id, null, admin_user_id, datetime);
            }
            // relation customer_person
            if (person_id && customer_id) {
                await operation.linkCustomerPerson(transaction, customer_id, person_id, user_id, datetime);
            }
        }

        let fleetIdString = getArrayOfString(restructFleetBody, "old_fleet_id", "");
        let fleetResult = await operation.getMigrationFleet(transaction, fleetIdString);

        let frameNoString = getArrayOfString(data.recordsets[1], "frame_NO", "'");
        let vehicleResult = await operation.getMigrationVehicle(transaction, frameNoString);

        // relation with profile (superadmin)
        let superAdminIdArray = await operation.getProfileBySuperAdmin(transaction);
        for (let i = 0; i < superAdminIdArray.recordset.length; i++) {
            for (let j = 0; j < fleetResult.recordsets[0].length; j++) {
                let profile_id = superAdminIdArray.recordset[i].profile_id;
                let fleet_id = fleetResult.recordsets[0][j].fleet_id;
                await operation.linkProfileFleet(transaction, profile_id, fleet_id, user_id, datetime)
            }
        }

        // relation vehicle_customer
        if (customer_id) {
            for (let i = 0; i < vehicleResult.recordsets[0].length; i++) {
                let vehicle_id = vehicleResult.recordsets[0][i].vehicle_id;
                if (vehicle_id) {
                    await operation.linkVehicleCustomer(transaction, vehicle_id, customer_id, user_id, datetime);
                }
            }
        }

        // relation fleet_vehicle
        for (let i = 0; i < data.recordsets[4].length; i++) {
            let old_fleet_id = data.recordsets[4][i].old_fleet_id;
            let fleetNode = fleetResult.recordsets[0].find((e: any) => e.ref_fleet_id === old_fleet_id) || null;
            let fleet_id = fleetNode ? fleetNode.fleet_id : null;

            let frame_no = data.recordsets[4][i].frame_no;
            let vehicleNode = vehicleResult.recordsets[0].find((e: any) => e.frame_no === frame_no) || null;
            let vehicle_id = vehicleNode ? vehicleNode.vehicle_id : null;

            if (fleet_id && vehicle_id) {
                await operation.linkFleetVehicle(transaction, fleet_id, vehicle_id, user_id, datetime);
            }
        }
        // relation fleet_person
        for (let i = 0; i < data.recordsets[5].length; i++) {
            let fleetNode = fleetResult.recordsets[0].find((e: any) => e.ref_fleet_id === data.recordsets[5][i].old_fleet_id) || null;
            let fleet_id = fleetNode ? fleetNode.fleet_id : null;

            let personNode = personIdArray.find((e: any) => e.name === data.recordsets[5][i].name) || null;
            let person_id = personNode ? personNode.person_id : null;

            if (fleet_id && person_id) {
                await operation.linkFleetPerson(transaction, fleet_id, person_id, user_id, datetime);
            }
        }
        // relation vehicle_person
        for (let i = 0; i < data.recordsets[7].length; i++) {
            let vehicleNode = vehicleResult.recordsets[0].find((e: any) => e.veh_id === data.recordsets[7][i].veh_id) || null;
            let vehicle_id = vehicleNode ? vehicleNode.vehicle_id : null;
            let personNode = personIdArray.find((e: any) => e.name === data.recordsets[7][i].name) || null;
            let person_id = personNode ? personNode.person_id : null;

            if (vehicle_id && person_id) {
                await operation.linkVehiclePerson(transaction, vehicle_id, person_id, user_id, datetime);
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    } finally {
        // เปิดการทำงานของ trigger ทุกตัว
        await operation.enableTriggerMigration(pool);
    }
}

function getArrayOfString(data: any, propertyName: string, addition: string) {
    let string = "";
    for (let i = 0; i < data.length; i++) {
        if (i === 0) {
            string += addition + data[i][propertyName] + addition;
        } else {
            string += ", " + addition + data[i][propertyName] + addition;
        }
    }
    return string;
}

export default { migrationFleet }