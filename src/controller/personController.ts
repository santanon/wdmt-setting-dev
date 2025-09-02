import { NextFunction, Request, Response } from "express";
import personModel from "../model/personModel";
import { duplicateError } from "../middleware/handleError";
import { errorMsg } from "../ultis/errorMsg";
import { PersonType } from "../interfaces/person";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";

async function getPersonTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";
        const role = req.query.role !== undefined ? req.query.role as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await personModel.getPersonTable(index, filter, role, user_id, profile_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getDriverFleet(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const vehicle_id = req.params.vehicle_id;
        const filter = (req.query.filter as string) || "";

        if (!parseInt(vehicle_id)) {
            let error = errorMsg(404, "Incorrect vehicle_id", "รหัสยานยนต์ไม่ถูกต้อง", "");
            throw error;
        }

        const result = await personModel.getDriverFleet(vehicle_id, filter);
        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        next(err);
    }
}

async function getDriverByFleetId(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let result = await personModel.getDriverByFleetId(req.params.fleet_id);

        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getPersonName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        let fleet_id = req.query.fleet_id as string || null;
        const role = req.query.role !== undefined ? req.query.role as string : "";

        const result = await personModel.getPersonName(role, fleet_id, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getPersonCheck(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let firstname = (req.query.firstname as string) || "";
        let lastname = (req.query.lastname as string) || "";

        await personModel.getPersonCheck(firstname, lastname);
        res.status(200).json({ status: 1, message: "ok" });
    } catch (err) {
        duplicateError(err, next);
    }
}

async function getPersonData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await personModel.getPersonData(req.params.id, user_id);

        if (result.person.person_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function daletePerson(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let { user_id, profile_id } = req.payload;

        await personModel.deletePerson(req.params.id, user_id)
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function createPersonData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: PersonType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.person.title_code_id || !body.person.firstname || !body.person.lastname) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await personModel.createPersonData(body, files, user_id)
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updatePersonDate(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: PersonType = JSON.parse(req.body.jsonData);
        const files = req.files || [];
        let { user_id, profile_id } = req.payload;

        if (!body.person.title_code_id || !body.person.firstname || !body.person.lastname) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await personModel.updatePersonDate(req.params.id, body, files, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function personManageSearch(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let search = req.query.search ? req.query.search as string : "";
        let { user_id, profile_id } = req.payload;

        let result = await personModel.personManageSearch(search, user_id);

        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function personManageMove(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await personModel.personManageMove(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function personManageCopy(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await personModel.personManageCopy(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err });
    }
}

async function personManageRemove(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await personModel.personManageRemove(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        duplicateError(err, next);
    }
}

export default {
    getPersonTable,
    getDriverFleet,
    getDriverByFleetId,
    getPersonName,
    getPersonCheck,
    getPersonData,
    daletePerson,
    createPersonData,
    updatePersonDate,
    personManageSearch,
    personManageMove,
    personManageCopy, 
    personManageRemove,
};
