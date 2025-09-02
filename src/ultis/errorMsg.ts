export function errorMsg(statusCode: number | null = null, msgEn: string | null = null, msgTh: string | null = null, msgCn: string | null = null, errorSystem: any = null) {
    let result = {
        statusCode: statusCode ? statusCode : 500,
        error: {
            status: statusCode === 403 ? 2 : 0,
            message: {
                en: msgEn ? msgEn : String(errorSystem),
                th: msgTh ? msgTh : "",
                cn: msgCn ? msgCn : "",
            },
        }
    }

    return result;
}