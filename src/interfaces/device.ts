export interface Device {
    veh_id: string,
    device_serial_id: number,
    create_date?: string,
    package_id?: number,
    device_config_type_code_id: number
}

export interface DeviceConfig {
    max_speed: number | null,
    idle_time: number | null,
    loop_time_engine_on_code_id: number | null,
    loop_time_engine_off_code_id: number | null,
    software_version_code_id: number | null,
    ip_address_code_id: number | null,
    gateway_port_code_id: number | null,
    sms_server_number_code_id: number | null,
    sms_message_center_code_id: number | null,
    sim_serial: string | null,
    mobile_number: string | null,
    sim_type_code_id: number | null,
    network: string | null,
    username: string | null,
    password: string | null,
    dvr_system_id: string | null,
    dvr_device_id: string | null,
    description: string | null,
}

export interface DeviceOption {
    // magnetic_card: boolean,
    driving_license_type_code_id: number | null,
    temp_sensor_1: boolean,
    max_temp_1: number | null,
    min_temp_1: number | null,
    temp_sensor_2: boolean,
    max_temp_2: number | null,
    min_temp_2: number | null,
    temp_sensor_3: boolean,
    max_temp_3: number | null,
    min_temp_3: number | null,
    microphone: boolean,
    // sos: boolean,
    sos_type_code_id: number | null,
    // speed_alert: boolean,
    speed_alert_type_code_id: number | null,
    oil_sensor: boolean,
    canbus_oil_sensor: boolean, 
    engine_shut_off: boolean,
    dvr_cam_type_code_id: number | null,
    dvr_power_cable: boolean,
    dvr_gpr: boolean,
    dvr_gprs: boolean,
}

export interface Devices {
    device: Device,
    deviceConfig: DeviceConfig,
    deviceOption: DeviceOption,
}

export interface DeviceType {
    action_by: number,
    migrate?: boolean,
    device: Device,
    deviceConfig: DeviceConfig,
    deviceOption: DeviceOption,
}