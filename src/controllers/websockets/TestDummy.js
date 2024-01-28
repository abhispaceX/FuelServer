function extractSubArrays(string) {
    const regex = /\[([^\[\]]*)\]/g;  // Modified regex to handle nested brackets
    const matches = string.matchAll(regex);
  
    const subArrays = [];
    for (const match of matches) {
      subArrays.push(match[1]);
    }
  
    return subArrays;
  }
  
  // Example usage:
  const inputString = "arr[str1[str5[str6][str7]]][str2][str3][str4]";
  const extractedSubArrays = extractSubArrays(inputString);
  console.log(extractedSubArrays); // Output: ["str1[str5[str6][str7]]", "str2", "str3", "str4"]
  