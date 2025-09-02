import { NextFunction, Request, Response } from 'express';
import contactModel from '../model/contactModel';
import { duplicateError } from '../middleware/handleError';
import { CustomRequest } from "../interfaces/express";
import { ContactType } from '../interfaces/contact';
import { fillMessage } from '../ultis/validationText';

async function getContactTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filterValue = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await contactModel.getContactTable(index, filterValue, user_id);
        res.status(200).json({ status: 1, message: 'ok', response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: 'failed from server', response: err })
    }
}

async function getContactData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await contactModel.getContactData(req.params.id, user_id);
        
        if (result.contact.contact_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: 'failed from server', response: err })
    }
}

async function deleteContact(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await contactModel.deleteContact(req.params.id, user_id)
        res.status(200).json({ status: 1, message: 'deleted successfully' })
    } catch (err) {
        res.status(500).json({ status: 0, message: 'failed from server', response: err })
    }
}

async function createContactData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: ContactType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.contact.contact_code_id || !body.contact.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await contactModel.createContactData(body, user_id)
        res.status(201).json({ status: 1, message: 'created succesfully' })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateContactData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: ContactType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.contact.contact_code_id || !body.contact.value) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await contactModel.updateContactData(req.params.id, body, user_id)
        res.status(200).json({ status: 1, message: 'updated succesfully' })
    } catch (err) {
        duplicateError(err, next);
    }
}

export default { getContactTable, getContactData, deleteContact, createContactData, updateContactData }