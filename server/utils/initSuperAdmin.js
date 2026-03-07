import Admin from '../models/Admin.js';
import logger from './logger.js';

/**
 * Initialize Super Admin and Admin accounts on server startup
 * This ensures the admin accounts exist with correct credentials
 */
const initSuperAdmin = async () => {
  try {
    // Initialize Super Admin
    const existingSuperAdmin = await Admin.findOne({ 
      email: 'admin@shreeji.com'
    }).select('+password');
    
    if (!existingSuperAdmin) {
      // Create new super admin
      const superAdmin = new Admin({
        name: 'Super Admin',
        email: 'admin@shreeji.com',
        password: 'Admin@123', // Will be hashed by pre-save hook
        phone: '8849293094',
        role: 'super_admin',
        permissions: [
          'manage_listings',
          'verify_listings',
          'manage_users',
          'manage_admins',
          'view_analytics',
          'manage_settings',
          'delete_listings',
          'feature_listings',
        ],
      });
      
      await superAdmin.save();
      logger.info('✅ Super Admin created');
      console.log('✅ Super Admin created');
      console.log('   Email: admin@shreeji.com');
      console.log('   Password: Admin@123');
    } else {
      // Update existing super admin to ensure correct password and settings
      const needsUpdate = 
        existingSuperAdmin.role !== 'super_admin' ||
        !existingSuperAdmin.isActive ||
        existingSuperAdmin.loginAttempts > 0 ||
        existingSuperAdmin.lockUntil;

      if (needsUpdate) {
        // Reset password to ensure it's properly hashed
        existingSuperAdmin.password = 'Admin@123';
        existingSuperAdmin.markModified('password');
        existingSuperAdmin.role = 'super_admin';
        existingSuperAdmin.isActive = true;
        existingSuperAdmin.loginAttempts = 0;
        existingSuperAdmin.lockUntil = undefined;
        existingSuperAdmin.permissions = [
          'manage_listings',
          'verify_listings',
          'manage_users',
          'manage_admins',
          'view_analytics',
          'manage_settings',
          'delete_listings',
          'feature_listings',
        ];
        
        await existingSuperAdmin.save();
        logger.info('✅ Super Admin password reset and account updated');
        console.log('✅ Super Admin password reset');
        console.log('   Email:', existingSuperAdmin.email);
        console.log('   Password: Admin@123');
      } else {
        logger.info('ℹ️  Super Admin already exists and is configured correctly');
      }
    }

    // Initialize Regular Admin
    const existingAdmin = await Admin.findOne({ 
      email: 'admin@shreejiproperty.com'
    }).select('+password');
    
    if (!existingAdmin) {
      // Create new regular admin
      const admin = new Admin({
        name: 'Admin',
        email: 'admin@shreejiproperty.com',
        password: 'Admin@123', // Will be hashed by pre-save hook
        phone: '8849293094',
        role: 'admin',
        permissions: [
          'manage_listings',
          'verify_listings',
          'view_analytics',
          'delete_listings',
          'feature_listings',
        ],
      });
      
      await admin.save();
      logger.info('✅ Admin created');
      console.log('✅ Admin created');
      console.log('   Email: admin@shreejiproperty.com');
      console.log('   Password: Admin@123');
    } else {
      // Update existing admin to ensure correct password and settings
      const needsUpdate = 
        existingAdmin.role !== 'admin' ||
        !existingAdmin.isActive ||
        existingAdmin.loginAttempts > 0 ||
        existingAdmin.lockUntil;

      if (needsUpdate) {
        // Reset password to ensure it's properly hashed
        existingAdmin.password = 'Admin@123';
        existingAdmin.markModified('password');
        existingAdmin.role = 'admin';
        existingAdmin.isActive = true;
        existingAdmin.loginAttempts = 0;
        existingAdmin.lockUntil = undefined;
        existingAdmin.permissions = [
          'manage_listings',
          'verify_listings',
          'view_analytics',
          'delete_listings',
          'feature_listings',
        ];
        
        await existingAdmin.save();
        logger.info('✅ Admin password reset and account updated');
        console.log('✅ Admin password reset');
        console.log('   Email:', existingAdmin.email);
        console.log('   Password: Admin@123');
      } else {
        logger.info('ℹ️  Admin already exists and is configured correctly');
      }
    }
  } catch (error) {
    logger.error('❌ Error initializing Admin accounts:', error);
    console.error('❌ Error initializing Admin accounts:', error.message);
    // Don't throw - allow server to start even if admin init fails
  }
};

export default initSuperAdmin;

