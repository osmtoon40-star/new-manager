const http = require('http');
const url = 'http://localhost:3002/api';

const body = {
  firstName: 'Live',
  middleName: '',
  lastName: 'Tester',
  dateOfBirth: '1990-01-01',
  gender: 'Male',
  workEmail: 'live.test.user@example.com',
  phoneNumber: '1234567890',
  address: 'Test Address',
  nationality: 'Testland',
  country: 'Test Country',
  state: 'Test State',
  postalCode: '12345',
  password: 'Password123!',
};

const fetch = global.fetch || require('node-fetch');

(async () => {
  try {
    const regRes = await fetch(`${url}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const regJson = await regRes.json();
    console.log('REGISTER', regRes.status, regJson);

    const loginRes = await fetch(`${url}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workEmail: body.workEmail, password: body.password }),
    });
    const loginJson = await loginRes.json();
    console.log('LOGIN', loginRes.status, loginJson);
  } catch (err) {
    console.error(err);
  }
})();