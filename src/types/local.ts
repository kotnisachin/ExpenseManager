// Local storage types (not stored in database until accepted)

export interface DetectedExpense {
  id: string;
  amount: number;
  description: string;
  merchant?: string;
  category?: string;
  confidence: number;
  smsContent: string;
  smsSender: string;
  smsTimestamp: string;
  isShared: boolean;
  participants?: string[];
  userShare?: number;
  totalAmount?: number;
  detectedAt: string;
}

