export const smsService = {
  sendSMS: async (phone: string, text: string): Promise<boolean> => {
    // Mock SMS provider integration
    console.log(`📱 [SMS DISPATCH] Sent to ${phone}: ${text}`);
    return true;
  }
};
