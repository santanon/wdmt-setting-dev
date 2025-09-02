import { NextFunction, Request, Response } from "express";
import fleetModel from "../model/fleetModel";
import { duplicateError } from '../middleware/handleError';
import { FleetType } from "../interfaces/fleet";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";
import { restructFleet, sumVehicleCount } from "../ultis/restructFleet";
import { filterFleet } from "../ultis/filterFleet";

async function getFleetTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        let filter = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        let result = await fleetModel.getFleetTable('', user_id);

        let fleetTree = restructFleet(result[0], result[1]);
        fleetTree = filterFleet(fleetTree, filter);
        if (index >= 1) {
            fleetTree = fleetTree.slice(index - 1, index + 9);
        }
        let count_data = result[0].filter((e: any) => e.parent_fleet_id === null).length;
        result = { count_data: count_data, fleet: fleetTree };

        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) })
    }
}

async function getFleetTree(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        let result = await fleetModel.getFleetTree(user_id);

        let fleetTree = restructFleet(result[0], result[1]);
        result = { fleets: fleetTree };

        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) })
    }
}

async function getFleetName(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        const result = await fleetModel.getFleetName(user_id)

        sumVehicleCount(result.fleets);

        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) })
    }
}

async function getFleetData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await fleetModel.getFleetData(req.params.id, user_id);

        if (result.fleet.fleet_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) })
    }
}

async function deleteFleet(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await fleetModel.deleteFleet(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        res.status(500).json({ status: 0, meesage: "failed from serverss", response: String(err) })
    }
}

async function createFleetData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: FleetType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.fleet.fleet_name) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await fleetModel.createFleetData(body, user_id);
        res.status(201).json({ status: 1, message: "created successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateFleetData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        const body: FleetType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.fleet.fleet_name) {
            res.status(500).json(fillMessage)
            return 0;
        } else if (body.fleet.fleet_id === body.fleet.parent_fleet_id) {
            res.status(500).json({
                status: 500,
                message: {
                    en: "Cannot select a main vehicle group name that is the same as a vehicle group name.",
                    th: "ไม่สามาถเลือกชื่อกลุ่มยานยนต์หลักซ้ำ กับชื่อกลุ่มยานยนต์ปัจจุบันได้",
                    cn: ""
                }
            })
            return 0;
        }

        await fleetModel.updateFleetData(req.params.id, body, user_id);
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function fleetManageSearch(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let search = req.query.search ? req.query.search as string : "";
        let { user_id, profile_id } = req.payload;

        let result = await fleetModel.fleetManageSearch(search, user_id);

        res.status(200).json({ status: 1, message: "ok", response: result });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
    }
}

async function fleetManageMove(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await fleetModel.fleetManageMove(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
    }
}

async function fleetManageCopy(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await fleetModel.fleetManageCopy(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
    }
}

async function fleetManageRemove(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        await fleetModel.fleetManageRemove(body, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
    }
}

export default { getFleetTable, getFleetTree, getFleetName, getFleetData, deleteFleet, createFleetData, updateFleetData, fleetManageSearch, fleetManageMove, fleetManageCopy, fleetManageRemove }