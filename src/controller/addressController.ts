import { NextFunction, Request, Response } from 'express';
import addressModel from '../model/addressModel';
import { duplicateError } from '../middleware/handleError';
import { CustomRequest } from "../interfaces/express";
import { AddressType } from '../interfaces/address';
import { fillMessage } from '../ultis/validationText';

async function getAddressTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filterLocation = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await addressModel.getAddressTable(index, filterLocation, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getAddressLocation(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await addressModel.getAddressLocation(user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getAddressData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await addressModel.getAddressData(req.params.id, user_id)

        if (result.address.address_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createAddressData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: AddressType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.address.sub_district || !body.address.district || !body.address.province || !body.address.postal_code) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await addressModel.createAddressData(body, files, user_id)
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateAddressData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: AddressType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.address.sub_district || !body.address.district || !body.address.province || !body.address.postal_code) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await addressModel.updateAddressData(req.params.id, body, files, user_id)
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function deleteAddress(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await addressModel.deleteAddress(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getAddressProvince(req: CustomRequest, res: Response) {
    try {
        const result = await addressModel.getAddressProvince();
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getAddressDistrict(req: CustomRequest, res: Response) {
    try {
        const province = req.query.province !== undefined ? req.query.province as string : "%";
        const result = await addressModel.getAddressDistrict(province);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getAddressSubDistrict(req: CustomRequest, res: Response) {
    try {
        const province = req.query.province !== undefined ? req.query.province as string : "%";
        const district = req.query.district !== undefined ? req.query.district as string : "%";
        const result = await addressModel.getAddressSubDistrict(province, district);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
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
