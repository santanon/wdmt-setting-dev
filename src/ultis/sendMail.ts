const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.Gmail,
        pass: process.env.APP_PASSWORD_MAIL
    }
});

async function sendMailCreateUser(to: string, username: string, password: string, profile_name: string) {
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
        let info = await transporter.sendMail(mailOptions);
        return {status: true, error: ''};
    } catch (error) {
        return {status: false, error: String(error)};
    }
}

async function sendMailForgetPassword(to: string, password: string) {
    let mailOptions = {
        from: 'wondermatics.th@gmail.com',
        to: to,
        subject: "รหัสผ่านของคุณ",
        html: `
            <html>
                <div style="color: #000;line-height: 1;">
                    <p>เรียนลูกค้าวันเดอมาติกส์</p>
                    <p>จากที่ได้มีการร้องขอรหัสผ่าน</p>
                    <p>รหัสผ่านของคุณคือ: <b>${password}</b></p>
                    <p>กรุณาเปลี่ยนรหัสผ่านหลังจากเข้าสู่ระบบ</p>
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
        let info = await transporter.sendMail(mailOptions);
        return {status: true, error: ''};
    } catch (error) {
        return {status: false, error: String(error)};
    }
}

async function sendMailResetLink(to: string, resetLink: string) {
    let mailOptions = {
        from: 'wondermatics.th@gmail.com',
        to: to,
        subject: "ลิ้งสำหรับรีเซ็ตรหัสผ่าน",
        html: `
            <html>
                <div style="color: #000;line-height: 1;">
                    <p>เรียนลูกค้าวันเดอมาติกส์</p>
                    <p>เราได้รับคำร้องขอเพื่อรีเซ็ตรหัสผ่านของคุณ กรณีลืมรหัสผ่านกรุณาคลิ๊ก <a href="${resetLink}"> Link </a> นี้เพื่อตั้งรหัสผ่านใหม่</p>
                    <p>ลิงก์ข้างต้นนี้จะหมดอายุในอีก 15 นาทีหลังจากนั้นไปแล้วคุณจะต้องส่งคำขอเพื่อรีเซตรหัสผ่านของคุณใหม่</p>
                    <br/>
                    <p>หากท่านไม่ได้ทำการร้องขอรีเซ็ตรหัสผ่านใหม่กรุณาเพิกเฉยต่ออีเมลฉบับนี้</p>
                    <p><b>หมายเหตุ : อีเมลฉบับนี้เป็นการแจ้งจากระบบอัตโนมัติ กรุณาอย่าตอบกลับ</b></p>
                    <br/>
                    <p>ขอบคุณ</p>
                    <p>ทีมงาน Wondermatics</p>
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
        let info = await transporter.sendMail(mailOptions);
        return {status: true, error: ''};
    } catch (error) {
        return {status: false, error: String(error)};
    }
}


module.exports = { sendMailCreateUser, sendMailForgetPassword, sendMailResetLink };