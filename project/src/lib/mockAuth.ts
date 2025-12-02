// Mock authentication for demo purposes
export interface MockUser {
  id: string;
  email: string;
  role: 'admin' | 'mechanic' | 'service_advisor' | 'customer';
  first_name: string;
  last_name: string;
  phone?: string;
  customer_id?: string; // Nur für Customer-Accounts
  created_at: string;
  updated_at: string;
}

const mockUsers: MockUser[] = [
  {
    id: '1',
    email: 'admin@workshop.de',
    role: 'admin',
    first_name: 'Max',
    last_name: 'Administrator',
    phone: '+49 123 456 7890',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'mechaniker@workshop.de',
    role: 'mechanic',
    first_name: 'Tom',
    last_name: 'Mechaniker',
    phone: '+49 987 654 3210',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    email: 'berater@workshop.de',
    role: 'service_advisor',
    first_name: 'Lisa',
    last_name: 'Serviceberaterin',
    phone: '+49 555 123 4567',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // Mock Customer Accounts
  {
    id: 'customer1',
    email: 'kunde@example.com',
    role: 'customer',
    first_name: 'Max',
    last_name: 'Mustermann',
    phone: '+49 170 1234567',
    customer_id: '507f1f77bcf86cd799439011', // Mock MongoDB ObjectId
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'customer2',
    email: 'maria.schmidt@email.de',
    role: 'customer',
    first_name: 'Maria',
    last_name: 'Schmidt',
    phone: '+49 175 9876543',
    customer_id: '507f1f77bcf86cd799439012',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'hussein-mahmoud',
    email: 'hussein.mahmoud@example.com',
    role: 'customer',
    first_name: 'Hussein',
    last_name: 'Mahmoud',
    phone: '+49 176 12345678',
    customer_id: '691d48caa6834bb53b9425ec', // Echte Customer-ID von Hussein Mahmoud
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const mockPasswords: Record<string, string> = {
  'admin@workshop.de': 'admin123',
  'mechaniker@workshop.de': 'mechaniker123',
  'berater@workshop.de': 'berater123',
  'kunde@example.com': 'kunde123',
  'maria.schmidt@email.de': 'kunde123',
  'hussein.mahmoud@example.com': 'kunde123',
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const mockSignIn = async (email: string, password: string): Promise<MockUser> => {
  // Versuche zuerst echtes Backend
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    if (response.ok) {
      const data = await response.json();
      // Konvertiere Backend-Response zu MockUser Format
      return {
        id: data.user.id,
        email: data.user.email,
        role: data.user.role,
        first_name: data.user.first_name,
        last_name: data.user.last_name,
        phone: data.user.phone,
        customer_id: data.user.customer_id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
  } catch (error) {
    console.log('Backend login failed, falling back to mock');
  }

  // Fallback zu Mock-Auth für Demo-Accounts
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const user = mockUsers.find(u => u.email === email);
  const correctPassword = mockPasswords[email];
  
  if (!user || password !== correctPassword) {
    throw new Error('Ungültige Anmeldedaten');
  }
  
  return user;
};

export const mockSignOut = async (): Promise<void> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
};

export const mockSignUp = async (
  email: string,
  password: string, // Wird nicht mehr verwendet, aber für Kompatibilität behalten
  userData: {
    first_name: string;
    last_name: string;
    phone: string;
    address?: string;
    city?: string;
    zip_code?: string;
  }
): Promise<MockUser> => {
  // Versuche zuerst echtes Backend
  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        phone: userData.phone,
        address: userData.address || '',
        city: userData.city || '',
        zip_code: userData.zip_code || ''
      })
    });

    if (response.ok) {
      const data = await response.json();
      // Konvertiere Backend-Response zu MockUser Format
      // Hinweis: Account ist noch nicht verifiziert, daher kein Login möglich
      return {
        id: data.account.id,
        email: data.account.email,
        role: 'customer',
        first_name: userData.first_name,
        last_name: userData.last_name,
        phone: userData.phone,
        customer_id: data.account.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Registrierung fehlgeschlagen');
    }
  } catch (error: any) {
    console.log('Backend registration failed, falling back to mock');
    // Fallback zu Mock-Auth für Demo-Accounts
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if email already exists
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      throw new Error('E-Mail-Adresse wird bereits verwendet');
    }

    // Passwort-Validierung entfernt - Passwort wird nach Verifizierung gesetzt
    // if (password.length < 8) {
    //   throw new Error('Passwort muss mindestens 8 Zeichen lang sein');
    // }

    // Create new customer user
    const newUser: MockUser = {
      id: `customer${mockUsers.length + 1}`,
      email,
      role: 'customer',
      first_name: userData.first_name,
      last_name: userData.last_name,
      phone: userData.phone,
      customer_id: new Date().getTime().toString(), // Mock ID
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Add to mock users (in real app, this would be a database operation)
    mockUsers.push(newUser);
    // Passwort wird nicht mehr gespeichert - wird nach Verifizierung gesetzt
    // mockPasswords[email] = password;

    return newUser;
  }
};

export const mockVerifyEmail = async (token: string): Promise<boolean> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In demo mode, always return true
  return true;
};

export const mockForgotPassword = async (email: string): Promise<void> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const user = mockUsers.find(u => u.email === email);
  if (!user) {
    throw new Error('E-Mail-Adresse nicht gefunden');
  }
  
  // In real app, send email with reset link
  console.log('Password reset email would be sent to:', email);
};

export const mockResetPassword = async (
  token: string,
  newPassword: string
): Promise<void> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  if (newPassword.length < 8) {
    throw new Error('Passwort muss mindestens 8 Zeichen lang sein');
  }
  
  // In demo mode, assume token is valid
  console.log('Password would be reset');
};