import { NextFunction, Request, Response } from "express";
import cardModel from "../model/cardModel";
import { duplicateError } from "../middleware/handleError";
import { CustomRequest } from "../interfaces/express";
import { CardType } from "../interfaces/card";
import { fillMessage } from "../ultis/validationText";

async function getCardTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await cardModel.getCardTable(index, filter, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getCardData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await cardModel.getCardData(req.params.id, user_id);
            
        if (result.card.card_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function deleteCardData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await cardModel.deleteCardData(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createCardData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: CardType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.card.card_code_id || !body.card.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await cardModel.createCardData(body, user_id);
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateCardData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: CardType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.card.card_code_id || !body.card.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await cardModel.updateCardData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

export default { getCardTable, getCardData, deleteCardData, createCardData, updateCardData }