const fetch = require('node-fetch');

async function testWorkshopCreation() {
  try {
    const response = await fetch('http://localhost:3001/api/workshops', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'Test Werkstatt',
        owner_name: 'Max Mustermann',
        tax_id: '123456789',
        address: {
          street: 'Teststraße 1',
          city: 'Berlin',
          zip_code: '10115',
          country: 'Deutschland'
        },
        contact: {
          phone: '+49 30 12345678',
          email: 'test@werkstatt.de',
          website: 'https://test.werkstatt.de'
        },
        owner_email: 'owner@test.de'
      })
    });

    const result = await response.json();
    console.log('Response status:', response.status);
    console.log('Response:', JSON.stringify(result, null, 2));

    if (result.workshop_code) {
      console.log('✅ SUCCESS: Workshop created with code:', result.workshop_code);
    } else {
      console.log('❌ ERROR: Workshop created but no workshop_code found');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testWorkshopCreation();