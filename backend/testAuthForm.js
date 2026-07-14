const fs = require('fs');
const url = 'http://localhost:3002/api/auth/register';

(async () => {
  try {
    const form = new FormData();
    form.append('firstName', 'Form');
    form.append('middleName', '');
    form.append('lastName', 'Tester');
    form.append('dateOfBirth', '1990-01-01');
    form.append('gender', 'Male');
    form.append('workEmail', 'form.test.user@example.com');
    form.append('phoneNumber', '1234567890');
    form.append('address', 'Form Test Address');
    form.append('nationality', 'Testland');
    form.append('country', 'Test Country');
    form.append('state', 'Test State');
    form.append('postalCode', '12345');
    form.append('password', 'Password123!');

    const res = await fetch(url, { method: 'POST', body: form });
    const json = await res.json();
    console.log('STATUS', res.status, json);
  } catch (err) {
    console.error(err);
  }
})();