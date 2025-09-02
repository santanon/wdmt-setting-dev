export interface Notification {
    fleet_id: number,
    evt_id: number,
    use_line: boolean,
    use_email: boolean,
    use_sms: boolean,
    use_sms_broadcast: boolean,
    bulk_sms_msg: string,
    group_id: number[],
    no_day: number[],
    start_time: any,
    stop_time: any,
    delay_time: number,
    zone_id: number,
    minimum_temp: number,
    maximum_temp: number,
}

export interface NotificationType {
    action_by: number,
    notification: Notification,
    vehicleExist: number[],
}