import { Address } from "./address";
import { Contact } from "./contact";
import { Card } from "./card";
import { Customers } from "./customer";
import { Fleet } from "./fleet";
import { Vehicles } from "./vehicle";

export interface Person {
    firstname: string;
    lastname: string;
    nickname: string | null;
    title_code_id: number | null;
    description: string | null;
    role: number[];
    roleDelete: number[];
}

export interface Persons {
    person: Person;
    contactNew: Contact[];
}

export interface PersonType {
    action_by: number;
    person: Person;
    customerNew: Customers[];
    customerDelete: number[];
    customerExist: number[];
    fleetNew: Fleet[];
    fleetExist: number[];
    fleetDelete: number[];
    vehicleNew: Vehicles[];
    vehicleExist: number[];
    vehicleDelete: number[];
    contactDelete: number[];
    contactNew: Contact[];
    addressNew: Address[];
    addressDelete: number[];
    addressExist: number[];
    cardNew: Card[];
    cardDelete: number[];
    documentCodeNew: number[];
    documentDelete: number[];
}

export interface PersonManage {
    personExist: number[],
    fleetSrc: number,
    fleetDest: number,
}