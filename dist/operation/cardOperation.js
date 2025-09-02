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
exports.deleteCard = exports.updateCard = exports.createCardNew = exports.getCardData = exports.getCardTable = void 0;
const sql = require('mssql');
function getCardTable(transaction, index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('value', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @cardTable IdType
            INSERT @cardTable
            EXEC sp_filterCard @value = @value, @person_id = NULL, @user_id = @user_id
    
            SELECT COUNT(*) AS count_data FROM @cardTable
            EXEC sp_formatCardTable @cardTable = @cardTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getCardTable = getCardTable;
function getCardData(transaction, card_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('card_id', sql.INT, card_id)
            .query(`
            SELECT 
                C.card_id, 
                C.value, 
                C.card_code_id, 
                COALESCE(M.value, '') AS card_type,
                RTRIM(COALESCE(P.firstname + ' ', '') + COALESCE(P.lastname + ' ', '') + COALESCE('(' + P.nickname + ')', '-')) AS owner_name,
                'บุคคล' AS owner_type,
                C.person_id
            FROM Card C
            LEFT JOIN Person P
            ON C.person_id = p.person_id
            LEFT JOIN MasterCode M
            ON C.card_code_id = M.code_id
            WHERE C.card_id = @card_id AND C.active = 1
        `);
    });
}
exports.getCardData = getCardData;
function createCardNew(transaction, card, person_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('card_code_id', sql.INT, card.card_code_id)
            .input('value', sql.NVARCHAR, card.value ? card.value.trim() : null)
            .input('person_id', sql.INT, person_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
        EXEC sp_insert_card @card_code_id = @card_code_id, @value = @value, @person_id = @person_id,
            @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.createCardNew = createCardNew;
function updateCard(transaction, card_id, card, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('card_id', sql.INT, card_id)
            .input('card_code_id', sql.INT, card.card_code_id)
            .input('value', sql.NVARCHAR, card.value ? card.value.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_card @card_id = @card_id, @card_code_id = @card_code_id, 
                @value = @value, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateCard = updateCard;
function deleteCard(transaction, card_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('card_id', sql.INT, card_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_card @card_id = @card_id, @action_by = @action_by, @action_date = @action_date    
        `);
    });
}
exports.deleteCard = deleteCard;
