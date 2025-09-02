"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactDefault = exports.personConsolidate = exports.vehiclePermitConsolidate = exports.vehicleConsolidate = exports.deviceOptionConsolidate = exports.deviceConfigConsolidate = exports.deviceConsolidate = exports.deviceSerialConsolidate = void 0;
const seperateName_1 = require("./seperateName");
function deviceSerialConsolidate(boxId, imei, datetime) {
    let deviceSerialDefault = {
        serial_id: boxId,
        imei_serial: imei,
        device_type_code_id: 846,
        create_date: String(datetime),
    };
    return deviceSerialDefault;
}
exports.deviceSerialConsolidate = deviceSerialConsolidate;
function deviceConsolidate(veh_id, device_serial_id) {
    let deviceDefault = {
        veh_id: veh_id,
        device_serial_id: device_serial_id,
        device_config_type_code_id: 849,
    };
    return deviceDefault;
}
exports.deviceConsolidate = deviceConsolidate;
function deviceConfigConsolidate(max_speed, boxId, telNo) {
    let deviceConfigDefault = {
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
    };
    return deviceConfigDefault;
}
exports.deviceConfigConsolidate = deviceConfigConsolidate;
function deviceOptionConsolidate(minTemp, maxTemp, mic) {
    let minTempArray = minTemp ? minTemp.split(",") : "";
    let maxTempArray = maxTemp ? maxTemp.split(",") : "";
    let deviceOptionDefault = {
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
    };
    return deviceOptionDefault;
}
exports.deviceOptionConsolidate = deviceOptionConsolidate;
function vehicleConsolidate(vehiclePlate, chassisNo) {
    let vehicleDefault = {
        frame_no: chassisNo,
        license_plate: vehiclePlate,
        vehicle_model_id: null,
        registration_province_code_id: null,
        registration_type_code_id: null,
        number_of_axles: null,
        number_of_wheels: null,
        number_of_tires: null,
    };
    return vehicleDefault;
}
exports.vehicleConsolidate = vehicleConsolidate;
function vehiclePermitConsolidate() {
    let vehiclePermitBody = {
        dlt: false,
        tls: false,
        scgl: false,
        diw: false,
        ol: false,
    };
    return vehiclePermitBody;
}
exports.vehiclePermitConsolidate = vehiclePermitConsolidate;
function personConsolidate(fullname) {
    let { firstname, lastname } = (0, seperateName_1.seperateName)(fullname);
    let personDefault = {
        firstname: firstname,
        lastname: lastname,
        nickname: null,
        title_code_id: null,
        description: null,
        role: [],
        roleDelete: [],
    };
    return personDefault;
}
exports.personConsolidate = personConsolidate;
function contactDefault(value, contact_code_id, person_id, customer_id) {
    let contactDefault = {
        value: value,
        contact_code_id: contact_code_id,
        person_id: person_id,
        customer_id: customer_id,
    };
    return contactDefault;
}
exports.contactDefault = contactDefault;
