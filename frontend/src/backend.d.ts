import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Client {
    name: string;
    mobileNumber: string;
    visits: Array<Visit>;
}
export type Time = bigint;
export interface Visit {
    packageName: string;
    spaCenterName: string;
    timestamp: Time;
    therapistName: string;
    paymentAmount: bigint;
}
export interface backendInterface {
    addClient(mobileNumber: string, name: string): Promise<void>;
    addVisit(mobileNumber: string, paymentAmount: bigint, packageName: string, therapistName: string, spaCenterName: string): Promise<void>;
    getClient(mobileNumber: string): Promise<Client>;
    getVisits(mobileNumber: string): Promise<Array<Visit>>;
}
