import { NextFunction, Request, Response } from "express";
import userAccountModel from "../model/userAccountModel";
const TokenManager = require("../ultis/tokenManager")
import { duplicateError } from "../middleware/handleError";
import { UserAccountType } from "../interfaces/userAccount";
import { CustomRequest } from "../interfaces/express";
import { fillMessage } from "../ultis/validationText";
import { errorMsg } from "../ultis/errorMsg";
import crypto from 'crypto';

const { sendMailCreateUser, sendMailForgetPassword, sendMailResetLink } = require('../ultis/sendMail');

async function getUserAccountTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";
        let { user_id, profile_id } = req.payload;

        const result = await userAccountModel.getUserAccountTable(index, filter, user_id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getUserAccountData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await userAccountModel.getUserAccountData(req.params.id, user_id);

        if (result.userAccount.user_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function deleteUserAccountData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await userAccountModel.deleteUserAccountData(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted successfully" })
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createUserAccountData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: UserAccountType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if (!body.userAccount.username || !body.userAccount.password || !body.userAccount.name || !body.userAccount.profile_id || !body.userAccount.user_type_code_id) {
            res.status(500).json(fillMessage)
            return 0;
        }

        let plain_password = body.userAccount.password;
        let hashedPassword = await TokenManager.getHashedPassword(body.userAccount.password);
        body.userAccount.password = hashedPassword;
        body.userAccount.plain_password = plain_password;

        await userAccountModel.createUserAccountData(body, user_id)

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(body.userAccount.email)) {
            const emailSent = await sendMailCreateUser(body.userAccount.email, body.userAccount.username, plain_password, body.userAccount.profile_name);
            if (emailSent.status) {
                res.status(201).json({ status: 1, message: "created and email was sent successfully" })
            } else {
                res.status(201).json({ status: 1, message: `created successfully but email sent failed because ${emailSent.error}` })
            }
        } else {
            res.status(201).json({ status: 1, message: "created successfully but email was not sent" })
        }
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateUserAccountData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: UserAccountType = JSON.parse(req.body.jsonData)
        let { user_id, profile_id } = req.payload;

        if (!body.userAccount.username || !body.userAccount.name || !body.userAccount.profile_id || !body.userAccount.user_type_code_id) {
            res.status(500).json(fillMessage)
            return 0;
        }

        let plain_password = body.userAccount.password;
        let hashedPassword = await TokenManager.getHashedPassword(body.userAccount.password);
        body.userAccount.password = hashedPassword;
        body.userAccount.plain_password = plain_password;

        await userAccountModel.updateUserAccount(req.params.id, body, user_id)
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        duplicateError(err, next);
    }
}

async function updateUserAccountPassword(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        if (user_id !== 1) {
            let error = errorMsg(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
            throw error;
        } else if (!body.old_password || !body.new_password) {
            let error = errorMsg(400, "Bad Request", "พารามิเตอร์ที่ส่งมาไม่ครบหรือไม่ถูกต้อง", "");
            throw error;
        }

        let foundUser = await userAccountModel.getAccountPassword(req.params.id);
        if (!foundUser) {
            let error = errorMsg(404, "Not Found", "ระบบไม่พบข้อมูลที่ถูกร้องขอ", "");
            throw error;
        }

        let match = await TokenManager.comparePassword(body.old_password, foundUser.password);
        if (!match) {
            let error = errorMsg(400, "Incorrect Old Password", "รหัสผ่านเดิมไม่ถูกต้อง", "");
            throw error;
        }

        let hashedPassword = await TokenManager.getHashedPassword(body.new_password);
        body.hashed_password = hashedPassword;

        await userAccountModel.updateUserAccountPassword(req.params.id, body.hashed_password, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        next(err);
    }
}

async function resetUserAccountPassword(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body = req.body;
        let { user_id, profile_id } = req.payload;

        let hashedPassword = await TokenManager.getHashedPassword(body.new_password);

        await userAccountModel.resetUserAccountPassword(user_id, body.new_password, hashedPassword, user_id);

        res.status(200).json({ status: 1, message: "updated successfully" });
    } catch (err) {
        next(err);
    }
}

async function getPasswordByUsername(req: CustomRequest, res: Response) {
    try {
        const { username, email } = req.body;
        const result = await userAccountModel.getPasswordByUser(username, email);
        const isMatch = !!(result && result.userAccount);

        if (isMatch) {
            const password = result.userAccount.password;
            const emailResult = await sendMailForgetPassword(email, password);
            if (emailResult.status) {
                res.status(200).json({ status: 1, match: true, message: "Password sent to email" });
            } else {
                res.status(500).json({ status: 0, match: true, message: "Failed to send email", error: emailResult.error });
            }
        } else {
            res.status(200).json({ status: 1, match: false });
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: 0, match: false, message: "failed from server", response: err });
    }
}

async function requestResetPassword(req: CustomRequest, res: Response) {
    try {
        const { username, email } = req.body;
        const result = await userAccountModel.getPasswordByUser(username, email);
        const user = result && result.userAccount;
        if (!user) {
            return res.status(200).json({ status: 1, match: false });
        }

        const token = crypto.randomBytes(32).toString('hex');

        await userAccountModel.saveResetToken(user.username, token);

        // const resetLink = `http://localhost:3000/set-password/${token}`;
        const resetLink = `https://gps.wondermatics.co.th/set-password/${token}`;
        const emailResult = await sendMailResetLink(user.email, resetLink);

        if (emailResult.status) {
            res.status(200).json({ status: 1, match: true, message: "Reset link sent to email" });
        } else {
            res.status(500).json({ status: 0, match: true, message: "Failed to send email", error: emailResult.error });
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "Server error", error: String(err) });
    }
}

async function resetPasswordWithToken(req: CustomRequest, res: Response) {
    try {
        const { token, password } = req.body;

        const result = await userAccountModel.findUserByResetToken(token);
        if (!result) {
            return res.status(400).json({ status: 0, message: "Invalid or expired token" });
        }

        const hashedPassword = await TokenManager.getHashedPassword(password);

        await userAccountModel.UpdateUserPassword(hashedPassword, password, token);

        res.status(200).json({ status: 1, message: "Password updated" });
    } catch (err) {
        res.status(500).json({ status: 0, message: "Server error", error: String(err) });
    }
}


export default {
    getUserAccountTable,
    getUserAccountData,
    deleteUserAccountData,
    createUserAccountData,
    updateUserAccountData,
    updateUserAccountPassword,
    resetUserAccountPassword,
    getPasswordByUsername,
    requestResetPassword,
    resetPasswordWithToken,
}