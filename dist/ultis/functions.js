"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.translate = void 0;
const translate = (lan, th, en, cn) => {
    switch (lan) {
        case "th":
            return th;
        case "en":
            return en;
        case "en":
            return cn;
        default:
            return "";
    }
};
exports.translate = translate;
