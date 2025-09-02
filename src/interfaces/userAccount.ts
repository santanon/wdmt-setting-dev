import { Persons } from "./person"; 
import { Customers } from "./customer";

export interface UserAccount {
    username: string,
    password: string,
    plain_password: string,
    user_type_code_id: number,
    name: string,
    email: string,
    profile_id: number,
    profile_name: string,
    eta_code_id: number,
    eta_type: string,
}

export interface UserAccountType {
    action_by: number,
    userAccount: UserAccount,
    personNew: Persons[],
    personDelete: number[],
    personExist: number[],
    customerNew: Customers[],
    customerDelete: number[],
    customerExist: number[],
}