"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientResponse = void 0;
const clientResponse = (status, message, response) => {
    return {
        status: status,
        message: message,
        response: response,
    };
};
exports.clientResponse = clientResponse;
