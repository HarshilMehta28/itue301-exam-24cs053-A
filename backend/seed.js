require("dotenv").config();
const readline = require("readline");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hub = require("./models/Hub");
const Customer = require("./models/Customer");
const Parcel = require("./models/Parcel");

const SEED_HUBS = [
  {
    name: "Ahmedabad Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Anand Hub",
    city: "Anand",
    pincode: "388001",
    isOperational: true,
  },
  {
    name: "Vadodara Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: false,
  },
];

const askInput = (question) => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
};

const getPassword = async (envVar, label) => {
  if (process.env[envVar]) {
    return process.env[envVar];
  }
  if (!process.stdin.isTTY) {
    throw new Error(
      `Missing ${envVar}. Set ${envVar} in backend/.env or run interactively.`
    );
  }
  const value = await askInput(`Enter password for ${label}: `);
  if (!value) {
    throw new Error(`Password for ${label} cannot be empty.`);
  }
  return value;
};

const seedHubs = async () => {
  for (const hubData of SEED_HUBS) {
    const existing = await Hub.findOne({ name: hubData.name });
    if (!existing) {
      await Hub.create(hubData);
      console.log(`Seeded hub: ${hubData.name}`);
    } else {
      console.log(`Hub already exists: ${hubData.name}`);
    }
  }
};

const seedAccounts = async () => {
  const accounts = [
    {
      name: "Test Customer",
      email: "customer@swiftparcel.local",
      phone: "9876543210",
      role: "customer",
      envVar: "SEED_CUSTOMER_PASSWORD",
    },
    {
      name: "Second Customer",
      email: "customer2@swiftparcel.local",
      phone: "9876543211",
      role: "customer",
      envVar: "SEED_CUSTOMER2_PASSWORD",
    },
    {
      name: "Delivery Agent",
      email: "agent@swiftparcel.local",
      phone: "9876543212",
      role: "agent",
      envVar: "SEED_AGENT_PASSWORD",
    },
    {
      name: "System Admin",
      email: "admin@swiftparcel.local",
      phone: "9876543213",
      role: "admin",
      envVar: "SEED_ADMIN_PASSWORD",
    },
  ];

  for (const acc of accounts) {
    const existing = await Customer.findOne({ email: acc.email });
    if (existing) {
      console.log(`Account already exists: ${acc.email} (${existing.role})`);
      continue;
    }

    const plainPassword = await getPassword(acc.envVar, acc.email);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    await Customer.create({
      name: acc.name,
      email: acc.email,
      password: hashedPassword,
      phone: acc.phone,
      role: acc.role,
    });
    console.log(`Seeded account: ${acc.email} (${acc.role})`);
  }
};

const seedParcels = async () => {
  const customer = await Customer.findOne({
    email: "customer@swiftparcel.local",
  });
  const ahmedabadHub = await Hub.findOne({ name: "Ahmedabad Hub" });
  const anandHub = await Hub.findOne({ name: "Anand Hub" });

  if (!customer || !ahmedabadHub || !anandHub) {
    console.log("Skipping parcel seeding: required customer or hubs missing.");
    return;
  }

  const sampleParcels = [
    {
      trackingId: "SPSEED1001",
      customerId: customer._id,
      originHubId: ahmedabadHub._id,
      destinationCity: "Surat",
      weightKg: 2,
      serviceType: "express",
      charge: 135,
      status: "booked",
    },
    {
      trackingId: "SPSEED1002",
      customerId: customer._id,
      originHubId: anandHub._id,
      destinationCity: "Rajkot",
      weightKg: 5,
      serviceType: "standard",
      charge: 150,
      status: "in-transit",
    },
    {
      trackingId: "SPSEED1003",
      customerId: customer._id,
      originHubId: ahmedabadHub._id,
      destinationCity: "Mumbai",
      weightKg: 3.5,
      serviceType: "express",
      charge: 180,
      status: "out-for-delivery",
    },
    {
      trackingId: "SPSEED1004",
      customerId: customer._id,
      originHubId: anandHub._id,
      destinationCity: "Pune",
      weightKg: 1.5,
      serviceType: "standard",
      charge: 80,
      status: "delivered",
    },
  ];

  for (const parcelData of sampleParcels) {
    const existing = await Parcel.findOne({
      trackingId: parcelData.trackingId,
    });
    if (!existing) {
      await Parcel.create(parcelData);
      console.log(`Seeded parcel: ${parcelData.trackingId} (${parcelData.status})`);
    } else {
      console.log(`Parcel already exists: ${parcelData.trackingId}`);
    }
  }
};

const runSeed = async () => {
  try {
    await connectDB();
    await seedHubs();
    await seedAccounts();
    await seedParcels();
    console.log("Seeding completed.");
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
