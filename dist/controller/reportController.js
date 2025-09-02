"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = exports.getOilReportBuffer = exports.getOilReport = void 0;
const reportModel_1 = require("../model/reportModel");
const reportModel_2 = require("../model/reportModel");
const returnResponse_1 = require("../ultis/returnResponse");
const utilsModel_1 = require("../model/utilsModel");
const mssql_1 = require("mssql");
const getOilReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const body = req.body;
        const veh_id = body.vehId;
        const start_time = body.startDate;
        const end_time = body.endDate;
        const lang = body.lang;
        const data = yield (0, reportModel_1.selectOilReport)(veh_id, start_time, end_time, lang);
        return res
            .status(200)
            .json((0, returnResponse_1.clientResponse)(200, "Selected Successfully", { oil_data: data }));
    }
    catch (err) {
        return res
            .status(500)
            .json((0, returnResponse_1.clientResponse)(500, err.message, err instanceof mssql_1.MSSQLError ? err.originalError : {}));
    }
});
exports.getOilReport = getOilReport;
const getOilReportBuffer = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const body = req.body;
        const images = body.images;
        const lang = body.lang;
        const fuelConsumption = body.fuelConsumption;
        const licensePlateList = body.licensePlateList;
        const reportTitle = body.reportTitle;
        const headers = body.headers;
        const bodyKey = body.bodyKey;
        const totalPrice = body.totalPrice;
        const totalLiter = body.totalLiter;
        const { profile_id } = req.payload;
        const data = body.data;
        const vehId = body.vehId;
        const buffer = yield (0, reportModel_2.dataToBuffer)(data, vehId, reportTitle, licensePlateList, headers, bodyKey, images, lang, profile_id, fuelConsumption, totalLiter, totalPrice);
        return res
            .status(200)
            .json((0, returnResponse_1.clientResponse)(200, "Created Excel Buffer Successfully", buffer));
    }
    catch (err) {
        return res
            .status(500)
            .json((0, returnResponse_1.clientResponse)(500, err.message, {}));
    }
});
exports.getOilReportBuffer = getOilReportBuffer;
const getAdditionalData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const vehId = Number(req.params.vehId);
        const lang = req.params.lang;
        const { profile_id } = req.payload;
        if (!vehId || !lang)
            return res
                .status(500)
                .json((0, returnResponse_1.clientResponse)(400, "Missed some parameters", ""));
        const result = yield (0, utilsModel_1.selectFleetAndDriverName)(vehId, lang, profile_id);
        return res
            .status(200)
            .json((0, returnResponse_1.clientResponse)(200, "Selected Successfully", result));
    }
    catch (err) {
        return res
            .status(500)
            .json((0, returnResponse_1.clientResponse)(500, err.message, {}));
    }
});
exports.getAdditionalData = getAdditionalData;
