import { getDateTime } from "../ultis/datetime";
import { CardType } from "../interfaces/card";
const devConfig = require("../config/dbconfig")
const sql = require("mssql")

import * as operation from "../operation/index"

async function getCardTable(index: number, filter: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getCardTable(pool, index, filter, user_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            card: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getCardData(card_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getCardData(pool, card_id, user_id);

        return {
            card: result.recordsets[0] ? result.recordsets[0][0] : {},
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function deleteCardData(card_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteCard(transaction, card_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function createCardData(body: CardType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.createCardNew(transaction, body.card, body.card.person_id, user_id, datetime)

        await transaction.commit();

    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateCardData(card_id: string, body: CardType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();

        await transaction.begin();

        await operation.updateCard(transaction, card_id, body.card, user_id, datetime)

        await transaction.commit();

    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

export default { getCardTable, getCardData, deleteCardData, createCardData, updateCardData }