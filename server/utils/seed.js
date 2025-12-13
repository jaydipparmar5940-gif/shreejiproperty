import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import PropertyListing from '../models/PropertyListing.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shreejiproperty';

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Create or Update Super Admin
    const existingAdmin = await Admin.findOne({ 
      $or: [
        { email: 'admin@shreeji.com' },
        { email: 'admin@shreejiproperty.com' }
      ]
    }).select('+password');
    
    if (!existingAdmin) {
      const superAdmin = new Admin({
        name: 'Super Admin',
        email: 'admin@shreeji.com',
        password: 'Admin@123', // Change this in production!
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
      console.log('✅ Super Admin created');
      console.log('   Email: admin@shreeji.com');
      console.log('   Password: Admin@123');
    } else {
      // Update password if needed (ensures it's properly hashed)
      if (existingAdmin.email === 'admin@shreeji.com' || existingAdmin.email === 'admin@shreejiproperty.com') {
        // Mark password as modified to trigger pre-save hook
        existingAdmin.password = 'Admin@123'; // Will be hashed by pre-save hook
        existingAdmin.markModified('password'); // Ensure Mongoose detects the change
        existingAdmin.role = 'super_admin';
        existingAdmin.isActive = true;
        existingAdmin.loginAttempts = 0; // Reset login attempts
        existingAdmin.lockUntil = undefined; // Unlock account
        existingAdmin.permissions = [
          'manage_listings',
          'verify_listings',
          'manage_users',
          'manage_admins',
          'view_analytics',
          'manage_settings',
          'delete_listings',
          'feature_listings',
        ];
        await existingAdmin.save();
        console.log('✅ Super Admin password reset');
        console.log('   Email:', existingAdmin.email);
        console.log('   Password: Admin@123');
        console.log('   Role: super_admin');
      } else {
        console.log('ℹ️  Super Admin already exists');
        console.log('   Email:', existingAdmin.email);
      }
    }

    // Create sample listings
    const existingListings = await PropertyListing.countDocuments();
    
    if (existingListings < 3) {
      // Clear existing incomplete data
      await PropertyListing.deleteMany({});
      const sampleListings = [
        {
          propertyType: 'agricultural',
          title: 'Prime Agricultural Land in Tarapur',
          description: 'Excellent agricultural land with good water supply and road connectivity. Perfect for farming.',
          location: {
            village: 'Tarapur',
            area: 'Tarapur',
            taluka: 'Anand',
            district: 'Anand',
            state: 'Gujarat',
          },
          geoLocation: {
            type: 'Point',
            coordinates: [72.9289, 22.5645], // [lng, lat]
            address: 'Tarapur, Anand, Gujarat',
          },
          area: {
            value: 5,
            unit: 'vigha',
          },
          pricing: {
            amount: 35,
            unit: 'lakh',
            isNegotiable: true,
          },
          features: ['road_access', 'water_supply', 'electricity', 'clear_title'],
          contact: {
            name: 'Mayur Parmar',
            phone: '8849293094',
            phoneVerified: true,
            whatsappEnabled: true,
          },
          status: 'active',
          verification: {
            status: 'verified',
            verifiedAt: new Date(),
          },
          featured: {
            isFeatured: true,
            priority: 10,
          },
        },
        {
          propertyType: 'commercial',
          title: 'Commercial Plot Near Highway',
          description: 'Prime commercial land near state highway. Ideal for showroom, warehouse, or industrial setup.',
          location: {
            village: 'Anand',
            area: 'Anand',
            taluka: 'Anand',
            district: 'Anand',
            state: 'Gujarat',
          },
          geoLocation: {
            type: 'Point',
            coordinates: [72.9577, 22.5567],
            address: 'Anand, Gujarat',
          },
          area: {
            value: 2000,
            unit: 'sqft',
          },
          pricing: {
            amount: 85,
            unit: 'lakh',
            isNegotiable: false,
          },
          features: ['road_access', 'electricity', 'clear_title', 'na_approved', 'boundary_wall'],
          contact: {
            name: 'Mayur Parmar',
            phone: '8849293094',
            phoneVerified: true,
            whatsappEnabled: true,
          },
          status: 'active',
          verification: {
            status: 'verified',
            verifiedAt: new Date(),
          },
          featured: {
            isFeatured: true,
            priority: 8,
          },
        },
        {
          propertyType: 'industrial',
          title: 'Industrial Land in GIDC',
          description: 'Industrial plot in GIDC area with all infrastructure. Ready for factory setup.',
          location: {
            village: 'Vithal Udyognagar',
            area: 'GIDC',
            taluka: 'Anand',
            district: 'Anand',
            state: 'Gujarat',
          },
          geoLocation: {
            type: 'Point',
            coordinates: [72.9100, 22.5400],
            address: 'Vithal Udyognagar GIDC, Anand',
          },
          area: {
            value: 1,
            unit: 'acre',
          },
          pricing: {
            amount: 2.5,
            unit: 'crore',
            isNegotiable: true,
          },
          features: ['road_access', 'water_supply', 'electricity', 'clear_title', 'boundary_wall', 'na_approved'],
          contact: {
            name: 'Mayur Parmar',
            phone: '8849293094',
            phoneVerified: true,
            whatsappEnabled: true,
          },
          status: 'active',
          verification: {
            status: 'verified',
            verifiedAt: new Date(),
          },
        },
        {
          propertyType: 'residential',
          title: 'Residential Plot in Karamsad',
          description: 'Beautiful residential plot in peaceful area. Close to schools and hospitals.',
          location: {
            village: 'Karamsad',
            area: 'Karamsad',
            taluka: 'Anand',
            district: 'Anand',
            state: 'Gujarat',
          },
          geoLocation: {
            type: 'Point',
            coordinates: [72.9050, 22.5350],
            address: 'Karamsad, Anand',
          },
          area: {
            value: 1500,
            unit: 'sqft',
          },
          pricing: {
            amount: 25,
            unit: 'lakh',
            isNegotiable: true,
          },
          features: ['road_access', 'water_supply', 'electricity', 'clear_title'],
          contact: {
            name: 'Mayur Parmar',
            phone: '8849293094',
            phoneVerified: true,
            whatsappEnabled: true,
          },
          status: 'active',
          verification: {
            status: 'verified',
            verifiedAt: new Date(),
          },
        },
        {
          propertyType: 'agricultural',
          title: 'Farm Land with Borewell',
          description: 'Fertile agricultural land with existing borewell and electricity connection.',
          location: {
            village: 'Valndapura',
            area: 'Valndapura',
            taluka: 'Anand',
            district: 'Anand',
            state: 'Gujarat',
          },
          geoLocation: {
            type: 'Point',
            coordinates: [72.9200, 22.5500],
            address: 'Valndapura, Anand',
          },
          area: {
            value: 8,
            unit: 'vigha',
          },
          pricing: {
            amount: 55,
            unit: 'lakh',
            isNegotiable: true,
          },
          features: ['road_access', 'water_supply', 'electricity', 'irrigation', 'bore_well', 'clear_title'],
          contact: {
            name: 'Mayur Parmar',
            phone: '8849293094',
            phoneVerified: true,
            whatsappEnabled: true,
          },
          status: 'active',
          verification: {
            status: 'verified',
            verifiedAt: new Date(),
          },
          featured: {
            isFeatured: true,
            priority: 5,
          },
        },
      ];

      // Insert one by one to trigger pre-save middleware for listingId generation
      for (const listingData of sampleListings) {
        const listing = new PropertyListing(listingData);
        await listing.save();
      }
      console.log(`✅ Created ${sampleListings.length} sample listings`);
    } else {
      console.log(`ℹ️  ${existingListings} listings already exist`);
    }

    console.log('\n✅ Seed completed successfully!\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Seed Error:', error);
    process.exit(1);
  }
};

seedData();

