import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";

import { IoTClient } from "@aws-sdk/client-iot";
import { serverLogger } from "../../middleware/logger/serverLogger";

const iotClient = new IoTClient({});

