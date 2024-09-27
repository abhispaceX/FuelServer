import { convertArrayToNestedPaths, getNestedProperty } from "@/core/utils/parserUtils/dataStoreUtil";

export const processDeviceStateStoreStatic = (valueInObject: any, storeLogic: { input: string, output: string }, data: Record<string, any>) => {
    try {
        // Step 1: Parse the input format and extract values
        const flattenObjectWithAllPossibleKeys = (obj: any, prefix: string = ''): Record<string, any> => {
            return Object.keys(obj).reduce((acc: Record<string, any>, key: string) => {
                const fullPath = prefix ? `${prefix}.${key}` : key;
                const newKey = key.replace(/{{(\w+)}}/g, (match, p1) => extractedValues[p1] || match);
                acc[fullPath] = obj[key];
                if (typeof obj[key] === 'object' && obj[key] !== null) {
                    Object.assign(acc, flattenObjectWithAllPossibleKeys(obj[key], fullPath));
                }
                return acc;
            }, {});
        };


        function generateKeyPermutations(template: string, obj: Record<string, any>): string[] {
            const parts = template.split('.');
            const result: string[] = [];

            function generatePermutations(currentParts: string[], currentObj: any, currentPath: string[]): void {
                if (currentParts.length === 1) {  // Changed from 0 to 1
                    result.push(currentPath.join('.'));
                    return;
                }

                const currentPart = currentParts[0];
                const remainingParts = currentParts.slice(1);
                const currentValue = currentObj[currentPart];

                if (Array.isArray(currentValue)) {
                    currentValue.forEach((item, index) => {
                        const nextObj = currentObj[remainingParts[0]];
                        if (Array.isArray(nextObj)) {
                            nextObj[index].forEach(subItem => {
                                if (subItem) {
                                    generatePermutations(
                                        remainingParts,
                                        { [remainingParts[0]]: subItem },
                                        [...currentPath, item.toString(), subItem]
                                    );
                                }
                            });
                        } else {
                            generatePermutations(
                                remainingParts,
                                { [remainingParts[0]]: nextObj },
                                [...currentPath, item.toString()]
                            );
                        }
                    });
                } else {
                    generatePermutations(remainingParts, currentObj, [...currentPath, currentPart]);
                }
            }

            generatePermutations(parts, obj, []);
            return result;
        }

        const replacedIndexes: { index: number; path: string; isKey: boolean }[] = [];
        let replacedString = storeLogic.input.replace(/{{(\w+)}}/g, (match, p1, offset) => {
            const isKey = !storeLogic.input.slice(0, offset).trim().endsWith(':');
            replacedIndexes.push({ index: offset, path: p1, isKey });
            return `"${p1}"`;
        });
        let inputFormat = JSON.parse(replacedString);
        let flattenedInputFormat = flattenObjectWithAllPossibleKeys(inputFormat);
        let extractedValues: Record<string, any> = {};
        let flattenedValueInObject = flattenObjectWithAllPossibleKeys(valueInObject);

        for (let [key, value] of Object.entries(flattenedInputFormat)) {
            if (key.includes('.')) {
                // Loop through replaced indexes to check for nested placeholders
                for (const { path, isKey } of replacedIndexes) {
                    if (!Array.isArray(key)) {
                        if (isKey && key.match(new RegExp(`\\.${path}$`))) {
                            // If the value contains a placeholder that was a key, we need to process it
                            // Find parent and child keys for the current key
                            const keyParts = key.split('.');
                            const immediateParentKey = keyParts[keyParts.length - 2];
                            const childKey = keyParts[keyParts.length - 1];
                            // Check if the parent key exists in flattenedValueInObject
                            let parentValue = getNestedProperty(flattenedValueInObject, immediateParentKey);
                            if (!parentValue) {
                                let parentKeyValues = [extractedValues[immediateParentKey]];
                                if (Array.isArray(parentKeyValues)) {
                                    parentValue = parentKeyValues.map(
                                        (k: any, i: number) => {
                                            let modKey = key.replace(immediateParentKey, k);
                                            let parentKey = modKey.split('.').slice(0, -1).join('.');
                                            let matchingKeys = Object.keys(flattenedValueInObject)
                                                .filter(key => key.startsWith(parentKey + '.'))
                                                .map(key => key.split('.')[key.split('.').length - 1]);
                                            return matchingKeys
                                        })
                                }
                            };

                            if (parentValue && Array.isArray(parentValue)) {
                                extractedValues[path] = parentValue;
                            }
                            else if (parentValue && typeof parentValue === 'object') {
                                let parentValueInObjectKeys = Object.keys(parentValue)
                                // If parent exists and is an object, use the child key to extract the value
                                extractedValues[path] = parentValueInObjectKeys.length > 1 ? parentValueInObjectKeys : parentValueInObjectKeys[0];
                                (key as any) = Array.isArray(extractedValues[path]) ?
                                    extractedValues[path].map((k: any, i: number) => {
                                        let modKey = key.replace(path, extractedValues[path][i])
                                        return modKey
                                    }) : key.replace(path, extractedValues[path])
                                console.log(key)
                            }
                            else if (parentValue) {
                                key.replace(path, parentValue);
                            }
                            else {
                                key = key.replace(path, extractedValues[path])
                            }
                        }
                    }
                }
            }
            const nestedValue = getNestedProperty(valueInObject, key);
            if (nestedValue !== undefined) {
                if (typeof value === 'string') {
                    extractedValues[value] = nestedValue;
                }
                else if (typeof value === 'object') {
                    extractedValues[JSON.stringify(value)] = nestedValue;
                }
            }
            else {
                if (key.includes('.')) {
                    const updatedValueInObjectKeys = generateKeyPermutations(key, extractedValues);
                    let reconstructedObj: any = { isReconstructedArtificial: true }
                    updatedValueInObjectKeys.forEach(updatedKey => {
                        let updatedKeyParts = updatedKey.split('.');
                        let permutations = [updatedKeyParts];

                        // Replace parts of the key with extracted values and generate permutations
                        updatedKeyParts.forEach((part, index) => {
                            if (extractedValues[part] !== undefined) {
                                if (Array.isArray(extractedValues[part])) {
                                    let newPermutations: any = [];
                                    permutations.forEach(perm => {
                                        extractedValues[part].forEach(value => {
                                            let newPerm = [...perm];
                                            newPerm[index] = value;
                                            newPermutations.push(newPerm);
                                        });
                                    });
                                    permutations = newPermutations;
                                } else if (typeof extractedValues[part] !== 'object') {
                                    permutations.forEach(perm => {
                                        perm[index] = extractedValues[part];
                                    });
                                }
                            }
                        });

                        // Generate all possible keys from permutations
                        let allKeys = permutations.map(perm => perm.join('.'));

                        // Get nested properties for each key
                        allKeys.forEach(key => {
                            let nestedValue = getNestedProperty(valueInObject, key);
                            if (nestedValue !== undefined) {
                                let tempObject: any = {};
                                tempObject[key] = nestedValue;
                                tempObject = flattenObject(tempObject);
                                reconstructedObj = { ...reconstructedObj, ...tempObject };
                            }
                        });

                        // If reconstructedObj is empty (all undefined), set it to undefined
                        if (Object.keys(reconstructedObj).length === 1 && reconstructedObj.isReconstructedArtificial) {
                            reconstructedObj = {};
                        }
                    });
                    extractedValues[value] = reconstructedObj
                }
            }
        }

        // Step 2: Process the output format
        //let outputFormat = storeLogic.output;

        const replacedOutputIndexes: { index: number; path: string; isKey: boolean }[] = [];
        let replacedOutputString = storeLogic.output.replace(/{{(\w+)}}/g, (match, p1, offset) => {
            const isKey = !storeLogic.output.slice(0, offset).trim().endsWith(':');
            replacedIndexes.push({ index: offset, path: p1, isKey });
            return `"${p1}"`;
        });
        let outputFormat = JSON.parse(replacedOutputString);
        // Function to flatten nested objects
        function flattenObject(obj: any): any {
            const result: any = {};
            for (const key in obj) {
                if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                    const flattened = flattenObject(obj[key]);
                    for (const subKey in flattened) {
                        result[key + '.' + subKey] = flattened[subKey];
                    }
                } else {
                    result[key] = obj[key];
                }
            }
            return result;
        }
        let flattenedOutputFormat = flattenObject(outputFormat);

        // Search through all keys in flattenedOutputFormat and replace key parts with extractedValues
        const processedFlattenedOutputFormat: Record<string, any> = {};
        for (const [key, value] of Object.entries(flattenedOutputFormat)) {
            let updatedKey: any = key;
            updatedKey = key.split('.').map((k: any) => {
                if (Array.isArray(extractedValues[k])) {
                    return [...new Set(extractedValues[k].flat())].filter(item => item !== undefined);
                }
                return extractedValues[k] ? extractedValues[k] : k
            });
            let updatedKeys = convertArrayToNestedPaths(updatedKey);
            updatedKeys.forEach((ek, i) => {
                if (typeof value === 'string') {
                    if (Array.isArray(extractedValues[value])) {
                        processedFlattenedOutputFormat[ek] = extractedValues[value];
                    }
                    else if (typeof extractedValues[value] === 'object') {
                        if (extractedValues[value].isReconstructedArtificial) {
                            const ekParts = ek.split('.');
                            const lastEkPart = ekParts[ekParts.length - 1];
                            const matchingKeys = Object.keys(extractedValues[value]).filter(k => k.endsWith(`.${lastEkPart}`));
                            // If there are multiple matches, check the parent path
                            const parentPart = ekParts[ekParts.length - 2];
                            const fullMatchingKey = matchingKeys.find(k => k.endsWith(`${parentPart}.${lastEkPart}`));
                            if (fullMatchingKey) {
                                processedFlattenedOutputFormat[ek] = extractedValues[value][fullMatchingKey];
                            } else {
                                processedFlattenedOutputFormat[ek] = undefined;
                            }
                        }
                        else {
                            processedFlattenedOutputFormat[ek] = extractedValues[value];
                        }

                    } else {
                        processedFlattenedOutputFormat[ek] = extractedValues[value];
                    }
                } else {
                    processedFlattenedOutputFormat[ek] = extractedValues[JSON.stringify(value)];
                }
            });
            console.log(updatedKeys)
        }

        // Reconstruct the nested object structure
        const reconstructObject = (flatObj: { [key: string]: any }): any => {
            const result: any = {};
            // Remove undefined values from flatObj
            const cleanedFlatObj = Object.entries(flatObj).reduce((acc, [key, value]) => {
                if (value !== undefined) {
                    acc[key] = value;
                }
                return acc;
            }, {} as { [key: string]: any });
            for (const [key, value] of Object.entries(cleanedFlatObj)) {
                const parts = key.split('.');
                let current = result;
                for (let i = 0; i < parts.length; i++) {
                    const part = parts[i];
                    if (i === parts.length - 1) {
                        current[part] = value;
                    } else {
                        current[part] = current[part] || {};
                        current = current[part];
                    }
                }
            }
            return result;
        };

        return reconstructObject(processedFlattenedOutputFormat);
    }
    catch (error) {
        console.error("Error processing device state store static:", error);
        return { error: 'Invalid Messaging Policy Structure, could not store device state.' };
    }
};

function runTests() {
    console.log('Running tests for processDeviceStateStoreStatic');

    const testCases = [
        {
            name: 'Basic scenario with single connector',
            valueInObject: {
                connectorId: 1,
                errorCode: "NoError",
                status: "Available",
                timestamp: "2024-09-24T13:44:46.000Z",
                payload: {
                    "123": {
                        power: 100,
                        current: '10mA'
                    }
                }
            },
            storeLogic: {
                input: "{\"connectorId\":{{connectorId}}, \"errorCode\":{{error}}, \"timestamp\":{{time}}, \"status\":{{statusType}}, \"payload\": {{{foreignId}}: {{{valueType}}: {{value}}}}}",
                output: "{{{connectorId}}: {\"123\": {{{valueType}}: {{value}}}, \"124\": {{{valueType}}: {{value}}}, \"errorCode\":{{error}}, \"status\":{{statusType}}, \"timestamp\":{{time}}}}"
            },
            expectedResult: {
                "1": {
                    "123": {
                        power: 100,
                        current: '10mA'
                    },
                    errorCode: "NoError",
                    status: "Available",
                    timestamp: "2024-09-24T13:44:46.000Z"
                }
            }
        },
        {
            name: 'Multiple connectors with different values',
            valueInObject: {
                connectorId: 2,
                errorCode: "NoError",
                status: "Charging",
                timestamp: "2024-09-24T14:00:00.000Z",
                payload: {
                    "123": {
                        power: 200,
                        voltage: '220V'
                    },
                    "124": {
                        power: 300,
                        current: '15A'
                    }
                }
            },
            storeLogic: {
                input: "{\"connectorId\":{{connectorId}}, \"errorCode\":{{error}}, \"timestamp\":{{time}}, \"status\":{{statusType}}, \"payload\": {{{foreignId}}: {{{valueType}}: {{value}}}}}",
                output: "{{{connectorId}}: {\"123\": {{{valueType}}: {{value}}}, \"124\": {{{valueType}}: {{value}}}}, \"errorCode\":{{error}}, \"status\":{{statusType}}, \"timestamp\":{{time}}}"
            },
            expectedResult: {
                "2": {
                    "123": {
                        power: 200,
                        voltage: '220V'
                    },
                    "124": {
                        power: 300,
                        current: '15A'
                    },
                    errorCode: "NoError",
                    status: "Charging",
                    timestamp: "2024-09-24T14:00:00.000Z"
                }
            }
        },
        {
            name: 'Handling missing values',
            valueInObject: {
                connectorId: 3,
                errorCode: "Error",
                status: "Faulted",
                timestamp: "2024-09-24T15:30:00.000Z",
                payload: {
                    "123": {
                        power: 0
                    }
                }
            },
            storeLogic: {
                input: "{\"connectorId\":{{connectorId}}, \"errorCode\":{{error}}, \"timestamp\":{{time}}, \"status\":{{statusType}}, \"payload\": {{{foreignId}}: {{{valueType}}: {{value}}}}}",
                output: "{{{connectorId}}: {\"123\": {{{valueType}}: {{value}}}, \"124\": {{{valueType}}: {{value}}}}, \"errorCode\":{{error}}, \"status\":{{statusType}}, \"timestamp\":{{time}}}"
            },
            expectedResult: {
                "3": {
                    "123": {
                        power: 0
                    },
                    "124": {
                        power: undefined,
                        current: undefined
                    },
                    errorCode: "Error",
                    status: "Faulted",
                    timestamp: "2024-09-24T15:30:00.000Z"
                }
            }
        },
        {
            name: 'Complex nested structure',
            valueInObject: {
                connectorId: 4,
                errorCode: "NoError",
                status: "Available",
                timestamp: "2024-09-24T16:45:00.000Z",
                payload: {
                    "123": {
                        measurements: {
                            power: 150,
                            current: '12mA',
                            voltage: '230V'
                        },
                        status: {
                            isConnected: true,
                            lastUpdated: "2024-09-24T16:44:55.000Z"
                        }
                    }
                }
            },
            storeLogic: {
                input: "{\"connectorId\":{{connectorId}}, \"errorCode\":{{error}}, \"timestamp\":{{time}}, \"status\":{{statusType}}, \"payload\": {{{foreignId}}: {\"measurements\": {{{valueType}}: {{value}}}, \"status\": {{{statusType}}: {{statusValue}}}}}}",
                output: "{{{connectorId}}: {\"123\": {\"measurements\": {{{valueType}}: {{value}}}, \"status\": {{{statusType}}: {{statusValue}}}}}, \"errorCode\":{{error}}, \"status\":{{statusType}}, \"timestamp\":{{time}}}"
            },
            expectedResult: {
                "4": {
                    "123": {
                        measurements: {
                            power: 150,
                            current: '12mA',
                            voltage: '230V'
                        },
                        status: {
                            isConnected: true,
                            lastUpdated: "2024-09-24T16:44:55.000Z"
                        }
                    },
                    errorCode: "NoError",
                    status: "Available",
                    timestamp: "2024-09-24T16:45:00.000Z"
                }
            }
        }
    ];

    testCases.forEach((testCase, index) => {
        console.log(`\nTest Case ${index + 1}: ${testCase.name}`);
        const result = processDeviceStateStoreStatic(testCase.valueInObject, testCase.storeLogic, {});
        console.log('Result:', JSON.stringify(result, null, 2));
        console.log('Expected:', JSON.stringify(testCase.expectedResult, null, 2));
        console.log('Test passed:', JSON.stringify(result) === JSON.stringify(testCase.expectedResult));
    });
}

runTests();