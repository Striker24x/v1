const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Customer {
  id?: string;
  customer_number?: string;
  nfc_id?: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  zip_code: string;
  vehicles?: number;
  last_visit?: string;
}

interface Vehicle {
  license_plate: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  color?: string;
  mileage?: number;
}

interface CreateCustomerData {
  customer: Omit<Customer, 'id' | 'customer_number' | 'nfc_id' | 'vehicles' | 'last_visit'>;
  vehicle?: Vehicle;
}

export const api = {
  // Alle Kunden abrufen
  async getCustomers(): Promise<Customer[]> {
    const response = await fetch(`${API_URL}/api/customers`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kunden');
    }
    return response.json();
  },

  // Einzelnen Kunden abrufen
  async getCustomer(id: string): Promise<Customer> {
    const response = await fetch(`${API_URL}/api/customers/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen des Kunden');
    }
    return response.json();
  },

  // Neuen Kunden erstellen
  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    const response = await fetch(`${API_URL}/api/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen des Kunden');
    }
    return response.json();
  },

  // Kunden aktualisieren
  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    const response = await fetch(`${API_URL}/api/customers/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ customer: data }),
    });
    
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Kunden');
    }
    return response.json();
  },

  // Kunden löschen
  async deleteCustomer(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/customers/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Fehler beim Löschen des Kunden');
    }
  },

  // Vehicles API
  async getVehicles(): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/vehicles`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Fahrzeuge');
    }
    return response.json();
  },

  async getVehicle(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/vehicles/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen des Fahrzeugs');
    }
    return response.json();
  },

  async updateVehicle(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/vehicles/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Fahrzeugs');
    }
    return response.json();
  },

  async deleteVehicle(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/vehicles/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Fehler beim Löschen des Fahrzeugs');
    }
  },

  // Health Check
  async healthCheck(): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) {
      throw new Error('API nicht erreichbar');
    }
    return response.json();
  },

  // Conversations API
  async getConversations(params?: { status?: string; customer_id?: string; channel?: string }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/conversations?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Konversationen');
    }
    return response.json();
  },

  async getConversation(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/conversations/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Konversation');
    }
    return response.json();
  },

  async getCustomerConversations(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/conversations/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundenkonversationen');
    }
    return response.json();
  },

  async createConversation(data: { customer_id: string; channel?: string; metadata?: any }): Promise<any> {
    const response = await fetch(`${API_URL}/api/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen der Konversation');
    }
    return response.json();
  },

  async updateConversation(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/conversations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren der Konversation');
    }
    return response.json();
  },

  async archiveConversation(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/conversations/${id}/archive`, {
      method: 'PATCH',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Archivieren der Konversation');
    }
    return response.json();
  },

  async deleteConversation(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/conversations/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Löschen der Konversation');
    }
  },

  // Messages API
  async getMessages(conversationId: string, params?: { limit?: number; skip?: number }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/messages/conversation/${conversationId}?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Nachrichten');
    }
    return response.json();
  },

  async createMessage(data: {
    conversation_id: string;
    sender_id: string;
    sender_type: 'customer' | 'staff';
    content: string;
    message_type?: string;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Senden der Nachricht');
    }
    return response.json();
  },

  async markMessageAsRead(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/messages/${id}/read`, {
      method: 'PATCH',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Markieren der Nachricht');
    }
    return response.json();
  },

  async markConversationMessagesAsRead(conversationId: string, userType: 'customer' | 'staff'): Promise<any> {
    const response = await fetch(`${API_URL}/api/messages/conversation/${conversationId}/read`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_type: userType }),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Markieren der Nachrichten');
    }
    return response.json();
  },

  async getUnreadCount(userId: string, userType: 'customer' | 'staff'): Promise<{ unreadCount: number }> {
    const response = await fetch(`${API_URL}/api/messages/unread/count?user_id=${userId}&user_type=${userType}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der ungelesenen Nachrichten');
    }
    return response.json();
  },

  // Contact History API
  async getContactHistory(params?: {
    customer_id?: string;
    contact_type?: string;
    status?: string;
    staff_id?: string;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/contact-history?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kontakthistorie');
    }
    return response.json();
  },

  async getCustomerContactHistory(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/contact-history/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundenkontakthistorie');
    }
    return response.json();
  },

  async createContactHistory(data: {
    customer_id: string;
    staff_id?: string;
    contact_type: string;
    direction: 'incoming' | 'outgoing';
    status?: string;
    subject?: string;
    notes?: string;
    duration?: number;
    contact_details?: any;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/contact-history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen der Kontakthistorie');
    }
    return response.json();
  },

  async updateContactHistory(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/contact-history/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren der Kontakthistorie');
    }
    return response.json();
  },

  async getContactHistoryStats(params?: {
    customer_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/contact-history/stats/summary?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kontaktstatistiken');
    }
    return response.json();
  },

  // Quotes API
  async getQuotes(params?: { customer_id?: string; status?: string }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/quotes?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Angebote');
    }
    return response.json();
  },

  async getQuote(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/quotes/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen des Angebots');
    }
    return response.json();
  },

  async getCustomerQuotes(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/quotes/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundenangebote');
    }
    return response.json();
  },

  async createQuote(data: {
    customer_id: string;
    vehicle_id?: string;
    quote_number?: string;
    items: Array<{
      description: string;
      quantity: number;
      unit_price: number;
      tax_rate?: number;
    }>;
    notes?: string;
    valid_until?: Date;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/quotes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen des Angebots');
    }
    return response.json();
  },

  async updateQuote(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/quotes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Angebots');
    }
    return response.json();
  },

  async deleteQuote(id: string): Promise<void> {
    console.log('🗑️ Frontend: Deleting quote:', id);
    
    // Benutzerrolle aus localStorage abrufen für Berechtigungsprüfung
    const mockSession = localStorage.getItem('mockSession');
    let userRole = 'customer'; // Standard-Rolle
    
    if (mockSession) {
      try {
        const userData = JSON.parse(mockSession);
        userRole = userData.role || 'customer';
        console.log('👤 Frontend: User role from session:', userRole);
      } catch (error) {
        console.warn('⚠️ Frontend: Could not parse user session for role');
      }
    } else {
      console.log('⚠️ Frontend: No mock session found, using default role:', userRole);
    }

    const response = await fetch(`${API_URL}/api/quotes/${id}`, {
      method: 'DELETE',
      headers: {
        'x-user-role': userRole,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📡 Frontend: DELETE response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Fehler beim Löschen des Angebots' }));
      console.error('❌ Frontend: Delete error:', errorData);
      throw new Error(errorData.error || 'Fehler beim Löschen des Angebots');
    }
    
    console.log('✅ Frontend: Quote deleted successfully');
  },

  async updateQuoteStatus(id: string, status: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/quotes/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Angebotsstatus');
    }
    return response.json();
  },

  // Repair Orders API
  async getRepairOrders(params?: { customer_id?: string; vehicle_id?: string; status?: string }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/repair-orders?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Aufträge');
    }
    return response.json();
  },

  async getRepairOrder(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/repair-orders/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen des Auftrags');
    }
    return response.json();
  },

  async getCustomerRepairOrders(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/repair-orders/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundenaufträge');
    }
    return response.json();
  },

  async createRepairOrder(data: {
    customer_id: string;
    vehicle_id: string;
    order_number?: string;
    description: string;
    labor_hours?: Array<{
      description: string;
      hours: number;
      hourly_rate: number;
    }>;
    parts_used?: Array<{
      part_number: string;
      description: string;
      quantity: number;
      unit_price: number;
    }>;
    notes?: string;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/repair-orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen des Auftrags');
    }
    return response.json();
  },

  async updateRepairOrder(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/repair-orders/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Auftrags');
    }
    return response.json();
  },

  async deleteRepairOrder(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/repair-orders/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Löschen des Auftrags');
    }
  },

  async updateRepairOrderStatus(id: string, status: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/repair-orders/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Auftragsstatus');
    }
    return response.json();
  },

  // Invoices API
  async getInvoices(params?: { customer_id?: string; status?: string }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/invoices?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Rechnungen');
    }
    return response.json();
  },

  async getInvoice(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/invoices/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Rechnung');
    }
    return response.json();
  },

  async getCustomerInvoices(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/invoices/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundenrechnungen');
    }
    return response.json();
  },

  async createInvoice(data: {
    customer_id: string;
    repair_order_id?: string;
    invoice_number?: string;
    items: Array<{
      description: string;
      quantity: number;
      unit_price: number;
      tax_rate?: number;
    }>;
    due_date?: Date;
    notes?: string;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/invoices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen der Rechnung');
    }
    return response.json();
  },

  async updateInvoice(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/invoices/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren der Rechnung');
    }
    return response.json();
  },

  async deleteInvoice(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/invoices/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Löschen der Rechnung');
    }
  },

  async addPayment(id: string, data: {
    amount: number;
    payment_method: string;
    payment_date?: Date;
    reference?: string;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/invoices/${id}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Hinzufügen der Zahlung');
    }
    return response.json();
  },

  async updateInvoiceStatus(id: string, status: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/invoices/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Rechnungsstatus');
    }
    return response.json();
  },

  // Appointments API
  async getAppointments(params?: {
    customer_id?: string;
    vehicle_id?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/appointments?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Termine');
    }
    return response.json();
  },

  async getAppointment(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/appointments/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen des Termins');
    }
    return response.json();
  },

  async getCustomerAppointments(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/appointments/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundentermine');
    }
    return response.json();
  },

  async createAppointment(data: {
    customer_id: string;
    vehicle_id?: string;
    appointment_type: string;
    scheduled_date: Date;
    duration_minutes?: number;
    description?: string;
    notes?: string;
    reminder_sent?: boolean;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen des Termins');
    }
    return response.json();
  },

  async updateAppointment(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/appointments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Termins');
    }
    return response.json();
  },

  async deleteAppointment(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/appointments/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Löschen des Termins');
    }
  },

  async updateAppointmentStatus(id: string, status: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren des Terminstatus');
    }
    return response.json();
  },

  // Notes API
  async getNotes(params?: {
    customer_id?: string;
    vehicle_id?: string;
    priority?: string;
    is_pinned?: boolean;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams(params as any);
    const response = await fetch(`${API_URL}/api/notes?${queryParams}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Notizen');
    }
    return response.json();
  },

  async getNote(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/notes/${id}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Notiz');
    }
    return response.json();
  },

  async getCustomerNotes(customerId: string): Promise<any[]> {
    const response = await fetch(`${API_URL}/api/notes/customer/${customerId}`);
    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Kundennotizen');
    }
    return response.json();
  },

  async createNote(data: {
    customer_id: string;
    vehicle_id?: string;
    title: string;
    content: string;
    priority?: string;
    tags?: string[];
    is_pinned?: boolean;
    visible_to_customer?: boolean;
    expires_at?: Date;
  }): Promise<any> {
    const response = await fetch(`${API_URL}/api/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Erstellen der Notiz');
    }
    return response.json();
  },

  async updateNote(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_URL}/api/notes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Fehler beim Aktualisieren der Notiz');
    }
    return response.json();
  },

  async deleteNote(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/notes/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Löschen der Notiz');
    }
  },

  async toggleNotePin(id: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/notes/${id}/pin`, {
      method: 'PATCH',
    });
    if (!response.ok) {
      throw new Error('Fehler beim Anheften/Lösen der Notiz');
    }
    return response.json();
  },
};

export default api;