require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");

const hubsToSeed = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Mumbai Western Hub",
    city: "Mumbai",
    pincode: "400001",
    isOperational: true,
  },
  {
    name: "Delhi North Hub",
    city: "Delhi",
    pincode: "110001",
    isOperational: true,
  },
  {
    name: "Surat Maintenance Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    const resultHubs = [];

    for (const hubData of hubsToSeed) {
      let existing = await Hub.findOne({
        name: hubData.name,
        city: hubData.city,
      });

      if (!existing) {
        existing = await Hub.create(hubData);
        console.log(`Inserted hub: ${existing.name} (${existing._id})`);
      } else {
        console.log(`Existing hub: ${existing.name} (${existing._id})`);
      }

      resultHubs.push(existing);
    }

    console.log("\nSeeded / Existing Hubs:");
    resultHubs.forEach((hub) => {
      console.log(
        `- ${hub.name} | City: ${hub.city} | Pincode: ${hub.pincode} | Operational: ${hub.isOperational} | ObjectId: ${hub._id}`
      );
    });
  } catch (err) {
    console.error("Failed to seed hubs:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
