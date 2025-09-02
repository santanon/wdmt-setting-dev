import { getDateTime } from "../ultis/datetime";
import { DocumentType } from "../interfaces/document";
const devConfig = require("../config/dbconfig");
const sql = require("mssql");

import * as operation from "../operation/index";
import { objectsOfArrayToBuffer } from "../ultis/xlsx";
import { clientResponse } from "../ultis/returnResponse";

async function getDocumentTable(
	index: number,
	filter: string,
	user_id: string | number
) {
	try {
		let pool = await sql.connect(devConfig);
		let result = await operation.getDocumentTable(pool, index, filter, user_id);

		return {
			count_data: result.recordsets[0][0].count_data,
			document: result.recordsets[1],
		};
	} catch (err) {
		console.log(err);
		throw err;
	}
}

async function getDocumentData(document_id: string, user_id: string | number) {
	try {
		let pool = await sql.connect(devConfig);
		let result = await operation.getDocumentData(pool, document_id, user_id);

		return {
			document: result.recordsets[0] ? result.recordsets[0][0] : {},
		};
	} catch (err) {
		console.log(err);
		throw err;
	}
}

async function createDocumentData(
	body: DocumentType,
	files: any,
	user_id: string | number
) {
	let transaction;
	try {
		let datetime = getDateTime();
		let pool = await sql.connect(devConfig);
		transaction = pool.transaction();
		await transaction.begin();

		for (let i = 0; i < files.length; i++) {
			let fileNameUTF8 = Buffer.from(files[i].originalname, "latin1").toString(
				"utf8"
			);

			await operation.createDocumentNew(
				transaction,
				body.document.document_code_id,
				fileNameUTF8,
				files[i].buffer,
				body.document.customer_id,
				body.document.person_id,
				body.document.address_id,
				body.document.vehicle_id,
				user_id,
				datetime
			);
		}

		await transaction.commit();
	} catch (err) {
		console.log(err);
		await transaction.rollback();
		throw err;
	}
}

async function updateDocumentData(
	document_id: string,
	body: DocumentType,
	user_id: string | number
) {
	let transaction;
	try {
		let datetime = getDateTime();
		let pool = await sql.connect(devConfig);
		transaction = pool.transaction();
		await transaction.begin();

		await operation.updateDocument(
			transaction,
			document_id,
			body.document,
			user_id,
			datetime
		);

		await transaction.commit();
	} catch (err) {
		console.log(err);
		await transaction.rollback();
		throw err;
	}
}

async function deleteDocumentData(
	document_id: string,
	user_id: string | number
) {
	let transaction;
	try {
		let datetime = getDateTime();
		let pool = await sql.connect(devConfig);
		transaction = pool.transaction();
		await transaction.begin();

		await operation.deleteDocument(transaction, document_id, user_id, datetime);

		await transaction.commit();
	} catch (err) {
		console.log(err);
		transaction.rollback();
		throw err;
	}
}

async function downloadDocument(document_id: string) {
	try {
		let pool = await sql.connect(devConfig);
		let result = await operation.downloadDocument(pool, document_id);

		return {
			document: result.recordsets[0][0],
		};
	} catch (err) {
		console.log(err);
		throw err;
	}
}

async function importFleetCreate(data: any, user_id: string | number) {
	let transaction;
	try {
		let datetime = getDateTime();
		let pool = await sql.connect(devConfig);

		let mem_fleet_id: any = {};
		let mem_key: any[] = [];

		transaction = pool.transaction();
		await transaction.begin();

		for (let i = 0; i < data.length; i++) {
			let old_header = Object.keys(data[i]);

			for (let j = 0; j < old_header.length; j++) {
				if (!mem_key.includes(old_header[j])) {
					mem_key.push(old_header[j]);
				}

				let index_key = mem_key.indexOf(old_header[j]);
				let temp_parent_fleet_id = null;
				if (mem_key[index_key - 1]) {
					temp_parent_fleet_id = mem_fleet_id[mem_key[index_key - 1]];
				}

				let fleetResult = await operation.createFleetNew(
					transaction,
					{
						fleet_id: 0, // <- fix loop_parent_fleet
						fleet_name: data[i][old_header[j]].toString(),
						parent_fleet_id: temp_parent_fleet_id,
					},
					user_id,
					datetime
				);
				let fleet_id = fleetResult.recordset[0].fleet_id;

				mem_fleet_id[old_header[j]] = fleet_id;
			}
		}

		await transaction.commit();
	} catch (err) {
		await transaction.rollback();
		throw err;
	}
}

async function importFleetUpdate(data: any, user_id: string | number) {
	let transaction;
	try {
		let datetime = getDateTime();
		let pool = await sql.connect(devConfig);
		transaction = pool.transaction();
		await transaction.begin();

		for (const obj of data) {
			console.log(obj);
			if (obj.change_to !== "")
				await operation.updateFleetName(
					transaction,
					obj.fleet_id,
					obj.change_to,
					user_id,
					datetime
				);
		}

		await transaction.commit();
	} catch (err) {
		await transaction.rollback();
		throw err;
	}
}

async function insertDocumentTemplate(
	document_code: number,
	document_name: string,
	file: any
) {
	try {
		let pool = await sql.connect(devConfig);
		const result = await pool
			.request()
			.input("document_code", sql.INT, document_code)
			.input("document_name", sql.NVARCHAR, document_name)
			.input("file", sql.VARBINARY, file[0].buffer).query(`
          EXEC sp_insert_document_template @document_code, @document_name, @file
      `);
		return clientResponse(200, "insert success", {});
	} catch (err) {
		return clientResponse(500, "Fail From Mssql", err);
	}
}

async function selectDocumentTemplate(document_code: number) {
	try {
		let pool = await sql.connect(devConfig);
		const result = await pool
			.request()
			.input("document_code", sql.INT, document_code).query(`
          EXEC sp_select_document_template @document_code
      `);

		return clientResponse(200, "select success", {
			documentTemplate: result.recordset[0],
		});
	} catch (err) {
		return clientResponse(500, "Fail From Mssql", err);
	}
}

async function selectFleetFromProfileFleet(profile_id: number) {
	try {
		let pool = await sql.connect(devConfig);
		const result = await pool.request().input("profile_id", sql.INT, profile_id)
			.query(`
          EXEC sp_select_fleet_from_profile_fleet @profile_id
      `);

		const buffer = objectsOfArrayToBuffer(result);

		return clientResponse(200, "select success", {
			name: "ChangeStructureTemplate.xlsx",
			buffer,
		});
	} catch (err) {
		return clientResponse(500, "Fail From Mssql", err);
	}
}

export default {
	getDocumentTable,
	getDocumentData,
	createDocumentData,
	updateDocumentData,
	deleteDocumentData,
	downloadDocument,
	importFleetCreate,
	importFleetUpdate,
	insertDocumentTemplate,
	selectDocumentTemplate,
	selectFleetFromProfileFleet,
};
