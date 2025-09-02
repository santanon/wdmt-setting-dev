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
exports.getProfileBySuperAdmin = exports.deleteProfileData = exports.updateProfileData = exports.createProfileData = exports.getProfileData = exports.getProfileName = exports.getProfileTable = void 0;
const sql = require('mssql');
function getProfileTable(transaction, index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_name', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @profileTable IdType
            INSERT INTO @profileTable
            EXEC sp_filterProfile @profile_name = @profile_name, @user_id = @user_id

            SELECT COUNT(*) AS count_data FROM @profileTable
            EXEC sp_formatProfileTable @profileTable = @profileTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getProfileTable = getProfileTable;
function getProfileName(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id
                        
            SELECT 
                profile_id,
                profile_name
            FROM Profile
            WHERE active = 1 AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable))
            ORDER BY profile_name
        `);
    });
}
exports.getProfileName = getProfileName;
function getProfileData(transaction, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .query(`
            SELECT 
                profile_id,
                profile_name,
                featureJson,
                specificFleetVisible
            FROM Profile
            WHERE profile_id = @profile_id AND active = 1

            DECLARE @fleetTable IdType
            INSERT INTO @fleetTable
            EXEC sp_filterFleet @fleet_name = '%', @customer_id = NULL, @vehicle_id = NULL, @profile_id = @profile_id
            EXEC sp_formatFleetTable @fleetTable = @fleetTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getProfileData = getProfileData;
function createProfileData(transaction, body, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_name', sql.NVARCHAR, body.profile_name.trim())
            .input('featureJson', sql.NVARCHAR, JSON.stringify(body.featureJson))
            .input('specificFleetVisible', sql.BIT, body.specificFleetVisible)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_profile @profile_name = @profile_name, @featureJson = @featureJson, @specificFleetVisible = @specificFleetVisible, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createProfileData = createProfileData;
function updateProfileData(transaction, profile_id, body, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .input('profile_name', sql.NVARCHAR, body.profile_name.trim())
            .input('featureJson', sql.NVARCHAR, JSON.stringify(body.featureJson))
            .input('specificFleetVisible', sql.BIT, body.specificFleetVisible)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_profile @profile_id = @profile_id, @profile_name = @profile_name, @featureJson = @featureJson, @specificFleetVisible = @specificFleetVisible,  
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateProfileData = updateProfileData;
function deleteProfileData(transaction, profile_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_profile @profile_id = @profile_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteProfileData = deleteProfileData;
function getProfileBySuperAdmin(transaction) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            SELECT profile_id
            FROM UserAccount
            WHERE create_by IS NULL
            GROUP BY profile_id
        `);
    });
}
exports.getProfileBySuperAdmin = getProfileBySuperAdmin;
