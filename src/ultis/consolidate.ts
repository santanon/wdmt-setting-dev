import { DeviceSerial } from "../interfaces/deviceSerial";
import { Device, DeviceConfig, DeviceOption } from "../interfaces/device";
import { Vehicle, VehiclePermit } from "../interfaces/vehicle";
import { Person } from "../interfaces/person";
import { Contact } from "../interfaces/contact";

import { seperateName } from "./seperateName";

export function deviceSerialConsolidate(boxId: string, imei: string, datetime: object) {
    let deviceSerialDefault: DeviceSerial = {
        serial_id: boxId,
        imei_serial: imei,
        device_type_code_id: 846,
        create_date: String(datetime),
    }
    return deviceSerialDefault;
}

export function deviceConsolidate(veh_id: string, device_serial_id: number) {
    let deviceDefault: Device = {
        veh_id: veh_id,
        device_serial_id: device_serial_id,
        device_config_type_code_id: 849,
    }
    return deviceDefault;
}

export function deviceConfigConsolidate(max_speed: number, boxId: string, telNo: string) {
    let deviceConfigDefault: DeviceConfig = {
        max_speed: max_speed,
        idle_time: null,
        loop_time_engine_on_code_id: null,
        loop_time_engine_off_code_id: null,
        software_version_code_id: null,
        ip_address_code_id: null,
        gateway_port_code_id: null,
        sms_server_number_code_id: null,
        sms_message_center_code_id: null,
        sim_serial: null,
        mobile_number: telNo,
        sim_type_code_id: null,
        network: null,
        username: null,
        password: null,
        dvr_system_id: null,
        dvr_device_id: null,
        description: boxId,
    }
    return deviceConfigDefault;
}

export function deviceOptionConsolidate(minTemp: string, maxTemp: string, mic: string) {
    let minTempArray = minTemp ? minTemp.split(",") : "";
    let maxTempArray = maxTemp ? maxTemp.split(",") : "";

    let deviceOptionDefault: DeviceOption = {
        driving_license_type_code_id: null,
        temp_sensor_1: maxTempArray[0] || minTempArray[0] ? true : false,
        max_temp_1: parseInt(maxTempArray[0]),
        min_temp_1: parseInt(minTempArray[0]),
        temp_sensor_2: maxTempArray[1] || minTempArray[1] ? true : false,
        max_temp_2: parseInt(maxTempArray[1]),
        min_temp_2: parseInt(minTempArray[1]),
        temp_sensor_3: maxTempArray[2] || minTempArray[2] ? true : false,
        max_temp_3: parseInt(maxTempArray[2]),
        min_temp_3: parseInt(minTempArray[2]),
        microphone: mic.toLowerCase() === "y" ? true : false,
        sos_type_code_id: null,
        speed_alert_type_code_id: null,
        oil_sensor: false,
        canbus_oil_sensor: false, 
        engine_shut_off: false,
        dvr_cam_type_code_id: null,
        dvr_power_cable: false,
        dvr_gpr: false,
        dvr_gprs: false,
    }
    return deviceOptionDefault;
}

export function vehicleConsolidate(vehiclePlate: string, chassisNo: string) {
    let vehicleDefault: Vehicle = {
        frame_no: chassisNo,
        license_plate: vehiclePlate,
        vehicle_model_id: 1032, //not specified
        registration_province_code_id: 222, //not specified or red plate
        registration_type_code_id: 45, //not specified
        number_of_axles: 0,
        number_of_wheels: 0,
        number_of_tires: 0,
        vehicle_name: "",
    }
    return vehicleDefault;
}

export function vehiclePermitConsolidate() {
    let vehiclePermitBody: VehiclePermit = {
        dlt: false,
        tls: false,
        scgl: false,
        diw: false,
        ol: false,
    }
    return vehiclePermitBody;
}

export function personConsolidate(fullname: string) {
    let { firstname, lastname } = seperateName(fullname);

    let personDefault: Person = {
        firstname: firstname,
        lastname: lastname,
        nickname: null,
        title_code_id: null,
        description: null,
        role: [],
        roleDelete: [],
    }
    return personDefault
}

export function contactDefault(value: string, contact_code_id: number | number, person_id: number | null, customer_id: number | null) {
    let contactDefault: Contact = {
        value: value,
        contact_code_id: contact_code_id,
        person_id: person_id,
        customer_id: customer_id,
    }

    return contactDefault;
}