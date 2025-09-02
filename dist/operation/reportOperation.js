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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectOilReportScript = void 0;
const mssql_1 = __importDefault(require("mssql"));
const selectOilReportScript = (transaction, id, start_time, end_time, lang) => __awaiter(void 0, void 0, void 0, function* () {
    return yield transaction
        .request()
        .input("veh_id", mssql_1.default.Int, id)
        .input("start_time", mssql_1.default.NVarChar, start_time)
        .input("end_time", mssql_1.default.NVarChar, end_time)
        .input("lang", mssql_1.default.VarChar, lang)
        .query("EXEC WDMT_MasterData..sp_select_oil_report @veh_id, @start_time, @end_time, @lang");
});
exports.selectOilReportScript = selectOilReportScript;
