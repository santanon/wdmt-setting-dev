import { NextFunction, Request, Response } from "express";
import masterCodeModel from "../model/masterCodeModel";
import { duplicateError } from "../middleware/handleError";
import { MasterCodeType } from "../interfaces/masterCode";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getMasterCode(req: CustomRequest, res: Response) {
    try {
        let body: any = req.query
        let result = await masterCodeModel.getMasterCode(body);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getMasterCodeTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";

        const result = await masterCodeModel.getMasterCodeTable(index, filter);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getMasterCodeData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        let result = await masterCodeModel.getMasterCodeData(req.params.id, user_id);
        
        if (result.masterCode.code_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createMasterCodeData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: MasterCodeType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.masterCode.category || !body.masterCode.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await masterCodeModel.createMasterCodeData(body, user_id);
        res.status(201).json({ status: 1, message: "created seccessfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateMasterCodeData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: MasterCodeType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.masterCode.category || !body.masterCode.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await masterCodeModel.updateMasterCodeData(req.params.id, body, user_id)
        res.status(200).json({ status: 1, message: "updated seccessfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function deleteMasterCode(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await masterCodeModel.deleteMasterCode(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted seccessfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getMasterCodeCategory(req: CustomRequest, res: Response) {
    try {
        let result = await masterCodeModel.getMasterCodeCategory();
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getMasterCodeClass(req: CustomRequest, res: Response) {
    try {
        const category = req.query.category !== undefined ? req.query.category as string : "%";
        let result = await masterCodeModel.getMasterCodeClass(category);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

export default {
    getMasterCode,
    getMasterCodeTable,
    getMasterCodeData,
    createMasterCodeData,
    updateMasterCodeData,
    deleteMasterCode,
    getMasterCodeCategory,
    getMasterCodeClass
}