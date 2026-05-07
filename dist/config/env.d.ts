export declare const env: {
    port: number;
    mongoUri: string;
    jwtSecret: string;
    jwtExpiresIn: string;
    drillComplianceWindowHours: number;
    corsOrigin: string;
    complianceWeights: {
        maintenance: number;
        drills: number;
    };
    minimumMaintenancePercent: number;
    minimumDrillParticipationPercent: number;
};
