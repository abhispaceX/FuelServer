"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEnvironmentInfo = exports.getKubernetesMetadata = exports.getCloudMetadata = exports.getMachineIdentifier = void 0;
const os_1 = __importDefault(require("os"));
const axios_1 = __importDefault(require("axios"));
const fs_1 = __importDefault(require("fs"));
const https_1 = __importDefault(require("https"));
const serverLogger_1 = require("../utils/logger/serverLogger");
const getMachineIdentifier = () => {
    const networkInterfaces = os_1.default.networkInterfaces();
    const macAddresses = Object.values(networkInterfaces)
        .flat()
        .map((iface) => iface?.mac)
        .filter((mac) => mac && mac !== '00:00:00:00:00:00');
    return macAddresses.join(';');
};
exports.getMachineIdentifier = getMachineIdentifier;
const getCloudMetadata = async () => {
    try {
        const response = await axios_1.default.get('http://169.254.169.254/latest/meta-data/instance-id');
        return response.data;
    }
    catch (error) {
        return 'unknown';
    }
};
exports.getCloudMetadata = getCloudMetadata;
const getKubernetesMetadata = async () => {
    const podName = process.env.POD_NAME || 'unknown';
    const namespace = process.env.POD_NAMESPACE || 'unknown';
    const podUID = process.env.POD_UID || 'unknown';
    // Optionally, you can get more details using Kubernetes API if you have a service account token and the API server address
    let nodeName = 'unknown';
    let containerID = 'unknown';
    try {
        const token = await fs_1.default.promises.readFile('/var/run/secrets/kubernetes.io/serviceaccount/token', 'utf8');
        const kubernetesServiceHost = process.env.KUBERNETES_SERVICE_HOST || 'kubernetes.default.svc';
        const kubernetesServicePort = process.env.KUBERNETES_SERVICE_PORT || '443';
        const response = await axios_1.default.get(`https://${kubernetesServiceHost}:${kubernetesServicePort}/api/v1/namespaces/${namespace}/pods/${podName}`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            httpsAgent: new https_1.default.Agent({ rejectUnauthorized: false }) // Handle self-signed certificates
        });
        nodeName = response.data.spec.nodeName || 'unknown';
        containerID = response.data.status.containerStatuses[0].containerID || 'unknown';
    }
    catch (error) {
        serverLogger_1.serverLogger.trace(`Invalid or Unavailable Kubernetes config, could not retrieve metadata: ${error}`);
    }
    return `${podName}|${namespace}|${podUID}|${nodeName}|${containerID}`;
};
exports.getKubernetesMetadata = getKubernetesMetadata;
const getEnvironmentInfo = async () => {
    const machineIdentifier = (0, exports.getMachineIdentifier)();
    const cloudMetadata = await (0, exports.getCloudMetadata)();
    const kubernetesMetadata = await (0, exports.getKubernetesMetadata)();
    return `${machineIdentifier}|${cloudMetadata}|${kubernetesMetadata}`;
};
exports.getEnvironmentInfo = getEnvironmentInfo;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9pbnRlZ3JpdHkvZW52aXJvbm1lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsNENBQW9CO0FBQ3BCLGtEQUEwQjtBQUMxQiw0Q0FBbUI7QUFDbkIsa0RBQXlCO0FBQ3pCLCtEQUE0RDtBQUVyRCxNQUFNLG9CQUFvQixHQUFHLEdBQVcsRUFBRTtJQUM3QyxNQUFNLGlCQUFpQixHQUFHLFlBQUUsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO0lBQ2pELE1BQU0sWUFBWSxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUMsaUJBQWlCLENBQUM7U0FDaEQsSUFBSSxFQUFFO1NBQ04sR0FBRyxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLEVBQUUsR0FBRyxDQUFDO1NBQzFCLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxJQUFJLEdBQUcsS0FBSyxtQkFBbUIsQ0FBQyxDQUFDO0lBQ3pELE9BQU8sWUFBWSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUNsQyxDQUFDLENBQUM7QUFQVyxRQUFBLG9CQUFvQix3QkFPL0I7QUFFSyxNQUFNLGdCQUFnQixHQUFHLEtBQUssSUFBcUIsRUFBRTtJQUN4RCxJQUFJLENBQUM7UUFDRCxNQUFNLFFBQVEsR0FBRyxNQUFNLGVBQUssQ0FBQyxHQUFHLENBQUMscURBQXFELENBQUMsQ0FBQztRQUN4RixPQUFPLFFBQVEsQ0FBQyxJQUFJLENBQUM7SUFDekIsQ0FBQztJQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7UUFDYixPQUFPLFNBQVMsQ0FBQztJQUNyQixDQUFDO0FBQ0wsQ0FBQyxDQUFDO0FBUFcsUUFBQSxnQkFBZ0Isb0JBTzNCO0FBRUssTUFBTSxxQkFBcUIsR0FBRyxLQUFLLElBQXFCLEVBQUU7SUFDN0QsTUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLElBQUksU0FBUyxDQUFDO0lBQ2xELE1BQU0sU0FBUyxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxJQUFJLFNBQVMsQ0FBQztJQUN6RCxNQUFNLE1BQU0sR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLE9BQU8sSUFBSSxTQUFTLENBQUM7SUFFaEQsMkhBQTJIO0lBQzNILElBQUksUUFBUSxHQUFHLFNBQVMsQ0FBQztJQUN6QixJQUFJLFdBQVcsR0FBRyxTQUFTLENBQUM7SUFFNUIsSUFBSSxDQUFDO1FBQ0QsTUFBTSxLQUFLLEdBQUcsTUFBTSxZQUFFLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxxREFBcUQsRUFBRSxNQUFNLENBQUMsQ0FBQztRQUN4RyxNQUFNLHFCQUFxQixHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsdUJBQXVCLElBQUksd0JBQXdCLENBQUM7UUFDOUYsTUFBTSxxQkFBcUIsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLHVCQUF1QixJQUFJLEtBQUssQ0FBQztRQUUzRSxNQUFNLFFBQVEsR0FBRyxNQUFNLGVBQUssQ0FBQyxHQUFHLENBQUMsV0FBVyxxQkFBcUIsSUFBSSxxQkFBcUIsc0JBQXNCLFNBQVMsU0FBUyxPQUFPLEVBQUUsRUFBRTtZQUN6SSxPQUFPLEVBQUU7Z0JBQ0wsYUFBYSxFQUFFLFVBQVUsS0FBSyxFQUFFO2FBQ25DO1lBQ0QsVUFBVSxFQUFFLElBQUksZUFBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLGtCQUFrQixFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsa0NBQWtDO1NBQ2hHLENBQUMsQ0FBQztRQUVILFFBQVEsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLElBQUksU0FBUyxDQUFDO1FBQ3BELFdBQVcsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLElBQUksU0FBUyxDQUFDO0lBQ3JGLENBQUM7SUFBQyxPQUFPLEtBQUssRUFBRSxDQUFDO1FBQ2IsMkJBQVksQ0FBQyxLQUFLLENBQUMsMEVBQTBFLEtBQUssRUFBRSxDQUFDLENBQUM7SUFDMUcsQ0FBQztJQUVELE9BQU8sR0FBRyxPQUFPLElBQUksU0FBUyxJQUFJLE1BQU0sSUFBSSxRQUFRLElBQUksV0FBVyxFQUFFLENBQUM7QUFDMUUsQ0FBQyxDQUFDO0FBNUJXLFFBQUEscUJBQXFCLHlCQTRCaEM7QUFFSyxNQUFNLGtCQUFrQixHQUFHLEtBQUssSUFBcUIsRUFBRTtJQUMxRCxNQUFNLGlCQUFpQixHQUFHLElBQUEsNEJBQW9CLEdBQUUsQ0FBQztJQUNqRCxNQUFNLGFBQWEsR0FBRyxNQUFNLElBQUEsd0JBQWdCLEdBQUUsQ0FBQztJQUMvQyxNQUFNLGtCQUFrQixHQUFHLE1BQU0sSUFBQSw2QkFBcUIsR0FBRSxDQUFDO0lBQ3pELE9BQU8sR0FBRyxpQkFBaUIsSUFBSSxhQUFhLElBQUksa0JBQWtCLEVBQUUsQ0FBQztBQUN6RSxDQUFDLENBQUM7QUFMVyxRQUFBLGtCQUFrQixzQkFLN0IifQ==