export function seperateName(fullname: string) {
    let fullnameArray = fullname.trim().split(" ");
    let firstname = fullnameArray[0];
    fullnameArray.shift();
    let lastname = fullnameArray.join(" ")

    return {
        firstname: firstname,
        lastname: lastname
    }
}