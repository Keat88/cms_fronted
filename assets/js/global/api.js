export { mockApi, demoCredentials, avatarFor, nextBirthday } from '../data/database.js';


// This point i take for use to recived data from backend. I think is not mind teacher i command it 
// const BASE_URL = "http://localhost:8080/api";
// async function request(endpoint, options = {}) {
//     const response = await fetch(`${BASE_URL}${endpoint}`, {
//         headers: {
//             "Content-Type": "application/json",
//             ...options.headers
//         },
//         ...options
//     });
//     if (!response.ok) {
//         throw new Error(`API Error: ${response.status}`);
//     }
//     if (response.status === 204) {
//         return null;
//     }
//     return response.json();
// }
// async function uploadRequest(endpoint, formData) {
//     const response = await fetch(`${BASE_URL}${endpoint}`, {
//         method: "POST",
//         body: formData
//     });

//     if (!response.ok) {
//         throw new Error(`Upload failed: ${response.status}`);
//     }
//     return response.json();
// }
