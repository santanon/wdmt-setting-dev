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
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL,
        pass: process.env.APP_PASSWORD
    }
});
function sendMailCreateUser(to, username, password, profile_name) {
    return __awaiter(this, void 0, void 0, function* () {
        let mailOptions = {
            from: 'wondermatics.th@gmail.com',
            to: to,
            subject: "ยินดีต้อนรับสู่เว็บไซต์ GPS WONDER MATICS",
            html: `
            <html>
                <div style="color: #000;">
                    <p>เรียนลูกค้าวันเดอมาติกส์</p>
                    <p style="padding-left: 32px;">คุณได้สร้างรหัสผ่าน สำหรับการติดตามรถดังนี้<br/>
                    <p>Username: <label style="font-weight: bold;">${username}</label></p>
                    <p>Password: <label style="font-weight: bold;">${password}</label></p>
                    <p>Profile name: <label style="font-weight: bold;">${profile_name}</label></p>
                    <p>กรุณาใส่รหัสผ่านของท่านตามลิงก์ <a href="https://gps.wondermatics.co.th/login">https://gps.wondermatics.co.th/login</a> เพื่อทำการเข้าสู่ระบบ </p>
                    <br/>
                    <hr>
                    <div style="font-size: 11px; line-height: 1.0;">
                        <p>บริษัท วันเดอ มาติกส์ จำกัด</p>
                        <p>ที่ตั้งบริษัท: 968 อาคารอื้อจือเหลียง ชั้น 5, ถนนพระราม 4, แขวงสีลม, เขตบางรัก, กรุงเทพฯ 10500</p>
                        <p>Facebook: wondermatics.gpstracking | Instagram: wondermatics.gpstracking | Website: www.wondermatics.co.th</p>
                    </div>
                </div>
            </html>
        `
        };
        try {
            let info = yield transporter.sendMail(mailOptions);
            return { status: true, error: '' };
        }
        catch (error) {
            return { status: false, error: String(error) };
        }
    });
}
module.exports = { sendMailCreateUser };
