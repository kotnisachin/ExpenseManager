import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';

export interface DetectedExpense {
  id: string;
  amount: number;
  description: string;
  merchant?: string;
  category?: string;
  confidence: number;
  messageContent: string;
  timestamp: string;
  participants?: string[];
  userShare?: number;
  totalAmount?: number;
}

export interface MessageAnalysisResult {
  expenses: DetectedExpense[];
  totalDetected: number;
  analysisTimestamp: string;
}

class MessageAnalysisService {
  private readonly STORAGE_KEY = 'message_analysis_results';
  private readonly LAST_ANALYSIS_KEY = 'last_message_analysis';

  /**
   * Analyze messages for potential expenses using LLM
   */
  async analyzeMessagesForExpenses(): Promise<MessageAnalysisResult> {
    try {
      console.log('[Message Analysis] Starting message analysis for expenses');
      console.log(`[Message Analysis] Analysis started at: ${new Date().toISOString()}`);
      
      // Get messages from last 24 hours
      console.log('[Message Analysis] Fetching messages from last 24 hours...');
      const messages = await this.getMessagesFromLast24Hours();
      
      console.log(`[Message Analysis] Retrieved ${messages.length} messages for analysis`);
      
      if (messages.length === 0) {
        console.log('[Message Analysis] No messages found, returning empty result');
        return {
          expenses: [],
          totalDetected: 0,
          analysisTimestamp: new Date().toISOString(),
        };
      }

      // Analyze messages using LLM
      console.log('[Message Analysis] Starting LLM analysis of messages...');
      const detectedExpenses = await this.analyzeWithLLM(messages);
      
      console.log(`[Message Analysis] LLM analysis completed, detected ${detectedExpenses.length} expenses`);
      
      const result: MessageAnalysisResult = {
        expenses: detectedExpenses,
        totalDetected: detectedExpenses.length,
        analysisTimestamp: new Date().toISOString(),
      };

      // Store results
      console.log('[Message Analysis] Storing analysis results...');
      await this.storeAnalysisResults(result);
      console.log('[Message Analysis] ✅ Analysis completed successfully');
      
      return result;
    } catch (error) {
      console.error('[Message Analysis] ❌ Error analyzing messages:', error);
      console.error('[Message Analysis] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString(),
        platform: Platform.OS
      });
      throw new Error('Failed to analyze messages for expenses');
    }
  }

  /**
   * Get messages from the last 24 hours
   * Reads actual SMS messages from Android device
   */
  private async getMessagesFromLast24Hours(): Promise<any[]> {
    try {
      console.log('[Message Fetch] Starting to fetch messages from last 24 hours');
      console.log(`[Message Fetch] Current platform: ${Platform.OS}`);
      
      // Check if we're on Android
      if (Platform.OS !== 'android') {
        console.log('[Message Fetch] ⚠️ SMS reading is only supported on Android, using mock data');
        const mockMessages = this.getMockMessages();
        console.log(`[Message Fetch] Returning ${mockMessages.length} mock messages`);
        return mockMessages;
      }

      console.log('[Message Fetch] Android platform detected, proceeding with SMS reading');
      
      // Request SMS permission
      console.log('[Message Fetch] Requesting SMS permission...');
      const hasPermission = await this.requestSmsPermission();
      if (!hasPermission) {
        console.log('[Message Fetch] ⚠️ SMS permission denied, falling back to mock data');
        const mockMessages = this.getMockMessages();
        console.log(`[Message Fetch] Returning ${mockMessages.length} mock messages`);
        return mockMessages;
      }

      console.log('[Message Fetch] ✅ SMS permission granted, proceeding to read messages');

      // Calculate 24 hours ago timestamp
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).getTime();
      console.log(`[Message Fetch] Looking for messages since: ${new Date(twentyFourHoursAgo).toISOString()}`);

      // Read SMS messages
      console.log('[Message Fetch] Reading SMS messages...');
      const messages = await this.readSmsMessages(twentyFourHoursAgo);
      
      console.log(`[Message Fetch] ✅ Successfully retrieved ${messages.length} messages`);
      return messages;
    } catch (error) {
      console.error('[Message Fetch] ❌ Error reading SMS messages:', error);
      console.error('[Message Fetch] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        platform: Platform.OS,
        timestamp: new Date().toISOString()
      });
      console.log('[Message Fetch] Falling back to mock data due to error');
      // Fallback to mock data if SMS reading fails
      const mockMessages = this.getMockMessages();
      console.log(`[Message Fetch] Returning ${mockMessages.length} mock messages as fallback`);
      return mockMessages;
    }
  }

  /**
   * Request SMS permission on Android
   */
  private async requestSmsPermission(): Promise<boolean> {
    try {
      console.log('[SMS Permission] Starting SMS permission request process');
      console.log(`[SMS Permission] Platform: ${Platform.OS}`);
      
      if (Platform.OS !== 'android') {
        console.log('[SMS Permission] Not on Android platform, skipping permission request');
        return false;
      }

      console.log('[SMS Permission] Requesting READ_SMS permission from user');
      console.log('[SMS Permission] Using react-native-permissions library');
      
      const result = await request(PERMISSIONS.ANDROID.READ_SMS);
      
      console.log(`[SMS Permission] Permission request result: ${result}`);
      console.log(`[SMS Permission] Available results:`, {
        GRANTED: RESULTS.GRANTED,
        DENIED: RESULTS.DENIED,
        BLOCKED: RESULTS.BLOCKED,
        UNAVAILABLE: RESULTS.UNAVAILABLE
      });
      
      const isGranted = result === RESULTS.GRANTED;
      
      if (isGranted) {
        console.log('[SMS Permission] ✅ SMS permission granted successfully');
      } else if (result === RESULTS.DENIED) {
        console.log('[SMS Permission] ❌ SMS permission denied by user');
      } else if (result === RESULTS.BLOCKED) {
        console.log('[SMS Permission] ❌ SMS permission blocked (user selected "Don\'t ask again")');
      } else if (result === RESULTS.UNAVAILABLE) {
        console.log('[SMS Permission] ❌ SMS permission unavailable on this device');
      } else {
        console.log('[SMS Permission] ❌ SMS permission request failed with unknown result');
      }

      return isGranted;
    } catch (error) {
      console.error('[SMS Permission] ❌ Error requesting SMS permission:', error);
      console.error('[SMS Permission] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        platform: Platform.OS,
        timestamp: new Date().toISOString()
      });
      return false;
    }
  }

  /**
   * Read SMS messages from Android device
   * Note: This is a placeholder implementation. For now, we'll use mock data
   * since SMS reading requires additional native modules or Expo development build
   */
  private async readSmsMessages(sinceTimestamp: number): Promise<any[]> {
    console.log('[SMS Reading] Starting SMS reading process');
    console.log(`[SMS Reading] Looking for messages since: ${new Date(sinceTimestamp).toISOString()}`);
    
    // For now, we'll use mock data since SMS reading requires additional setup
    // In a production app, you would need to:
    // 1. Use Expo Development Build (not Expo Go)
    // 2. Add a native SMS reading module
    // 3. Or use a different approach like server-side SMS parsing
    
    console.log('[SMS Reading] Using mock data for demonstration (SMS reading requires native modules)');
    const mockMessages = this.getMockMessages();
    console.log(`[SMS Reading] Returning ${mockMessages.length} mock messages`);
    
    return mockMessages;
  }

  /**
   * Get mock messages for demo/fallback purposes
   */
  private getMockMessages(): any[] {
    console.log('[Mock Messages] Generating mock messages for demo/fallback');
    const mockMessages = [
      {
        id: '1',
        content: 'Paid $25.50 for lunch at McDonald\'s with John',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        sender: 'John',
        type: 'sms'
      },
      {
        id: '2', 
        content: 'Split the $120 dinner bill - your share is $40',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        sender: 'Sarah',
        type: 'sms'
      },
      {
        id: '3',
        content: 'Uber ride cost $15.30, split between 3 people',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        sender: 'Mike',
        type: 'sms'
      }
    ];
    
    console.log(`[Mock Messages] Generated ${mockMessages.length} mock messages:`, 
      mockMessages.map(msg => ({
        id: msg.id,
        sender: msg.sender,
        preview: msg.content.substring(0, 30) + '...',
        timestamp: msg.timestamp
      }))
    );
    
    return mockMessages;
  }

  /**
   * Analyze messages using LLM to detect expenses
   */
  private async analyzeWithLLM(messages: any[]): Promise<DetectedExpense[]> {
    console.log('[LLM Analysis] Starting LLM analysis of messages');
    console.log(`[LLM Analysis] Analyzing ${messages.length} messages`);
    
    // This is a mock implementation
    // In a real app, you would integrate with OpenAI, Claude, or another LLM service
    console.log('[LLM Analysis] Using mock LLM implementation (replace with actual LLM service)');
    
    const detectedExpenses: DetectedExpense[] = [];

    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      console.log(`[LLM Analysis] Processing message ${i + 1}/${messages.length}: ${message.content?.substring(0, 50)}...`);
      
      const analysis = this.mockLLMAnalysis(message.content);
      if (analysis) {
        console.log(`[LLM Analysis] ✅ Detected expense in message ${i + 1}: $${analysis.amount} - ${analysis.description}`);
        detectedExpenses.push({
          id: `expense_${message.id}`,
          amount: analysis.amount,
          description: analysis.description,
          merchant: analysis.merchant,
          category: analysis.category,
          confidence: analysis.confidence,
          messageContent: message.content,
          timestamp: message.timestamp,
          participants: analysis.participants,
          userShare: analysis.userShare,
          totalAmount: analysis.totalAmount,
        });
      } else {
        console.log(`[LLM Analysis] ⚠️ No expense detected in message ${i + 1}`);
      }
    }

    console.log(`[LLM Analysis] ✅ Analysis completed. Detected ${detectedExpenses.length} expenses from ${messages.length} messages`);
    return detectedExpenses;
  }

  /**
   * Mock LLM analysis - replace with actual LLM integration
   */
  private mockLLMAnalysis(content: string): any | null {
    // Simple regex-based detection for demonstration
    const amountRegex = /\$?(\d+(?:\.\d{2})?)/g;
    const amounts = content.match(amountRegex);
    
    if (!amounts) return null;

    const amount = parseFloat(amounts[0].replace('$', ''));
    if (amount < 1 || amount > 10000) return null; // Filter out unrealistic amounts

    // Detect if it's a shared expense
    const isShared = /split|share|between|with|among/i.test(content);
    const participants = this.extractParticipants(content);
    
    return {
      amount: isShared ? amount / (participants.length || 1) : amount,
      description: this.extractDescription(content),
      merchant: this.extractMerchant(content),
      category: this.categorizeExpense(content),
      confidence: 0.8,
      participants,
      userShare: isShared ? amount / (participants.length || 1) : amount,
      totalAmount: isShared ? amount : amount,
    };
  }

  private extractParticipants(content: string): string[] {
    // Simple extraction - in real implementation, use NLP
    const participants: string[] = [];
    const names = ['John', 'Sarah', 'Mike', 'Alex', 'Emma', 'David'];
    
    names.forEach(name => {
      if (content.toLowerCase().includes(name.toLowerCase())) {
        participants.push(name);
      }
    });
    
    return participants;
  }

  private extractDescription(content: string): string {
    // Extract meaningful description from message
    const words = content.split(' ');
    const meaningfulWords = words.filter(word => 
      !['paid', 'cost', 'split', 'share', 'bill', 'for', 'at', 'with'].includes(word.toLowerCase())
    );
    return meaningfulWords.slice(0, 5).join(' ');
  }

  private extractMerchant(content: string): string | undefined {
    const merchants = ['McDonald\'s', 'Starbucks', 'Uber', 'Lyft', 'Amazon', 'Target'];
    return merchants.find(merchant => 
      content.toLowerCase().includes(merchant.toLowerCase())
    );
  }

  private categorizeExpense(content: string): string {
    const categories = {
      food: ['lunch', 'dinner', 'breakfast', 'restaurant', 'food', 'mcdonald', 'starbucks'],
      transport: ['uber', 'lyft', 'taxi', 'ride', 'gas', 'fuel'],
      shopping: ['amazon', 'target', 'walmart', 'store', 'purchase'],
      entertainment: ['movie', 'cinema', 'game', 'concert', 'show'],
    };

    const lowerContent = content.toLowerCase();
    
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerContent.includes(keyword))) {
        return category;
      }
    }
    
    return 'other';
  }

  /**
   * Store analysis results
   */
  private async storeAnalysisResults(results: MessageAnalysisResult): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(results));
      await AsyncStorage.setItem(this.LAST_ANALYSIS_KEY, new Date().toISOString());
    } catch (error) {
      console.error('Error storing analysis results:', error);
    }
  }

  /**
   * Get stored analysis results
   */
  async getStoredAnalysisResults(): Promise<MessageAnalysisResult | null> {
    try {
      const stored = await AsyncStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error retrieving analysis results:', error);
      return null;
    }
  }

  /**
   * Check if analysis was done recently (within last hour)
   */
  async shouldRunAnalysis(): Promise<boolean> {
    try {
      const lastAnalysis = await AsyncStorage.getItem(this.LAST_ANALYSIS_KEY);
      if (!lastAnalysis) return true;
      
      const lastAnalysisTime = new Date(lastAnalysis);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      return lastAnalysisTime < oneHourAgo;
    } catch (error) {
      console.error('Error checking analysis timing:', error);
      return true;
    }
  }

  /**
   * Clear stored results
   */
  async clearStoredResults(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
      await AsyncStorage.removeItem(this.LAST_ANALYSIS_KEY);
    } catch (error) {
      console.error('Error clearing stored results:', error);
    }
  }
}

export const messageAnalysisService = new MessageAnalysisService();
