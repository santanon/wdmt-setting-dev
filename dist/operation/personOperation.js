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
exports.personManageSearch = exports.findPersonByFullname = exports.updatePerson = exports.createPersonNew = exports.deletePerson = exports.getPersonData = exports.getPersonCheck = exports.getPersonName = exports.getDriverByFleetId = exports.getDriverFleet = exports.getPersonTable = void 0;
const sql = require('mssql');
const seperateName_1 = require("../ultis/seperateName");
function getPersonTable(transaction, index, filter, role, user_id, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('fullname', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('role', sql.NVARCHAR, role.trim())
            .input('user_id', sql.INT, user_id)
            .input('profile_id', sql.INT, profile_id)
            .query(`
            DECLARE @personTable IdType
            INSERT INTO @personTable
            EXEC sp_filterPerson @fullname = @fullname, @customer_id = NULL, @fleet_id = NULL, @vehicle_id = NULL, @user_id = @user_id, @checkRole = @role
            
            SELECT COUNT(*) AS count_data FROM @personTable
            EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getPersonTable = getPersonTable;
function getDriverFleet(transaction, vehicle_id, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('fullname', sql.NVARCHAR, "%" + filter.trim() + "%")
            .query(`
            DECLARE @personTable IdType
            INSERT INTO @personTable
            EXEC sp_filterDriverFleet @vehicle_id = @vehicle_id, @fullname = @fullname
            EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getDriverFleet = getDriverFleet;
function getDriverByFleetId(transaction, fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .query(`
            SELECT
                P.person_id, 
                RTRIM(COALESCE(P.firstname + ' ', '') + COALESCE(P.lastname + ' ', '') + COALESCE('(' + P.nickname + ')', '')) AS fullname
            FROM Person P
            LEFT JOIN Fleet_Person FP ON FP.person_id = P.person_id
            LEFT JOIN Person_Role PR ON PR.person_id = P.person_id
            WHERE PR.role_code_id = 19 AND FP.fleet_id = @fleet_id
            GROUP BY P.person_id, P.firstname, P.lastname, P.nickname
        `);
    });
}
exports.getDriverByFleetId = getDriverByFleetId;
function getPersonName(transaction, role, fleet_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('filter', sql.NVARCHAR(10), role.trim())
            .input('fleet_id', sql.INT, fleet_id)
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id
                                    
            SELECT 
                P.person_id, 
                P.fullname,
                COALESCE(CTmobile.mobile, '-') AS mobile, 
                COALESCE(CTemail.email, '-') AS email, 
                COALESCE(
                    STUFF ((
                        SELECT ', ' + M.value
                        FROM Person_Role PR
                        LEFT JOIN MasterCode M
                        ON PR.role_code_id = M.code_id
                        WHERE PR.person_id = P.person_id
                        FOR XML PATH('')
                    ), 1, 2, ''), '-'
                ) AS role
            FROM (
                SELECT
                    person_id, 
                    RTRIM(COALESCE(firstname + ' ', '') + COALESCE(lastname + ' ', '') + COALESCE('(' + nickname + ')', '')) AS fullname,
                    create_by
                FROM Person
            ) P
            LEFT JOIN Person_Role PR
            ON P.person_id = PR.person_id
            LEFT JOIN Fleet_Person FP
            ON FP.person_id = P.person_id
            LEFT JOIN (
                SELECT person_id, MAX(value) AS email
                FROM Contact
                WHERE contact_code_id = 3 AND active = 1
                GROUP BY person_id
            ) CTemail
            ON P.person_id = CTemail.person_id
            LEFT JOIN (
                SELECT person_id, MAX(value) AS mobile
                FROM Contact
                WHERE contact_code_id = 2 AND active = 1
                GROUP BY person_id
            ) CTmobile
            ON P.person_id = CTmobile.person_id
            WHERE 
                (@fleet_id IS NULL OR FP.fleet_id = @fleet_id) AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable)) AND 
                    (
                        (@filter = 'user' AND PR.role_code_id = 20) OR
                        (@filter = 'driver' AND PR.role_code_id = 19) OR
                        (@filter <> 'user' AND @filter <> 'driver')
                    )
            GROUP BY P.person_id, P.fullname, CTemail.email, CTmobile.mobile
            ORDER BY P.fullname
        `);
    });
}
exports.getPersonName = getPersonName;
function getPersonCheck(transaction, firstname, lastname) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstname', sql.NVARCHAR, firstname.trim())
            .input('lastname', sql.NVARCHAR, lastname.trim())
            .query(`
            IF EXISTS (
                SELECT 1
                FROM Person
                WHERE (firstname = @firstname OR @firstname = '') AND 
                    (lastname = @lastname OR @lastname = '')
            )
            BEGIN
                RAISERROR('Cannot insert duplicate fistname and lastname.', 16, 1);
            END
        `);
    });
}
exports.getPersonCheck = getPersonCheck;
function getPersonData(transaction, person_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT
                p.person_id as person_id,
                COALESCE(p.firstname, '') as firstname,
                COALESCE(p.lastname, '') as lastname,
                COALESCE(p.nickname, '') as nickname,
                m.code_id as title_code_id,
                COALESCE(m.value, '') as title_type,
                COALESCE(p.description, '') as description
            FROM Person p
            LEFT JOIN MasterCode m
            on p.title_code_id = m.code_id
            WHERE person_id = @person_id AND p.active = 1

            SELECT 
                role_code_id, 
                COALESCE(value, '') AS role_type
            FROM Person_Role PR
            LEFT JOIN MasterCode M
            ON PR.role_code_id = M.code_id
            WHERE person_id = @person_id
            
            DECLARE @customerTable IdType
            INSERT INTO @customerTable
            EXEC sp_filterCustomer @customer_name = '%', @fleet_id = NULL, @person_id = @person_id, @vehicle_id = NULL, @user_id = @user_id, @rental = 0
            EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @contactTable IdType
            INSERT INTO @contactTable
            EXEC sp_filterContact @value = '%', @customer_id = NULL, @person_id = @person_id, @user_id = @user_id
            EXEC sp_formatContactTable @contactTable = @contactTable, @firstIndex = 0, @lastIndex = 0
            
            DECLARE @addressTable IdType
            INSERT INTO @addressTable
            EXEC sp_filterAddress @location = '%', @customer_id = NULL, @person_id = @person_id, @user_id = @user_id
            EXEC sp_formatAddressTable @addressTable = @addressTable, @firstIndex = 0, @lastIndex =0

            DECLARE @documentTable IdType
            INSERT INTO @documentTable
            EXEC sp_filterDocument @document_name = '%', @customer_id = NULL, @person_id = @person_id, 
                @address_id = NULL, @vehicle_id = NULL, @user_id = @user_id
            EXEC sp_formatDocument @documentTable = @documentTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @cardTable IdType
            INSERT @cardTable
            EXEC sp_filterCard @value = '%', @person_id = @person_id, @user_id = @user_id
            EXEC sp_formatCardTable @cardTable = @cardTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getPersonData = getPersonData;
function deletePerson(transaction, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_person @person_id = @person_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deletePerson = deletePerson;
function createPersonNew(transaction, person, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstname', sql.NVARCHAR, person.firstname ? person.firstname.trim() : null)
            .input('lastname', sql.NVARCHAR, person.lastname ? person.lastname.trim() : null)
            .input('nickname', sql.NVARCHAR, person.nickname ? person.nickname.trim() : null)
            .input('title_code_id', sql.INT, person.title_code_id)
            .input('description', sql.NVARCHAR, person.description ? person.description.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_person @firstname = @firstname, @lastname = @lastname, @nickname = @nickname,
                @title_code_id = @title_code_id, @description = @description, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createPersonNew = createPersonNew;
function updatePerson(transaction, person_id, person, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('person_id', sql.INT, person_id)
            .input('firstname', sql.NVARCHAR, person.firstname ? person.firstname.trim() : null)
            .input('lastname', sql.NVARCHAR, person.lastname ? person.lastname.trim() : null)
            .input('nickname', sql.NVARCHAR, person.nickname ? person.nickname.trim() : null)
            .input('title_code_id', sql.INT, person.title_code_id)
            .input('description', sql.NVARCHAR, person.description ? person.description.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
                EXEC sp_update_person @person_id = @person_id, @firstname = @firstname, @lastname = @lastname, 
                    @nickname = @nickname, @title_code_id = @title_code_id, @description = @description, 
                    @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updatePerson = updatePerson;
function findPersonByFullname(transaction, fullname) {
    return __awaiter(this, void 0, void 0, function* () {
        let { firstname, lastname } = (0, seperateName_1.seperateName)(fullname);
        return yield transaction.request()
            .input('firstname', sql.NVARCHAR, firstname)
            .input('lastname', sql.NVARCHAR, lastname)
            .query(`
            SELECT *
            FROM Person
            WHERE firstname = @firstname AND lastname = @lastname AND active = 1
        `);
    });
}
exports.findPersonByFullname = findPersonByFullname;
function personManageSearch(transaction, search, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('search', sql.NVARCHAR, "%" + search + "%")
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @profile_id INT = (SELECT profile_id FROM UserAccount WHERE user_id = @user_id)

            SELECT 
                COALESCE(F.fleet_id, 0) AS fleet_id,
                COALESCE(F.fleet_name, '-') AS fleet_name, 
                COALESCE(P.person_id, 0) AS person_id, 
                COALESCE(P.fullname, '-') AS fullname
            FROM (
                SELECT
                    person_id, 
                    RTRIM(COALESCE(firstname + ' ', '') + COALESCE(lastname + ' ', '') + COALESCE('(' + nickname + ')', '')) AS fullname,
                    active
                FROM Person
            ) P
            LEFT JOIN Fleet_Person FP ON FP.person_id = P.person_id
            LEFT JOIN Fleet F ON F.fleet_id = FP.fleet_id
            LEFT JOIN Person_Role PR ON PR.person_id = P.person_id
            LEFT JOIN Profile_Fleet PF ON PF.fleet_id = F.fleet_id
            WHERE fullname LIKE @search AND P.person_id IS NOT NULL AND PF.profile_id = @profile_id
                AND F.fleet_id IS NOT NULL AND PR.role_code_id = 19 AND F.active = 1 AND P.active = 1
        `);
    });
}
exports.personManageSearch = personManageSearch;
