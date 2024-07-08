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
        if (process.env.IS_KUBERENETES) {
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
    }
    catch (error) {
        // serverLogger.trace(`Invalid or Unavailable Kubernetes config, could not retrieve metadata: ${error}`);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9pbnRlZ3JpdHkvZW52aXJvbm1lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsNENBQW9CO0FBQ3BCLGtEQUEwQjtBQUMxQiw0Q0FBbUI7QUFDbkIsa0RBQXlCO0FBR2xCLE1BQU0sb0JBQW9CLEdBQUcsR0FBVyxFQUFFO0lBQzdDLE1BQU0saUJBQWlCLEdBQUcsWUFBRSxDQUFDLGlCQUFpQixFQUFFLENBQUM7SUFDakQsTUFBTSxZQUFZLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxpQkFBaUIsQ0FBQztTQUNoRCxJQUFJLEVBQUU7U0FDTixHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssRUFBRSxHQUFHLENBQUM7U0FDMUIsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLElBQUksR0FBRyxLQUFLLG1CQUFtQixDQUFDLENBQUM7SUFDekQsT0FBTyxZQUFZLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ2xDLENBQUMsQ0FBQztBQVBXLFFBQUEsb0JBQW9CLHdCQU8vQjtBQUVLLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxJQUFxQixFQUFFO0lBQ3hELElBQUksQ0FBQztRQUNELE1BQU0sUUFBUSxHQUFHLE1BQU0sZUFBSyxDQUFDLEdBQUcsQ0FBQyxxREFBcUQsQ0FBQyxDQUFDO1FBQ3hGLE9BQU8sUUFBUSxDQUFDLElBQUksQ0FBQztJQUN6QixDQUFDO0lBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztRQUNiLE9BQU8sU0FBUyxDQUFDO0lBQ3JCLENBQUM7QUFDTCxDQUFDLENBQUM7QUFQVyxRQUFBLGdCQUFnQixvQkFPM0I7QUFFSyxNQUFNLHFCQUFxQixHQUFHLEtBQUssSUFBcUIsRUFBRTtJQUM3RCxNQUFNLE9BQU8sR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxTQUFTLENBQUM7SUFDbEQsTUFBTSxTQUFTLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLElBQUksU0FBUyxDQUFDO0lBQ3pELE1BQU0sTUFBTSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsT0FBTyxJQUFJLFNBQVMsQ0FBQztJQUVoRCwySEFBMkg7SUFDM0gsSUFBSSxRQUFRLEdBQUcsU0FBUyxDQUFDO0lBQ3pCLElBQUksV0FBVyxHQUFHLFNBQVMsQ0FBQztJQUU1QixJQUFJLENBQUM7UUFDRCxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsY0FBYyxFQUFFLENBQUM7WUFDN0IsTUFBTSxLQUFLLEdBQUcsTUFBTSxZQUFFLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxxREFBcUQsRUFBRSxNQUFNLENBQUMsQ0FBQztZQUN4RyxNQUFNLHFCQUFxQixHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsdUJBQXVCLElBQUksd0JBQXdCLENBQUM7WUFDOUYsTUFBTSxxQkFBcUIsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLHVCQUF1QixJQUFJLEtBQUssQ0FBQztZQUUzRSxNQUFNLFFBQVEsR0FBRyxNQUFNLGVBQUssQ0FBQyxHQUFHLENBQUMsV0FBVyxxQkFBcUIsSUFBSSxxQkFBcUIsc0JBQXNCLFNBQVMsU0FBUyxPQUFPLEVBQUUsRUFBRTtnQkFDekksT0FBTyxFQUFFO29CQUNMLGFBQWEsRUFBRSxVQUFVLEtBQUssRUFBRTtpQkFDbkM7Z0JBQ0QsVUFBVSxFQUFFLElBQUksZUFBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLGtCQUFrQixFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsa0NBQWtDO2FBQ2hHLENBQUMsQ0FBQztZQUVILFFBQVEsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLElBQUksU0FBUyxDQUFDO1lBQ3BELFdBQVcsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLElBQUksU0FBUyxDQUFDO1FBQ3JGLENBQUM7SUFDTCxDQUFDO0lBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztRQUNiLHlHQUF5RztJQUM3RyxDQUFDO0lBRUQsT0FBTyxHQUFHLE9BQU8sSUFBSSxTQUFTLElBQUksTUFBTSxJQUFJLFFBQVEsSUFBSSxXQUFXLEVBQUUsQ0FBQztBQUMxRSxDQUFDLENBQUM7QUE5QlcsUUFBQSxxQkFBcUIseUJBOEJoQztBQUVLLE1BQU0sa0JBQWtCLEdBQUcsS0FBSyxJQUFxQixFQUFFO0lBQzFELE1BQU0saUJBQWlCLEdBQUcsSUFBQSw0QkFBb0IsR0FBRSxDQUFDO0lBQ2pELE1BQU0sYUFBYSxHQUFHLE1BQU0sSUFBQSx3QkFBZ0IsR0FBRSxDQUFDO0lBQy9DLE1BQU0sa0JBQWtCLEdBQUcsTUFBTSxJQUFBLDZCQUFxQixHQUFFLENBQUM7SUFDekQsT0FBTyxHQUFHLGlCQUFpQixJQUFJLGFBQWEsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO0FBQ3pFLENBQUMsQ0FBQztBQUxXLFFBQUEsa0JBQWtCLHNCQUs3QiJ9