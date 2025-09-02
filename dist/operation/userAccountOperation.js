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
exports.verifyPermission = exports.updateUserAccountPassword = exports.getUserAccountPassword = exports.updateUserAccount = exports.createUserAccountNew = exports.deleteUserAccount = exports.getUserAccountData = exports.getUserAccountTable = void 0;
const sql = require('mssql');
function getUserAccountTable(transaction, index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .input('fullname', sql.NVARCHAR, '%' + filter.trim() + '%')
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .query(`
            DECLARE @userAccountTable IdType
            INSERT @userAccountTable
            EXEC sp_filterUserAccount @user_id = @user_id, @fullname = @fullname
            
            SELECT COUNT(*) AS count_data FROM @userAccountTable
            EXEC sp_formatUserAccountTable @userAccountTable = @userAccountTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getUserAccountTable = getUserAccountTable;
function getUserAccountData(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT
                UA.user_id,
                UA.username,
                UA.user_type_code_id,
                COALESCE(M_user_type.value, '') AS user_type,
                UA.name,
                UA.email,
                UA.profile_id,
                COALESCE(P.profile_name, '') AS profile_name
            FROM UserAccount UA
            LEFT JOIN MasterCode M_user_type
            ON UA.user_type_code_id = M_user_type.code_id
            LEFT JOIN Profile P
            ON UA.profile_id = P.profile_id
            WHERE UA.user_id = @user_id AND UA.active = 1

            DECLARE @personTable IdType
            INSERT INTO @personTable
            SELECT person_id FROM UserAccount WHERE user_id = @user_id
            EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @customerTable IdType
            INSERT INTO @customerTable
            SELECT customer_id FROM UserAccount WHERE user_id = @user_id
            EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getUserAccountData = getUserAccountData;
function deleteUserAccount(transaction, user_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_userAccount @user_id = @user_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteUserAccount = deleteUserAccount;
function createUserAccountNew(transaction, userAccount, person_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('customer_id', sql.INT, customer_id)
            .input('username', sql.NVARCHAR, userAccount.username ? userAccount.username.trim() : null)
            .input('password', sql.NVARCHAR, userAccount.password ? userAccount.password.trim() : null)
            .input('user_type_code_id', sql.INT, userAccount.user_type_code_id)
            .input('name', sql.NVARCHAR, userAccount.name ? userAccount.name.trim() : null)
            .input('email', sql.NVARCHAR, userAccount.email ? userAccount.email.trim() : null)
            .input('profile_id', sql.INT, userAccount.profile_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_userAccount @person_id = @person_id, @username = @username, @password = @password,
                @user_type_code_id = @user_type_code_id, @name = @name, @email = @email, @profile_id = @profile_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createUserAccountNew = createUserAccountNew;
function updateUserAccount(transaction, user_id, userAccount, person_id, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .input('person_id', sql.INT, person_id)
            .input('name', sql.NVARCHAR, userAccount.name ? userAccount.name.trim() : null)
            .input('email', sql.NVARCHAR, userAccount.email ? userAccount.email.trim() : null)
            .input('profile_id', sql.INT, userAccount.profile_id)
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_userAccount @user_id = @user_id, @person_id = @person_id, 
                @name = @name, @email = @email, @profile_id = @profile_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateUserAccount = updateUserAccount;
function getUserAccountPassword(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT user_id, password
            FROM UserAccount
            WHERE user_id = @user_id
        `);
    });
}
exports.getUserAccountPassword = getUserAccountPassword;
function updateUserAccountPassword(transaction, user_id, new_password, action_by, action_date) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .input('new_password', sql.NVARCHAR, new_password)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, action_date)
            .query(`
            UPDATE UserAccount
            SET password = @new_password
            WHERE user_id = @user_id

            INSERT INTO Log_UserAccount (user_id, username, password, user_type_code_id, name, email, person_id, profile_id, customer_id, create_by, active, action, action_by, action_date)
            SELECT user_id, username, @new_password, user_type_code_id, name, email, person_id, profile_id, customer_id, create_by, active, 'update', @action_by, @action_date
            FROM UserAccount
            WHERE user_id = @user_id
        `);
    });
}
exports.updateUserAccountPassword = updateUserAccountPassword;
function verifyPermission(transaction, permission_id, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('permission_id', sql.NVARCHAR, "%" + permission_id + "%")
            .input('profile_id', sql.INT, profile_id)
            .query(`
            SELECT
                CASE
                    WHEN EXISTS (SELECT 1 FROM Profile WHERE profile_id = @profile_id AND featureJson LIKE @permission_id) THEN 1
                    ELSE 0
                END AS verify;
        `);
    });
}
exports.verifyPermission = verifyPermission;
