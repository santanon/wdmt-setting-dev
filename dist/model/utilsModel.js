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
exports.selectFleetAndDriverName = void 0;
const mssql_1 = __importDefault(require("mssql"));
const devConfig = require("../config/dbconfig");
const selectFleetAndDriverName = (vehId, lang, profile_id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const pool = yield mssql_1.default.connect(devConfig);
        const result = yield pool
            .request()
            .input("vehId", mssql_1.default.Int, vehId)
            .input("profileId", mssql_1.default.Int, profile_id).query(`
            SELECT 
            ISNULL(STUFF((SELECT ', ' + f.fleet_desc
                        FROM ZebraDB..fleet f
                        INNER JOIN ZebraDB..fleet_vehicle fv ON f.fleet_id = fv.fleet_id AND fv.veh_id = @vehId
						INNER JOIN WDMT_MasterData..Fleet wf ON f.fleet_id = wf.ref_fleet_id AND wf.active = 1
						INNER JOIN WDMT_MasterData..Profile_Fleet pf ON pf.fleet_id = wf.fleet_id AND profile_id = @profileId
                        FOR XML PATH('')), 1, 2, ' '), '') fleetName,

            ISNULL(STUFF((SELECT ', ' + s.name
                    FROM ZebraDB..veh_drv vd
                    INNER JOIN ZebraDB..staff s ON vd.driver_id = s.user_id AND vd.veh_id = @vehId
                    FOR XML PATH('')), 1, 2, ' '), '') driverName,

            ISNULL((SELECT ${lang == "th" ? "thdesc" : "endesc"} FROM ZebraDB..vehicle v
            INNER JOIN ZebraDB..Parameter_D pd ON v.province = pd.prmcde AND v.veh_id = @vehId), '') Province`);
        return result.recordset[0];
    }
    catch (err) {
        throw err;
    }
});
exports.selectFleetAndDriverName = selectFleetAndDriverName;
