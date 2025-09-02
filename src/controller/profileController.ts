import { NextFunction, Request, Response } from "express";
import profileModel from "../model/profileModel";
import { duplicateError } from "../middleware/handleError";
import { ProfileType } from "../interfaces/profile";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getProfileTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await profileModel.getProfileTable(index, filter, user_id)
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getProfileName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await profileModel.getProfileName(user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getProfileData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await profileModel.getProfileData(req.params.id, user_id);
       
        if (result.profile.profile_id) {
            let featureObject = JSON.parse(result.profile.featureJson);
            result.profile.featureJson = featureObject;

            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createProfileData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: ProfileType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.profile.profile_name || !body.profile.featureJson) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await profileModel.createProfileData(body, user_id);
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateProfileData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: ProfileType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.profile.profile_name || !body.profile.featureJson) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await profileModel.updateProfileData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function deleteProfileData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let { user_id, profile_id } = req.payload;

        await profileModel.deleteProfileData(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

export default { getProfileTable, getProfileName, getProfileData, createProfileData, updateProfileData, deleteProfileData }