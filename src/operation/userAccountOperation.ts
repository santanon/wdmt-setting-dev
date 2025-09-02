const sql = require('mssql')
import { UserAccount } from "../interfaces/userAccount"

export async function getUserAccountTable(transaction: any, index: number, filter: string, user_id: string) {
    return await transaction.request()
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
        `)
}

export async function getUserAccountData(transaction: any, user_id: string, finder_user_id: string | number) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .input('finder_user_id', sql.INT, finder_user_id)
        .query(`
            DECLARE @accessible INT
            EXEC sp_access_userAccount @finder_user_id, @user_id, @accessible = @accessible OUTPUT
            
            IF @accessible = 1
            BEGIN
                SELECT
                    UA.user_id,
                    UA.username,
                    UA.user_type_code_id,
                    COALESCE(M_user_type.value, '') AS user_type,
                    UA.name,
                    UA.email,
                    UA.profile_id,
                    COALESCE(P.profile_name, '') AS profile_name,
                    UA.eta_code_id,
                    COALESCE(M_eta_code.value, '') AS eta_type
                FROM UserAccount UA
                LEFT JOIN MasterCode M_user_type
                ON UA.user_type_code_id = M_user_type.code_id
                LEFT JOIN Profile P
                ON UA.profile_id = P.profile_id
                LEFT JOIN MasterCode M_eta_code
                ON UA.eta_code_id = M_eta_code.code_id
                WHERE UA.user_id = @user_id AND UA.active = 1
            
                DECLARE @personTable IdType
                INSERT INTO @personTable
                SELECT person_id FROM UserAccount WHERE user_id = @user_id
                EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0
            
                DECLARE @customerTable IdType
                INSERT INTO @customerTable
                SELECT customer_id FROM UserAccount WHERE user_id = @user_id
                EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = 0, @lastIndex = 0
            END
        `)
}

export async function deleteUserAccount(transaction: any, user_id: string, action_by: number, datetime: object) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_userAccount @user_id = @user_id, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function createUserAccountNew(transaction: any, userAccount: UserAccount, person_id: string | number | null, customer_id: string | number | null, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('person_id', sql.INT, person_id)
        .input('customer_id', sql.INT, customer_id)
        .input('username', sql.NVARCHAR, userAccount.username ? userAccount.username.trim() : null)
        .input('password', sql.NVARCHAR, userAccount.password ? userAccount.password.trim() : null)
        .input('user_type_code_id', sql.INT, userAccount.user_type_code_id)
        .input('name', sql.NVARCHAR, userAccount.name ? userAccount.name.trim() : null)
        .input('email', sql.NVARCHAR, userAccount.email ? userAccount.email.trim() : null)
        .input('profile_id', sql.INT, userAccount.profile_id)
        .input('eta_code_id', sql.INT, userAccount.eta_code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_userAccount @person_id = @person_id, @username = @username, @password = @password,
                @user_type_code_id = @user_type_code_id, @name = @name, @email = @email, @profile_id = @profile_id, @eta_code_id = @eta_code_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateUserAccount(transaction: any, user_id: string | number, userAccount: UserAccount, person_id: string | number | null, customer_id: string | number | null, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .input('person_id', sql.INT, person_id)
        .input('name', sql.NVARCHAR, userAccount.name ? userAccount.name.trim() : null)
        .input('email', sql.NVARCHAR, userAccount.email ? userAccount.email.trim() : null)
        .input('profile_id', sql.INT, userAccount.profile_id)
        .input('eta_code_id', sql.INT, userAccount.eta_code_id)
        .input('customer_id', sql.INT, customer_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_userAccount @user_id = @user_id, @person_id = @person_id, 
                @name = @name, @email = @email, @profile_id = @profile_id, @eta_code_id = @eta_code_id, @customer_id = @customer_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function getUserAccountPassword(transaction: any, user_id: string) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .query(`
            SELECT user_id, password
            FROM UserAccount
            WHERE user_id = @user_id
        `)
}

export async function getPasswordByUsername(transaction: any, username: string, email: string) {
    return await transaction.request()
        .input('username', sql.NVARCHAR, username)
        .input('email', sql.NVARCHAR, email)
        .query(`
            SELECT user_id, username, password, email
            FROM UserPlainPassword
            WHERE username = @username AND email = @email
        `)
}
export async function UpdatePassword(transaction: any, hashed_password: string, password: string, token: string) {
    return await transaction.request()
        .input('reset_token', sql.NVARCHAR, token)
        .input('hashed_password', sql.NVARCHAR, hashed_password)
        .input('password', sql.NVARCHAR, password)
        .query(`
            EXEC sp_reset_user_password
                @reset_token = @reset_token,
                @hashed_password = @hashed_password,
                @password = @password
        `);
}


export async function saveResetToken(transaction: any, username: string, token: string) {
    return await transaction.request()
        .input('username', sql.NVARCHAR, username)
        .input('reset_token', sql.NVARCHAR, token)
        .query(`
            EXEC sp_save_reset_token
                @username = @username,
                @reset_token = @reset_token
        `);
}

export async function findUserByResetToken(pool: any, token: string) {
    return await pool.request()
        .input('reset_token', sql.NVARCHAR, token)
        .query(`
            EXEC sp_find_user_by_reset_token
                @reset_token = @reset_token
        `);
}

export async function updateUserAccountPassword(transaction: any, user_id: string, hashed_password: string, action_by: string | number, action_date: object) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .input('hashed_password', sql.NVARCHAR, hashed_password)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, action_date)
        .query(`
            EXEC sp_update_userAccount_password
                @user_id = @user_id,
                @hashed_password = @hashed_password,
                @action_by = @action_by,
                @action_date = @action_date
        `)
}

export async function createPlainPassword(transaction: any, user_id: string, plain_password: string, action_by: string | number, action_date: object) {
    return await transaction.request()
        .input('user_id', sql.INT, user_id)
        .input('plain_password', sql.NVARCHAR, plain_password)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, action_date)
        .query(`
            EXEC sp_insert_plainPassword
                @user_id = @user_id,
                @plain_password = @plain_password,
                @action_by = @action_by,
                @action_date = @action_date
        `)
}

export async function verifyPermission(transaction: any, permission_id: string, profile_id: string | number) {
    return await transaction.request()
        .input('permission_id', sql.NVARCHAR, "%" + permission_id + "%")
        .input('profile_id', sql.INT, profile_id)
        .query(`
            SELECT
                CASE
                    WHEN EXISTS (SELECT 1 FROM Profile WHERE profile_id = @profile_id AND featureJson LIKE @permission_id) THEN 1
                    ELSE 0
                END AS verify;
        `)
}