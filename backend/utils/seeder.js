const mongoose = require('mongoose');
const Destination = require('../models/Destination');
const Package = require('../models/Package');
const Gallery = require('../models/Gallery');
const User = require('../models/User');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🌿 MongoDB connected for seeding');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

// Sample destinations data
const destinationsData = [
  {
    name: "🌲 Mudumalai National Park",
    description: "UNESCO Biosphere Reserve with tigers, elephants, and diverse wildlife in the Western Ghats",
    category: "wildlife",
    price: 8500,
    rating: 4.9,
    reviewCount: 156,
    highlights: ["Tiger sightings", "Elephant herds", "Bird watching", "Night safari", "Tribal culture"],
    location: {
      district: "Nilgiris",
      state: "Tamil Nadu",
      coordinates: {
        latitude: 11.5944,
        longitude: 76.5789
      }
    },
    features: [
      { name: "Wildlife Safari", description: "Guided safari tours", icon: "🦌" },
      { name: "Bird Watching", description: "Over 200 bird species", icon: "🦅" },
      { name: "Nature Walks", description: "Guided forest trails", icon: "🥾" }
    ],
    bestTimeToVisit: {
      months: ["October", "November", "December", "January", "February", "March"],
      weather: "Pleasant and dry",
      temperature: { min: 15, max: 25 }
    },
    conservation: {
      status: "National Park",
      protectedArea: true,
      conservationEfforts: ["Tiger conservation", "Elephant corridor", "Anti-poaching"],
      wildlifeProtection: true
    },
    featured: true,
    isActive: true
  },
  {
    name: "🏔️ Kodaikanal Hills",
    description: "Princess of Hill Stations with pristine lakes, dense forests, and endemic flora",
    category: "hills",
    price: 12000,
    rating: 4.8,
    reviewCount: 203,
    highlights: ["Coaker's Walk", "Pillar Rocks", "Kurinji flowers", "Berijam Lake", "Pine forests"],
    location: {
      district: "Dindigul",
      state: "Tamil Nadu",
      coordinates: {
        latitude: 10.2381,
        longitude: 77.4892
      }
    },
    featured: true,
    isActive: true
  },
  {
    name: "🌊 Gulf of Mannar Marine Park",
    description: "India's first Marine Biosphere Reserve with coral reefs and dugongs",
    category: "beaches",
    price: 6500,
    rating: 4.7,
    reviewCount: 89,
    highlights: ["Coral reefs", "Dugong watching", "Snorkeling", "Glass-bottom boats", "Marine biodiversity"],
    location: {
      district: "Ramanathapuram",
      state: "Tamil Nadu",
      coordinates: {
        latitude: 9.0667,
        longitude: 79.2000
      }
    },
    featured: true,
    isActive: true
  }
];

// Sample packages data
const packagesData = [
  {
    name: "🦌 Wildlife Safari Experience",
    description: "Comprehensive wildlife adventure through Tamil Nadu's premier national parks and sanctuaries",
    type: "wildlife-safari",
    duration: { days: 5, nights: 4 },
    price: {
      basePrice: 28000,
      currency: "INR",
      priceIncludes: ["Jungle lodges", "Expert naturalist guide", "Safari vehicles", "All meals", "Wildlife photography support"],
      priceExcludes: ["Personal expenses", "Travel insurance", "Alcohol"]
    },
    groupSize: { minimum: 2, maximum: 8 },
    difficulty: "Easy",
    featured: true,
    isActive: true
  },
  {
    name: "🏔️ Hill Station Nature Retreat",
    description: "Peaceful retreat in the Western Ghats with nature walks and botanical exploration",
    type: "hill-station",
    duration: { days: 4, nights: 3 },
    price: {
      basePrice: 22000,
      currency: "INR",
      priceIncludes: ["Eco-resort stay", "Nature trekking", "Bird watching", "Organic meals", "Botanical garden tours"]
    },
    groupSize: { minimum: 2, maximum: 10 },
    difficulty: "Moderate",
    featured: true,
    isActive: true
  }
];

// Sample gallery data
const galleryData = [
  {
    title: "Bengal Tiger in Mudumalai",
    description: "Majestic tiger spotted during morning safari",
    category: "wildlife",
    image: {
      url: "https://example.com/tiger.jpg",
      alt: "Bengal Tiger in natural habitat"
    },
    featured: true,
    isActive: true
  },
  {
    title: "Western Ghats Rainforest",
    description: "Misty morning in ancient rainforest canopy",
    category: "forests",
    image: {
      url: "https://example.com/forest.jpg",
      alt: "Western Ghats rainforest canopy"
    },
    featured: true,
    isActive: true
  }
];

// Seed functions
const seedDestinations = async () => {
  try {
    await Destination.deleteMany({});
    await Destination.insertMany(destinationsData);
    console.log('✅ Destinations seeded');
  } catch (error) {
    console.error('Error seeding destinations:', error);
  }
};

const seedPackages = async () => {
  try {
    await Package.deleteMany({});
    await Package.insertMany(packagesData);
    console.log('✅ Packages seeded');
  } catch (error) {
    console.error('Error seeding packages:', error);
  }
};

const seedGallery = async () => {
  try {
    await Gallery.deleteMany({});
    await Gallery.insertMany(galleryData);
    console.log('✅ Gallery seeded');
  } catch (error) {
    console.error('Error seeding gallery:', error);
  }
};

const seedAdmin = async () => {
  try {
    await User.deleteMany({ role: 'admin' });
    await User.create({
      name: 'Admin User',
      email: 'admin@exploreTN.com',
      password: 'admin123',
      role: 'admin',
      verification: {
        email: { verified: true }
      }
    });
    console.log('✅ Admin user created');
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

// Main seeder function
const seedDatabase = async () => {
  await connectDB();

  console.log('🌱 Starting database seeding...');

  await seedDestinations();
  await seedPackages();
  await seedGallery();
  await seedAdmin();

  console.log('🌿 Database seeding completed!');
  process.exit(0);
};

// Run seeder
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };