require("dotenv").config();
const readline = require("readline");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hub = require("./models/Hub");
const Customer = require("./models/Customer");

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

const runSeed = async () => {
  try {
    await connectDB();
    await seedHubs();
    await seedAccounts();
    console.log("Seeding completed.");
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
