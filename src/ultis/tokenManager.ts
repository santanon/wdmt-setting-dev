const bcrypt = require("bcrypt")

class TokenManager {

    static async getHashedPassword(payload: any) {
        const hashedPassword = await bcrypt.hash(payload, 10);
        return hashedPassword;
    }
    
    static async comparePassword(plainPassword: string, hashedPassword: string) {
        const match = await bcrypt.compare(plainPassword, hashedPassword);
        return match
    }
}

module.exports = TokenManager;