import { Customers } from "./customer";
import { Persons } from "./person";
import { Fleet } from "./fleet";
import { Devices } from "./device";

export interface Vehicle {
    frame_no: string;
    license_plate: string;
    vehicle_model_id: number | null;
    registration_province_code_id: number | null;
    registration_type_code_id: number | null;
    number_of_axles: number | null;
    number_of_wheels: number | null;
    number_of_tires: number | null;
    vehicle_name: string;
}

export interface VehiclePermit {
    dlt: boolean,
    tls: boolean,
    scgl: boolean,
    diw: boolean,
    ol: boolean,
}

export interface VehicleRemark {
    vehicle_remark_id: string | number,
    vehicle_id: string | number,
    remark: string,
    remark_date: string,
}

export interface Vehicles {
    vehicle: Vehicle,
    vehiclePermit: VehiclePermit,
}

export interface DeviceSwap {
    new_device_id: number,
    old_device_id: number, 
}

export interface removeReason {
    device_id: string | number,
    description: string
}

export interface VehicleType {
    action_by: number,
    vehicle: Vehicle,
    vehiclePermit: VehiclePermit,
    customerNew: Customers[],
    customerDelete: number[],
    customerExist: number[],
    personNew: Persons[],
    personDelete: number[],
    personExist: number[],
    fleetNew: Fleet[],
    fleetDelete: number[],
    fleetExist: number[],
    documentDelete: number[],
    documentCodeNew: number[],
    deviceNew: Devices[],
    deviceDelete: number[],
    deviceExist: number[],
    deviceSwap: DeviceSwap[],
    customerRentNew: Customers[];
    customerRentExist: number[];
    customerRentDelete: number[];
    removeReason: removeReason[];
    vehicleRemarkNew: VehicleRemark[];
    vehicleRemarkDelete: number[];
}