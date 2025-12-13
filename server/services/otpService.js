import crypto from 'crypto';
import CryptoJS from 'crypto-js';

/**
 * OTP Service - Secure phone verification
 * 
 * In production, integrate with:
 * - Twilio SMS
 * - MSG91
 * - AWS SNS
 * - Firebase Auth
 */

class OTPService {
  constructor() {
    this.otpStore = new Map(); // In production, use Redis
    this.otpLength = 6;
    this.otpExpiry = 5 * 60 * 1000; // 5 minutes
    this.maxAttempts = 3;
    this.resendCooldown = 30 * 1000; // 30 seconds
  }

  /**
   * Generate a secure OTP
   */
  generateOTP() {
    // Cryptographically secure random number
    const buffer = crypto.randomBytes(4);
    const num = buffer.readUInt32BE(0);
    const otp = String(num % 1000000).padStart(this.otpLength, '0');
    return otp;
  }

  /**
   * Hash OTP for secure storage
   */
  hashOTP(otp, phone) {
    const secret = process.env.OTP_SECRET || 'shreeji-property-secret';
    return CryptoJS.SHA256(`${otp}:${phone}:${secret}`).toString();
  }

  /**
   * Send OTP to phone number
   * @param {string} phone - 10-digit Indian mobile number
   * @returns {Object} - { success, message, expiresIn }
   */
  async sendOTP(phone) {
    try {
      // Validate phone number
      if (!/^[6-9]\d{9}$/.test(phone)) {
        return { success: false, message: 'Invalid phone number' };
      }

      // Check if cooldown period is active
      const existing = this.otpStore.get(phone);
      if (existing && Date.now() - existing.sentAt < this.resendCooldown) {
        const waitTime = Math.ceil((this.resendCooldown - (Date.now() - existing.sentAt)) / 1000);
        return { 
          success: false, 
          message: `Please wait ${waitTime} seconds before requesting new OTP`,
          waitTime 
        };
      }

      // Generate OTP
      const otp = this.generateOTP();
      const hashedOTP = this.hashOTP(otp, phone);
      const expiresAt = Date.now() + this.otpExpiry;

      // Store OTP data
      this.otpStore.set(phone, {
        hashedOTP,
        expiresAt,
        attempts: 0,
        sentAt: Date.now(),
      });

      // In production, send SMS via Twilio/MSG91
      // For now, log to console (remove in production)
      if (process.env.NODE_ENV !== 'production') {
        console.log(`📱 OTP for ${phone}: ${otp}`);
      }

      // TODO: Integrate with SMS provider
      // await this.sendSMS(phone, `Your Shreeji Property verification code is: ${otp}. Valid for 5 minutes.`);

      return {
        success: true,
        message: 'OTP sent successfully',
        expiresIn: this.otpExpiry / 1000,
        // Remove this in production - only for testing
        ...(process.env.NODE_ENV !== 'production' && { otp }),
      };

    } catch (error) {
      console.error('OTP Send Error:', error);
      return { success: false, message: 'Failed to send OTP. Please try again.' };
    }
  }

  /**
   * Verify OTP
   * @param {string} phone - Phone number
   * @param {string} otp - User-entered OTP
   * @returns {Object} - { success, message, token? }
   */
  async verifyOTP(phone, otp) {
    try {
      const stored = this.otpStore.get(phone);

      if (!stored) {
        return { success: false, message: 'OTP not found. Please request a new one.' };
      }

      // Check if expired
      if (Date.now() > stored.expiresAt) {
        this.otpStore.delete(phone);
        return { success: false, message: 'OTP expired. Please request a new one.' };
      }

      // Check max attempts
      if (stored.attempts >= this.maxAttempts) {
        this.otpStore.delete(phone);
        return { success: false, message: 'Maximum attempts exceeded. Please request a new OTP.' };
      }

      // Verify OTP
      const hashedInput = this.hashOTP(otp, phone);
      
      if (hashedInput !== stored.hashedOTP) {
        stored.attempts += 1;
        this.otpStore.set(phone, stored);
        const remaining = this.maxAttempts - stored.attempts;
        return { 
          success: false, 
          message: `Invalid OTP. ${remaining} attempt(s) remaining.`,
          attemptsRemaining: remaining 
        };
      }

      // OTP verified successfully
      this.otpStore.delete(phone);

      // Generate verification token
      const verificationToken = this.generateVerificationToken(phone);

      return {
        success: true,
        message: 'Phone number verified successfully',
        verificationToken,
      };

    } catch (error) {
      console.error('OTP Verify Error:', error);
      return { success: false, message: 'Verification failed. Please try again.' };
    }
  }

  /**
   * Generate verification token after successful OTP verification
   */
  generateVerificationToken(phone) {
    const payload = {
      phone,
      verified: true,
      timestamp: Date.now(),
    };
    const secret = process.env.VERIFICATION_SECRET || 'shreeji-verification-secret';
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(payload), secret).toString();
    return encrypted;
  }

  /**
   * Validate verification token
   */
  validateVerificationToken(token) {
    try {
      const secret = process.env.VERIFICATION_SECRET || 'shreeji-verification-secret';
      const decrypted = CryptoJS.AES.decrypt(token, secret).toString(CryptoJS.enc.Utf8);
      const payload = JSON.parse(decrypted);
      
      // Token valid for 1 hour
      if (Date.now() - payload.timestamp > 60 * 60 * 1000) {
        return { valid: false, message: 'Verification expired' };
      }

      return { valid: true, phone: payload.phone };
    } catch (error) {
      return { valid: false, message: 'Invalid verification token' };
    }
  }

  /**
   * Send SMS via provider (to be implemented)
   */
  async sendSMS(phone, message) {
    // Twilio implementation
    if (process.env.TWILIO_ACCOUNT_SID) {
      const twilio = await import('twilio');
      const client = twilio.default(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
      
      await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`,
      });
    }
    
    // MSG91 implementation (popular in India)
    // if (process.env.MSG91_AUTH_KEY) {
    //   const response = await fetch('https://api.msg91.com/api/v5/otp', {
    //     method: 'POST',
    //     headers: {
    //       'authkey': process.env.MSG91_AUTH_KEY,
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({
    //       mobile: `91${phone}`,
    //       template_id: process.env.MSG91_TEMPLATE_ID,
    //       otp: otp,
    //     }),
    //   });
    // }
  }
}

// Singleton instance
const otpService = new OTPService();
export default otpService;

