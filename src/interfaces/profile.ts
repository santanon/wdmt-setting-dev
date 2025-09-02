export interface Profile {
    profile_id: number,
    profile_name: string,
    featureJson: object,
    specificFleetVisible: boolean, 
    eta_code_id: number,
    eta_type: string,
}

export interface ProfileType {
    action_by: number,
    profile: Profile,
    fleetExist: number[],
    fleetDelete: number[],
    featureExist: number[],
    featureDelete: number[],
    vehicleExist: number[],
    vehicleDelete: number[],
}