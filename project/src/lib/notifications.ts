export class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';

  private constructor() {
    this.checkPermission();
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private checkPermission() {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    this.permission = permission;
    return permission === 'granted';
  }

  async showNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (this.permission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) {
        console.warn('Notification permission denied');
        return;
      }
    }

    const defaultOptions: NotificationOptions = {
      icon: '/logo.png',
      badge: '/logo.png',
      requireInteraction: false,
      ...options
    };

    try {
      const notification = new Notification(title, defaultOptions);
      
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  showMessageNotification(sender: string, message: string, conversationId?: string) {
    this.showNotification(`Neue Nachricht von ${sender}`, {
      body: message,
      tag: conversationId || 'message',
      data: { conversationId }
    });
  }

  showCallNotification(caller: string, callType: 'incoming' | 'missed') {
    const title = callType === 'incoming' ? 'Eingehender Anruf' : 'Verpasster Anruf';
    this.showNotification(title, {
      body: `Von ${caller}`,
      tag: 'call',
      requireInteraction: callType === 'incoming'
    });
  }

  showAppointmentNotification(title: string, time: string) {
    this.showNotification('Termin-Erinnerung', {
      body: `${title} um ${time}`,
      tag: 'appointment',
      requireInteraction: true
    });
  }

  isSupported(): boolean {
    return 'Notification' in window;
  }

  getPermission(): NotificationPermission {
    return this.permission;
  }
}

export const notificationService = NotificationService.getInstance();