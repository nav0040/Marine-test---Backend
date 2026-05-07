export declare function listShips(): Promise<{
    id: string;
    name: string;
    code: string;
}[]>;
export declare function createShip(name: string, code: string): Promise<{
    id: string;
    name: string;
    code: string;
}>;
export declare function findUsersForAssignment(shipId?: string): Promise<{
    id: string;
    name: string;
    email: string;
    shipIds: string[];
    createdAt: string;
}[]>;
export declare function assertShipIdsExist(shipIds: string[]): Promise<boolean>;
