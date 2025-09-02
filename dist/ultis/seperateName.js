"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seperateName = void 0;
function seperateName(fullname) {
    let fullnameArray = fullname.trim().split(" ");
    let firstname = fullnameArray[0];
    fullnameArray.shift();
    let lastname = fullnameArray.join(" ");
    return {
        firstname: firstname,
        lastname: lastname
    };
}
exports.seperateName = seperateName;
