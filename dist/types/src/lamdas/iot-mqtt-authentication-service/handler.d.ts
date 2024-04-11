export function authorize(event: any, context: any): Promise<{
    policyDocuments: {
        Version: string;
        Statement: {
            Action: string[];
            Effect: any;
            Resource: any;
        }[];
    }[];
    principalId: any;
    isAuthenticated: boolean;
    disconnectAfterInSeconds: number;
    refreshAfterInSeconds: number;
}>;
