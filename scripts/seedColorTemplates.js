/**
 * Seeder Script to Create Color Templates
 * 
 * This script creates the color_templates document in app_settings collection
 * with predefined color templates stored in a subcollection.
 * 
 * Usage:
 * node scripts/seedColorTemplates.js
 */

require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

// ============================================
// COLOR TEMPLATES CONFIGURATION
// ============================================

// Default colors (read-only, cannot be edited)
const DEFAULT_COLORS = {
  primary: '#000000',
  secondary: '#854836',
  accent: '#FFB22C',
  background: '#F7F7F7',
};

// Initial active colors (same as default)
const ACTIVE_COLORS = {
  primary: '#000000',
  secondary: '#854836',
  accent: '#FFB22C',
  background: '#F7F7F7',
};

// Color templates to create in subcollection
const COLOR_TEMPLATES = [
  {
    name: 'Main',
    colors: {
      primary: '#000000',
      secondary: '#854836',
      accent: '#FFB22C',
      background: '#F7F7F7',
    },
    isDefault: true, // Set Main as default
    createdBy: '6wI5x5v6Rkd91anoflR3',
  },
  {
    name: 'Blue Ocean',
    colors: {
      primary: '#0F0F0F',
      secondary: '#213448',
      accent: '#48A6A7',
      background: '#F7F7F7',
    },
    isDefault: false,
    createdBy: '6wI5x5v6Rkd91anoflR3',
  },
  {
    name: 'Green Forest',
    colors: {
      primary: '#000000',
      secondary: '#27391C',
      accent: '#73946B',
      background: '#F7F7F7',
    },
    isDefault: false,
    createdBy: '6wI5x5v6Rkd91anoflR3',
  },
  {
    name: 'Royal Wood',
    colors: {
      primary: '#0F0F0F',
      secondary: '#715A5A',
      accent: '#BDB395',
      background: '#F7F7F7',
    },
    isDefault: false,
    createdBy: '6wI5x5v6Rkd91anoflR3',
  },
];

// ============================================

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    
    if (serviceAccountPath) {
      const serviceAccount = require(serviceAccountPath);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin initialized with service account');
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
      console.log('Firebase Admin initialized with environment credentials');
    }
  } catch (error) {
    console.error('Firebase Admin initialization error:', error);
    process.exit(1);
  }
}

const db = admin.firestore();

async function seedColorTemplates() {
  try {
    console.log('Starting color templates seeder...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const docRef = db.collection('app_settings').doc('color_templates');
    
    // Check if document already exists
    const docSnap = await docRef.get();
    
    if (docSnap.exists) {
      console.log('⚠️  Color templates document already exists!');
      console.log('   Document ID: color_templates');
      console.log('   Collection: app_settings');
      
      const existingData = docSnap.data();
      
      console.log('\n   Existing data:');
      console.log(`   - Active Colors: ${existingData.activeColors ? 'Set' : 'Not Set'}`);
      console.log(`   - Default Colors: ${existingData.default ? 'Set' : 'Not Set'}`);
      
      // Check subcollection
      const templatesSnapshot = await docRef.collection('templates').get();
      console.log(`   - Templates in subcollection: ${templatesSnapshot.size}`);
      
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('⚠️  Skipping seeding to avoid overwriting existing data.');
      console.log('   If you want to reset the templates, delete the document first.');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      return;
    }
    
    // Create the main document with activeColors and default
    await docRef.set({
      activeColors: ACTIVE_COLORS,
      default: DEFAULT_COLORS,
    });
    
    console.log('✅ Successfully created color_templates document');
    console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Document ID: color_templates');
    console.log('   Collection: app_settings');
    console.log('   Active Colors: Set');
    console.log('   Default Colors: Set (read-only)');
    console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Create templates in subcollection
    console.log('📊 Creating Color Templates in Subcollection:\n');
    
    const templatesRef = docRef.collection('templates');
    const createdTemplates = [];
    
    for (const template of COLOR_TEMPLATES) {
      const templateData = {
        ...template,
        createdAt: admin.firestore.Timestamp.now(),
      };
      
      const templateDoc = await templatesRef.add(templateData);
      createdTemplates.push({ id: templateDoc.id, ...template });
      
      console.log(`   ✅ ${template.name} ${template.isDefault ? '(Default)' : ''}`);
      console.log(`      ID: ${templateDoc.id}`);
      console.log(`      Primary: ${template.colors.primary}`);
      console.log(`      Secondary: ${template.colors.secondary}`);
      console.log(`      Accent: ${template.colors.accent}`);
      console.log(`      Background: ${template.colors.background}`);
      console.log('');
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ SEEDING COMPLETED SUCCESSFULLY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n📝 Summary:');
    console.log(`   - Main document created with activeColors and default`);
    console.log(`   - ${createdTemplates.length} templates created in subcollection`);
    console.log(`   - Each template has auto-generated ID`);
    console.log('\n📝 Next Steps:');
    console.log('   1. Restart your development server');
    console.log('   2. Navigate to: http://localhost:3000/settings/theme');
    console.log('   3. Manage color templates from the admin panel');
    console.log('   4. Default colors are read-only and cannot be edited\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
  } catch (error) {
    console.error('❌ Error seeding color templates:', error);
    console.error('   Error message:', error.message);
    throw error;
  }
}

// Run the script
seedColorTemplates()
  .then(() => {
    console.log('Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
