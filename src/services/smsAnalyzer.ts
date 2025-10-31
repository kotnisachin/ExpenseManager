/**
 * SMS Analyzer Service - Local Storage Version
 * Analyzes SMS messages and stores detected expenses locally
 * Only saves to database when user accepts the expense
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DetectedExpense } from '../types/local';

const DETECTED_EXPENSES_KEY = 'detected_expenses';

interface SmsMessage {
  sender: string;
  content: string;
  timestamp: string;
}

interface ExpenseAnalysis {
  amount: number;
  description: string;
  merchant?: string;
  category?: string;
  confidence: number;
  isShared: boolean;
  participants?: string[];
  userShare?: number;
  totalAmount?: number;
}

class SmsAnalyzerService {
  /**
   * Analyze a single SMS message and store locally if expense detected
   */
  async analyzeSingleMessage(message: SmsMessage): Promise<DetectedExpense | null> {
    console.log('[SMS Analyzer] Analyzing message from:', message.sender);
    console.log('[SMS Analyzer] Content preview:', message.content.substring(0, 100));
    
    try {
      // Analyze message for expense
      const analysis = this.analyzeMessageContent(message.content);
      
      if (!analysis) {
        console.log('[SMS Analyzer] No expense detected');
        return null;
      }
      
      console.log('[SMS Analyzer] ✅ Expense detected:', {
        amount: analysis.amount,
        description: analysis.description,
        confidence: analysis.confidence,
      });
      
      // Create detected expense object
      const detectedExpense: DetectedExpense = {
        id: `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amount: analysis.amount,
        description: analysis.description,
        merchant: analysis.merchant,
        category: analysis.category,
        confidence: analysis.confidence,
        smsContent: message.content,
        smsSender: message.sender,
        smsTimestamp: message.timestamp,
        isShared: analysis.isShared,
        participants: analysis.participants,
        userShare: analysis.userShare,
        totalAmount: analysis.totalAmount,
        detectedAt: new Date().toISOString(),
      };
      
      // Save to local storage
      await this.saveDetectedExpense(detectedExpense);
      
      console.log('[SMS Analyzer] ✅ Saved locally:', detectedExpense.id);
      return detectedExpense;
    } catch (error) {
      console.error('[SMS Analyzer] Error analyzing message:', error);
      return null;
    }
  }
  
  /**
   * Get all detected expenses from local storage
   */
  async getDetectedExpenses(): Promise<DetectedExpense[]> {
    try {
      const stored = await AsyncStorage.getItem(DETECTED_EXPENSES_KEY);
      if (!stored) return [];
      
      const expenses: DetectedExpense[] = JSON.parse(stored);
      console.log(`[SMS Analyzer] Retrieved ${expenses.length} detected expenses from local storage`);
      return expenses;
    } catch (error) {
      console.error('[SMS Analyzer] Error reading detected expenses:', error);
      return [];
    }
  }
  
  /**
   * Save a detected expense to local storage
   */
  private async saveDetectedExpense(expense: DetectedExpense): Promise<void> {
    try {
      const existing = await this.getDetectedExpenses();
      const isDuplicate = existing.some((item) =>
        item.smsContent === expense.smsContent &&
        item.smsSender === expense.smsSender &&
        item.smsTimestamp === expense.smsTimestamp
      );

      const updated = isDuplicate ? existing : [expense, ...existing];
      await AsyncStorage.setItem(DETECTED_EXPENSES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('[SMS Analyzer] Error saving detected expense:', error);
      throw error;
    }
  }
  
  /**
   * Remove a detected expense from local storage (after accept/reject)
   */
  async removeDetectedExpense(expenseId: string): Promise<void> {
    try {
      const existing = await this.getDetectedExpenses();
      const filtered = existing.filter(e => e.id !== expenseId);
      await AsyncStorage.setItem(DETECTED_EXPENSES_KEY, JSON.stringify(filtered));
      console.log(`[SMS Analyzer] Removed expense ${expenseId} from local storage`);
    } catch (error) {
      console.error('[SMS Analyzer] Error removing detected expense:', error);
      throw error;
    }
  }
  
  /**
   * Clear all detected expenses from local storage
   */
  async clearAllDetectedExpenses(): Promise<void> {
    try {
      await AsyncStorage.removeItem(DETECTED_EXPENSES_KEY);
      console.log('[SMS Analyzer] Cleared all detected expenses');
    } catch (error) {
      console.error('[SMS Analyzer] Error clearing detected expenses:', error);
      throw error;
    }
  }
  
  /**
   * Analyze message content for expense patterns
   */
  private analyzeMessageContent(content: string): ExpenseAnalysis | null {
    // Look for amount patterns (Rs., ₹, INR, $)
    const amountRegex = /(?:Rs\.?|INR|₹|\$)\s*(\d+(?:,\d+)*(?:\.\d{2})?)|(\d+(?:,\d+)*(?:\.\d{2})?)\s*(?:Rs\.?|INR|₹|\$)/gi;
    const matches = content.match(amountRegex);
    
    if (!matches || matches.length === 0) {
      return null;
    }
    
    // Extract amount
    const amountStr = matches[0].replace(/[^\d.]/g, '');
    const amount = parseFloat(amountStr);
    
    // Filter out unrealistic amounts
    if (amount < 1 || amount > 1000000) {
      return null;
    }
    
    // Check for expense keywords
    const expenseKeywords = [
      'paid', 'spent', 'debited', 'purchase', 'transaction', 'payment',
      'charged', 'bill', 'invoice', 'transfer', 'withdrawn', 'debit', 'deducted'
    ];
    
    const hasExpenseKeyword = expenseKeywords.some(keyword => 
      content.toLowerCase().includes(keyword)
    );
    
    if (!hasExpenseKeyword) {
      return null; // Likely a credit/deposit
    }
    
    // Detect shared expense
    const isShared = /split|share|between|with|among|divided/i.test(content);
    const participants = this.extractParticipants(content);
    
    // Extract merchant and description
    const merchant = this.extractMerchant(content);
    const description = this.extractDescription(content, merchant);
    
    // Categorize
    const category = this.categorizeExpense(content);
    
    // Calculate confidence
    let confidence = 0.5;
    if (hasExpenseKeyword) confidence += 0.2;
    if (merchant) confidence += 0.15;
    if (category !== 'other') confidence += 0.1;
    if (amountStr.includes('.')) confidence += 0.05;
    confidence = Math.min(confidence, 1.0);
    
    return {
      amount: isShared ? amount / (participants.length || 1) : amount,
      description,
      merchant,
      category,
      confidence,
      isShared,
      participants: isShared ? participants : undefined,
      userShare: isShared ? amount / (participants.length || 1) : amount,
      totalAmount: isShared ? amount : amount,
    };
  }
  
  private extractParticipants(content: string): string[] {
    const participants: string[] = [];
    const commonNames = ['John', 'Sarah', 'Mike', 'Alex', 'Emma', 'David', 'Lisa', 'Tom', 'Anna'];
    
    commonNames.forEach(name => {
      if (content.toLowerCase().includes(name.toLowerCase())) {
        participants.push(name);
      }
    });
    
    return participants;
  }
  
  private extractMerchant(content: string): string | undefined {
    const merchants = [
      'Amazon', 'Flipkart', 'Swiggy', 'Zomato', 'Uber', 'Ola',
      'McDonald', 'Starbucks', 'Domino', 'Pizza Hut',
      'DMart', 'BigBasket', 'Walmart', 'Target',
      'Netflix', 'Spotify', 'Prime', 'Google', 'Apple'
    ];
    
    for (const merchant of merchants) {
      if (content.toLowerCase().includes(merchant.toLowerCase())) {
        return merchant;
      }
    }
    
    // Try pattern: "at XYZ" or "to XYZ"
    const merchantPattern = /(?:at|to|from)\s+([A-Z][A-Za-z0-9\s&]+?)(?:\s+(?:for|on|dated|Rs|INR|\$|₹)|$)/i;
    const match = content.match(merchantPattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 50);
    }
    
    return undefined;
  }
  
  private extractDescription(content: string, merchant?: string): string {
    // Remove amounts
    let desc = content.replace(/(?:Rs\.?|INR|₹|\$)\s*\d+(?:,\d+)*(?:\.\d{2})?|\d+(?:,\d+)*(?:\.\d{2})?)\s*(?:Rs\.?|INR|₹|\$)/gi, '');
    
    // Remove bank patterns
    desc = desc.replace(/(?:Dear|Hi|Hello)\s+(?:Customer|User|Sir|Madam)/gi, '');
    desc = desc.replace(/(?:Account|A\/c|Ac)\s+(?:No\.?|Number)?\s*\d+/gi, '');
    desc = desc.replace(/(?:on|dated|at)\s+\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}/gi, '');
    desc = desc.replace(/(?:Ref|Reference|Txn|Transaction)\s*(?:No\.?|Number|ID)?\s*:?\s*\w+/gi, '');
    
    // Clean up
    desc = desc.replace(/\s+/g, ' ').trim();
    const words = desc.split(' ').filter(w => w.length > 2);
    desc = words.slice(0, 10).join(' ');
    
    if (!desc && merchant) {
      desc = `Payment at ${merchant}`;
    }
    
    if (!desc) {
      desc = 'Expense from SMS';
    }
    
    return desc.substring(0, 200);
  }
  
  private categorizeExpense(content: string): string {
    const categories = {
      food: ['restaurant', 'food', 'lunch', 'dinner', 'breakfast', 'cafe', 'swiggy', 'zomato', 'mcdonald', 'pizza', 'starbucks'],
      transport: ['uber', 'ola', 'taxi', 'cab', 'ride', 'transport', 'fuel', 'petrol', 'gas'],
      shopping: ['amazon', 'flipkart', 'shop', 'store', 'mall', 'purchase', 'retail'],
      groceries: ['grocery', 'dmart', 'bigbasket', 'supermarket', 'vegetables'],
      entertainment: ['movie', 'cinema', 'netflix', 'spotify', 'prime', 'subscription', 'game'],
      bills: ['electricity', 'water', 'gas', 'internet', 'mobile', 'recharge', 'bill', 'utility'],
    };
    
    const lowerContent = content.toLowerCase();
    
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerContent.includes(keyword))) {
        return category;
      }
    }
    
    return 'other';
  }
}

export const smsAnalyzerService = new SmsAnalyzerService();
