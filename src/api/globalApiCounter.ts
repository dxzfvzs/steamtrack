// just for debug
let apiCallCount = 0;

export function logApiCall(where: string = "") {
  apiCallCount++;
  console.log(`[API CALL #${apiCallCount}] ${where}`);
}
