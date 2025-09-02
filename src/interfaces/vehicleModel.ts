export interface VehicleModel {
    brand: string,
    model: string,
    vehicle_type_code_id: number,
    cc: number,
    voltage_status_code_id: number,
    max_fuel_voltage_1: number,
    max_empty_voltage_1: number,
    max_fuel_1: number,
    max_fuel_voltage_2: number,
    max_empty_voltage_2: number,
    max_fuel_2: number,
    max_fuel_voltage_3: number,
    max_empty_voltage_3: number,
    max_fuel_3: number,
}

export interface VehicleModelType {
    action_by: number,
    vehicleModel: VehicleModel
}