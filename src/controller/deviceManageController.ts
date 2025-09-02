import { NextFunction, Request, Response } from "express";
import deviceManageModel from "../model/deviceManageModel";
import { duplicateError } from '../middleware/handleError';
import { CustomRequest } from "../interfaces/express";
import { Device } from "../interfaces/deviceManage";
import { fillMessage } from "../ultis/validationText";
import axios from "axios";
async function getDeviceManageTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";

        const result = await deviceManageModel.getDeviceManageTable(index, filter)
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function callJasperCommand(req: CustomRequest, res: Response) {
  try {
    const { iccid, messageText } = req.body;

    if (!iccid || !messageText) {
      return res.status(400).json({
        status: 0,
        message: "Iccid and messageText are required"
      });
    }

    const auth = "S3JhdDBzSmFzcGVyOmI2NTM4YTA5LTMwOTQtNDQ0YS04YzkzLTkyM2MwYmY3MGE0Nw==";

    const response = await axios.post(
      `https://restapi7.jasper.com/rws/api/v1/devices/${iccid}/smsMessages`,
      { messageText: messageText },
      {
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json({ 
      status: 1, 
      message: "Command sent successfully", 
      response: response.data 
    });
  } catch (err: any) {
    console.error("Jasper API Error:", err);
    res.status(500).json({ 
      status: 0, 
      message: "Failed to send command", 
      response: err.response?.data || err.message 
    });
  }
}

export default {
    getDeviceManageTable,
    callJasperCommand
}