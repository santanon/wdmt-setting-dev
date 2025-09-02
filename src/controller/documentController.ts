import { NextFunction, Request, Response } from "express";
import documentModel from "../model/documentModel";
import { duplicateError } from "../middleware/handleError";
import { DocumentTemplateType, DocumentType } from "../interfaces/document";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";
import { readXLSX } from "../ultis/readXLSX";
import { clientResponse } from "../ultis/returnResponse";

// const XLSX = require("xlsx");

async function getDocumentTable(req: CustomRequest, res: Response) {
	try {
		const page = req.query.page === undefined ? "0" : (req.query.page as string);
		const index = 10 * (parseInt(page) - 1) + 1;
		const filter = req.query.filter !== undefined ? (req.query.filter as string) : "";
		let { user_id, profile_id } = req.payload;

		const result = await documentModel.getDocumentTable(index, filter, user_id);
		res.status(200).json({ status: 1, message: "ok", response: result });
	} catch (err) {
		res.status(500).json({ status: 0, message: "failed from server", response: err });
	}
}

async function getDocumentData(req: CustomRequest, res: Response) {
	try {
		let { user_id, profile_id } = req.payload;
		const result = await documentModel.getDocumentData(req.params.id, user_id);
		if (result.document.document_id) {
			res.status(200).json({ status: 1, message: "ok", response: result });
		} else {
			res.status(403).json({ status: 2, message: "Forbidden", response: null });
		}
	} catch (err) {
		res.status(500).json({ status: 0, message: "failed from server", response: err });
	}
}

async function createDocumentData(
	req: CustomRequest,
	res: Response,
	next: NextFunction
) {
	try {
		const body: DocumentType = JSON.parse(req.body.jsonData);
		const files = req.files || [];
		let { user_id, profile_id } = req.payload;

		if (!body.document.document_code_id) {
			res.status(500).json(fillMessage);
			return 0;
		}

		await documentModel.createDocumentData(body, files, user_id);
		res.status(201).json({ status: 1, message: "created successfully" });
	} catch (err) {
		console.log(err);
		duplicateError(err, next);
	}
}

async function updateDocumentData(
	req: CustomRequest,
	res: Response,
	next: NextFunction
) {
	try {
		const body: DocumentType = JSON.parse(req.body.jsonData);
		let { user_id, profile_id } = req.payload;

		if (!body.document.document_code_id) {
			res.status(500).json(fillMessage);
			return 0;
		}

		await documentModel.updateDocumentData(req.params.id, body, user_id);
		res.status(200).json({ status: 1, message: "updated successfully" });
	} catch (err) {
		duplicateError(err, next);
	}
}

async function deleteDocumentData(req: CustomRequest, res: Response) {
	try {
		let { user_id, profile_id } = req.payload;

		await documentModel.deleteDocumentData(req.params.id, user_id);
		res.status(200).json({ status: 1, message: "deleted successfully" });
	} catch (err) {
		res
			.status(500)
			.json({ status: 0, message: "failed from server", response: err });
	}
}

async function downloadDocument(req: CustomRequest, res: Response) {
	try {
		const result = await documentModel.downloadDocument(req.params.id);
		res.status(200).json({ status: 1, message: "ok", response: result });
	} catch (err) {
		res
			.status(500)
			.json({ status: 0, message: "failed from server", response: err });
	}
}

// เส้น import โครงสร้างใหม่
async function importFleetCreate(req: CustomRequest, res: Response) {
	try {
		let { user_id, profile_id } = req.payload;
		const files = req.files[0] || [];

		const data = readXLSX(files);
		await documentModel.importFleetCreate(data, user_id);

		res.status(200).json({ message: "good boii." });
	} catch (err) {
		console.log(err);
		res
			.status(500)
			.json({ status: 0, message: "failed from server", response: err });
	}
}

// เส้น import ปรับเปลี่ยนโครงสร้าง
async function importFleetUpdate(req: CustomRequest, res: Response) {
	try {
		let { user_id, profile_id } = req.payload;
		const files = req.files[0] || [];

		const data = readXLSX(files);
		await documentModel.importFleetUpdate(data, user_id);

		res.status(200).json({ message: "good boii." });
	} catch (err) {
		console.log(err);
		res
			.status(500)
			.json({ status: 0, message: "failed from server", response: err });
	}
}

// เส้น upload เอกสารเป็น code
async function uploadDocumentTemplate(req: CustomRequest, res: Response) {
	try {
		const files = req.files || [];
		const body: DocumentTemplateType = req.body;
		const result = await documentModel.insertDocumentTemplate(
			body.document_code,
			body.document_name,
			files
		);

		if (!result.status) return res.status(500).json(result);

		return res.status(201).json(result);
	} catch (err) {
		return res.status(500).json(clientResponse(500, "Failed From Server", err));
	}
}

// เส้น download เอกสารเป็น id ของ fleet ที่ profile นั้น ๆ เห็น
async function getFleetFromProfileFleet(req: CustomRequest, res: Response) {
	try {
		const { profile_id } = req.payload;
		const result = await documentModel.selectFleetFromProfileFleet(profile_id);

		if (!result.status) return res.status(500).json(result);

		return res.status(200).json(result);
	} catch (err) {
		return res.status(500).json(clientResponse(500, "Failed From Server", err));
	}
}

// เส้น download เอกสารตาม code
async function getDocumentTemplate(req: CustomRequest, res: Response) {
	try {
		const id = req.params.id;
		const result = await documentModel.selectDocumentTemplate(Number(id));

		if (!result.status) return res.status(500).json(result);

		return res.status(200).json(result);
	} catch (err) {
		return res.status(500).json(clientResponse(500, "Failed From Server", err));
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
	uploadDocumentTemplate,
	getFleetFromProfileFleet,
	getDocumentTemplate,
};
