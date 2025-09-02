"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
const datetime_1 = require("../ultis/datetime");
const devConfig = require("../config/dbconfig");
const sql = require("mssql");
const operation = __importStar(require("../operation/index"));
function getProfileTable(index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getProfileTable(pool, index, filter, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                profile: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getProfileName(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getProfileName(pool, user_id);
            return {
                profiles: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getProfileData(profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getProfileData(pool, profile_id);
            return {
                profile: result.recordsets[0][0],
                fleet: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function createProfileData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let profileResult = yield operation.createProfileData(transaction, body.profile, user_id, datetime);
            let profile_id = profileResult.recordset[0].profile_id;
            // for (const fleet of body.fleetExist) {
            //     await operation.linkProfileFleetFeature(transaction, profile_id, fleet, user_id, datetime)
            // }
            for (const fleet of body.fleetExist) {
                yield operation.linkProfileFleet(transaction, profile_id, fleet, user_id, datetime);
            }
            // for (const feature of body.featureExist) {
            //     await operation.linkProfileFeature(transaction, profile_id, feature, user_id, datetime)
            // }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateProfileData(profile_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateProfileData(transaction, profile_id, body.profile, user_id, datetime);
            for (const fleet of body.fleetDelete) {
                yield operation.unlinkProfileFleet(transaction, profile_id, fleet, user_id, datetime);
            }
            for (const fleet of body.fleetExist) {
                yield operation.linkProfileFleet(transaction, profile_id, fleet, user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function deleteProfileData(profile_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteProfileData(transaction, profile_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
exports.default = { getProfileTable, getProfileName, getProfileData, createProfileData, updateProfileData, deleteProfileData };
