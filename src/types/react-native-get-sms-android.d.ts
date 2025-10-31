/* eslint-disable @typescript-eslint/no-unused-vars */
declare module 'react-native-get-sms-android' {
  interface SmsFilter {
    box?: string;
    minDate?: number;
    maxDate?: number;
    maxCount?: number;
    read?: number;
    indexFrom?: number;
    address?: string;
    body?: string;
  }

  interface SmsMessage {
    _id: string;
    thread_id: string;
    address: string;
    person: string;
    date: string;
    date_sent: string;
    protocol: string;
    read: string;
    status: string;
    type: string;
    body: string;
    service_center: string;
    locked: string;
    error_code: string;
    sub_id: string;
    seen: string;
  }

  type FailCallback = (error: string) => void;
  type SuccessCallback = (count: number, smsList: string) => void;

  const SmsAndroid: {
    list(
      filter: string,
      fail: FailCallback,
      success: SuccessCallback
    ): void;
    
    autoSend(
      phoneNumber: string,
      message: string,
      fail: FailCallback,
      success: (message: string) => void
    ): void;
    
    delete(
      id: string,
      fail: FailCallback,
      success: (message: string) => void
    ): void;
  };

  export default SmsAndroid;
}

