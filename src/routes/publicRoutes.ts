import express, { Router, Request, Response } from "express";
import customerModel from "../model/customerModel";

const router: Router = express.Router();

router.get("/public", (req: Request, res: Response) => {
    res.status(200).json({ status: 1, message: "This route does not require JWT. (by-pass authorization)", response: null });
});

router.get("/public/connect-db", async (req: Request, res: Response) => {
    const result = await customerModel.getCustomerTable(1, "", 1, true);

    res.status(200).json({ status: 1, message: "ok", response: result });
});

export default router;