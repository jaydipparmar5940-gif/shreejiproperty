import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import CryptoJS from 'crypto-js';
import sharp from 'sharp';

/**
 * Document Service - Secure document handling
 * 
 * Features:
 * - File encryption at rest
 * - Integrity verification via SHA-256 hash
 * - Secure signed URLs
 * - Image optimization
 * - Virus scanning integration point
 */

class DocumentService {
  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
    this.encryptionKey = process.env.DOCUMENT_ENCRYPTION_KEY || 'shreeji-doc-encryption-key';
    this.allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.sensitiveDocTypes = ['7_12', '8a', 'property_card', 'id_proof', 'agreement'];
  }

  /**
   * Initialize upload directories
   */
  async init() {
    const dirs = [
      this.uploadDir,
      `${this.uploadDir}/documents`,
      `${this.uploadDir}/photos`,
      `${this.uploadDir}/temp`,
      `${this.uploadDir}/encrypted`,
    ];

    for (const dir of dirs) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  /**
   * Generate SHA-256 hash of file for integrity verification
   */
  async generateFileHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  /**
   * Generate secure filename
   */
  generateSecureFilename(originalName, docType) {
    const ext = path.extname(originalName).toLowerCase();
    const timestamp = Date.now();
    const random = crypto.randomBytes(8).toString('hex');
    return `${docType}_${timestamp}_${random}${ext}`;
  }

  /**
   * Validate file before processing
   */
  validateFile(file) {
    const errors = [];

    if (!file || !file.buffer) {
      errors.push('No file provided');
      return { valid: false, errors };
    }

    if (file.size > this.maxFileSize) {
      errors.push(`File size exceeds ${this.maxFileSize / (1024 * 1024)}MB limit`);
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      errors.push(`File type ${file.mimetype} not allowed`);
    }

    // Check magic bytes for additional security
    const magicBytes = file.buffer.slice(0, 4).toString('hex');
    const validMagicBytes = {
      'application/pdf': '25504446',
      'image/jpeg': 'ffd8ff',
      'image/png': '89504e47',
    };

    // Basic magic byte validation
    if (file.mimetype === 'application/pdf' && !magicBytes.startsWith('2550')) {
      errors.push('Invalid PDF file');
    }
    if (file.mimetype === 'image/jpeg' && !magicBytes.startsWith('ffd8')) {
      errors.push('Invalid JPEG file');
    }
    if (file.mimetype === 'image/png' && !magicBytes.startsWith('8950')) {
      errors.push('Invalid PNG file');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Encrypt file buffer for sensitive documents
   */
  encryptFile(buffer, documentSpecificKey) {
    const key = `${this.encryptionKey}:${documentSpecificKey}`;
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', crypto.scryptSync(key, 'salt', 32), iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    
    // Prepend IV to encrypted data
    return Buffer.concat([iv, encrypted]);
  }

  /**
   * Decrypt file buffer
   */
  decryptFile(encryptedBuffer, documentSpecificKey) {
    const key = `${this.encryptionKey}:${documentSpecificKey}`;
    const iv = encryptedBuffer.slice(0, 16);
    const encrypted = encryptedBuffer.slice(16);
    const decipher = crypto.createDecipheriv('aes-256-cbc', crypto.scryptSync(key, 'salt', 32), iv);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]);
  }

  /**
   * Optimize image before storage
   */
  async optimizeImage(buffer, mimetype) {
    if (!mimetype.startsWith('image/')) {
      return buffer;
    }

    try {
      let sharpInstance = sharp(buffer);
      
      // Get image metadata
      const metadata = await sharpInstance.metadata();
      
      // Resize if too large (max 2000px on longest side)
      if (metadata.width > 2000 || metadata.height > 2000) {
        sharpInstance = sharpInstance.resize(2000, 2000, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }

      // Optimize based on format
      if (mimetype === 'image/jpeg') {
        return await sharpInstance.jpeg({ quality: 85, progressive: true }).toBuffer();
      } else if (mimetype === 'image/png') {
        return await sharpInstance.png({ compressionLevel: 8 }).toBuffer();
      } else if (mimetype === 'image/webp') {
        return await sharpInstance.webp({ quality: 85 }).toBuffer();
      }

      return buffer;
    } catch (error) {
      console.error('Image optimization error:', error);
      return buffer;
    }
  }

  /**
   * Generate thumbnail for images
   */
  async generateThumbnail(buffer, mimetype) {
    if (!mimetype.startsWith('image/')) {
      return null;
    }

    try {
      return await sharp(buffer)
        .resize(200, 200, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toBuffer();
    } catch (error) {
      console.error('Thumbnail generation error:', error);
      return null;
    }
  }

  /**
   * Process and store document
   */
  async processDocument(file, docType, listingId) {
    // Validate file
    const validation = this.validateFile(file);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    try {
      // Generate hash for integrity
      const hash = await this.generateFileHash(file.buffer);
      
      // Generate secure filename
      const storedName = this.generateSecureFilename(file.originalname, docType);
      
      // Optimize if image
      let processedBuffer = await this.optimizeImage(file.buffer, file.mimetype);
      
      // Generate document-specific encryption key
      const docEncryptionKey = crypto.randomBytes(16).toString('hex');
      
      // Encrypt sensitive documents
      const isSensitive = this.sensitiveDocTypes.includes(docType);
      let finalBuffer = processedBuffer;
      let storagePath = `${this.uploadDir}/${docType === 'photo' ? 'photos' : 'documents'}/${storedName}`;
      
      if (isSensitive) {
        finalBuffer = this.encryptFile(processedBuffer, docEncryptionKey);
        storagePath = `${this.uploadDir}/encrypted/${storedName}.enc`;
      }
      
      // Save file
      await fs.writeFile(storagePath, finalBuffer);
      
      // Generate thumbnail for images
      let thumbnailPath = null;
      if (file.mimetype.startsWith('image/')) {
        const thumbnail = await this.generateThumbnail(file.buffer, file.mimetype);
        if (thumbnail) {
          thumbnailPath = `${this.uploadDir}/photos/thumb_${storedName}`;
          await fs.writeFile(thumbnailPath, thumbnail);
        }
      }

      // Build document record
      const documentRecord = {
        type: docType,
        originalName: file.originalname,
        storedName,
        url: storagePath,
        secureUrl: isSensitive ? this.generateSecureUrl(storedName, listingId) : null,
        mimeType: file.mimetype,
        size: file.size,
        hash,
        encryptionKey: isSensitive ? docEncryptionKey : null,
        thumbnailUrl: thumbnailPath,
        isVerified: false,
        uploadedAt: new Date(),
      };

      return { success: true, document: documentRecord };

    } catch (error) {
      console.error('Document processing error:', error);
      return { success: false, errors: ['Failed to process document'] };
    }
  }

  /**
   * Generate secure signed URL for document access
   */
  generateSecureUrl(storedName, listingId, expiryMinutes = 60) {
    const payload = {
      file: storedName,
      listing: listingId,
      expires: Date.now() + expiryMinutes * 60 * 1000,
    };
    
    const secret = process.env.URL_SIGNING_SECRET || 'shreeji-url-signing';
    const signature = CryptoJS.HmacSHA256(JSON.stringify(payload), secret).toString();
    
    const token = Buffer.from(JSON.stringify({ ...payload, signature })).toString('base64url');
    return `/api/documents/secure/${token}`;
  }

  /**
   * Validate and decode secure URL
   */
  validateSecureUrl(token) {
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64url').toString());
      const { file, listing, expires, signature } = decoded;
      
      // Check expiry
      if (Date.now() > expires) {
        return { valid: false, error: 'URL expired' };
      }
      
      // Verify signature
      const secret = process.env.URL_SIGNING_SECRET || 'shreeji-url-signing';
      const payload = { file, listing, expires };
      const expectedSignature = CryptoJS.HmacSHA256(JSON.stringify(payload), secret).toString();
      
      if (signature !== expectedSignature) {
        return { valid: false, error: 'Invalid signature' };
      }
      
      return { valid: true, file, listing };
    } catch (error) {
      return { valid: false, error: 'Invalid token' };
    }
  }

  /**
   * Delete document and associated files
   */
  async deleteDocument(document) {
    try {
      const paths = [document.url];
      if (document.thumbnailUrl) {
        paths.push(document.thumbnailUrl);
      }
      
      for (const filePath of paths) {
        try {
          await fs.unlink(filePath);
        } catch (error) {
          console.error(`Failed to delete: ${filePath}`);
        }
      }
      
      return { success: true };
    } catch (error) {
      console.error('Document deletion error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Scan document for viruses (integration point)
   */
  async scanForVirus(buffer) {
    // Integration with ClamAV or similar
    // For now, return clean
    return { clean: true };
  }
}

// Singleton instance
const documentService = new DocumentService();
export default documentService;

