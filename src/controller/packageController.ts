import { NextFunction, Request, Response } from "express";
import packageModel from "../model/packageModel";
import { duplicateError } from "../middleware/handleError";

import { CustomRequest } from "../interfaces/express";

async function getPackageTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";

        const result = await packageModel.getPackageTable(index, filter);
        res.status(200).json({ status: 1, message: "ok", response: result});
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getPackageData(req: CustomRequest, res: Response) {
    try {
        const result = await packageModel.getPackageData(req.params.id);
        if (result.package === undefined) {
            res.status(404).json({ status: 0, message: "Data not found in the Database" })
        } else {
            res.status(200).json({ status: 1, message: "ok", response: result })
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createPackageData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        await packageModel.createPackageData(body, user_id);
        res.status(201).json({ status: 1, message: "created successfully"});
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updatePackageData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = JSON.parse(req.body.jsonData)
        let { user_id, profile_id } = req.payload;

        await packageModel.updatePackageData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully"});
    } catch (err) {
        duplicateError(err, next);
    }
}

async function deletePackageData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        
        await packageModel.deletePackageData(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully"});
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

export default { getPackageTable, getPackageData, createPackageData, updatePackageData, deletePackageData }