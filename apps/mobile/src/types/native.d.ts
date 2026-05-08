declare module 'react-native-config' {
  const Config: {
    API_BASE_URL?: string;
    APP_TIMEZONE?: string;
    LOCAL_ENCRYPTION_NAMESPACE?: string;
    ENABLE_SMS_FALLBACK?: string;
  };
  export default Config;
}

declare module 'react-native-voice' {
  export interface SpeechResultsEvent {
    value?: string[];
  }
  export interface SpeechErrorEvent {
    error?: { message?: string };
  }
  const Voice: {
    onSpeechResults?: (event: SpeechResultsEvent) => void;
    onSpeechError?: (event: SpeechErrorEvent) => void;
    start(locale: string): Promise<void>;
    stop(): Promise<void>;
    cancel(): Promise<void>;
    destroy(): Promise<void>;
    removeAllListeners(): void;
  };
  export default Voice;
}

declare module 'react-native-push-notification' {
  export interface PushNotificationObject {
    id?: string;
    channelId?: string;
    title?: string;
    message: string;
    date?: Date;
    allowWhileIdle?: boolean;
    actions?: string[];
    userInfo?: Record<string, string>;
  }
  const PushNotification: {
    configure(options: {
      onNotification?: (notification: { action?: string; userInfo?: Record<string, string> }) => void;
      requestPermissions?: boolean;
      popInitialNotification?: boolean;
    }): void;
    createChannel(options: { channelId: string; channelName: string; importance?: number }, callback: (created: boolean) => void): void;
    localNotificationSchedule(notification: PushNotificationObject): void;
    cancelLocalNotification(id: string): void;
  };
  export default PushNotification;
}

declare module 'react-native-calendar-events' {
  export interface CalendarEventReadable {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    notes?: string;
    calendar?: { id?: string };
  }
  const RNCalendarEvents: {
    requestPermissions(): Promise<'authorized' | 'denied' | 'restricted' | 'undetermined'>;
    authorizationStatus(): Promise<'authorized' | 'denied' | 'restricted' | 'undetermined'>;
    fetchAllEvents(startDate: string, endDate: string, calendars?: string[]): Promise<CalendarEventReadable[]>;
    saveEvent(title: string, details: { startDate: string; endDate: string; notes?: string; alarms?: Array<{ date: number }> }): Promise<string>;
  };
  export default RNCalendarEvents;
}

declare module '@react-native-documents/picker' {
  export interface PickedDocument {
    uri: string;
    name?: string | null;
    type?: string | null;
  }
  export function pick(options: { allowMultiSelection?: boolean; type?: string[] }): Promise<PickedDocument[]>;
  export const types: {
    xlsx: string;
    xls: string;
    csv: string;
  };
}
