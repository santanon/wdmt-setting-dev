import { NextFunction, Request, Response } from "express";
import customerModel from "../model/customerModel";
import { duplicateError } from "../middleware/handleError";
import { CustomRequest } from "../interfaces/express";
import { CustomerType } from "../interfaces/customer";
import { fillMessage } from "../ultis/validationText";

async function getCustomerTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : (req.query.page as string);
        const index = 10 * (parseInt(page) - 1) + 1;
        const filter = req.query.filter !== undefined ? (req.query.filter as string) : "";
        const rentalQuery = req.query.rental !== undefined ? req.query.rental as string : '0';
        const rental: boolean = rentalQuery.toLowerCase() === "true" ? true : !!parseInt(req.query.rental as string)
        let { user_id, profile_id } = req.payload;

        const result = await customerModel.getCustomerTable(index, filter, user_id, rental);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function getCustomerName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await customerModel.getCustomerName(user_id);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function getCustomerCheck(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let customer_name = req.query.customer_name as string || "";

        await customerModel.getCustomerCheck(customer_name);
        res.status(200).json({ status: 1, message: "ok" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function getCustomerOwnerFleet(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let result = await customerModel.getCustomerOwnerFleet(req.params.fleet_id);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function getCustomerOwnerUser(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let result = await customerModel.getCustomerOwnerUser(req.params.user_id);
        res.status(200).json({ status: 1, memssage: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function getCustomerData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await customerModel.getCustomerData(req.params.id, user_id);
        
        if (result.customer.customer_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function deleteCustomer(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await customerModel.deleteCustomer(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully" });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function createCustomerData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: CustomerType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.customer.customer_name || !body.customer.sales_type_code_id || !body.customer.customer_type_code_id || !body.customer.tin) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await customerModel.createCustomerData(body, files, user_id);
        res.status(201).json({ status: 1, message: "created successfully" });
    } catch (err: any) {
        duplicateError(err, next);
    }
}

async function updateCustomerData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const id = req.params.id;
        const body: CustomerType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.customer.customer_name || !body.customer.sales_type_code_id || !body.customer.customer_type_code_id || !body.customer.tin) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await customerModel.updateCustomerData(id, body, files, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        duplicateError(err, next);
    }
}

export default {
    getCustomerTable,
    getCustomerName,
    getCustomerCheck,
    getCustomerOwnerFleet,
    getCustomerOwnerUser,
    getCustomerData,
    deleteCustomer,
    createCustomerData,
    updateCustomerData,
};
