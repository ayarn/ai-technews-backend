const mongoose = require("mongoose");
const MONGO_URI = process.env.MONGO_URI;

const connectDb = async () => {
  try {
    const mongo = await mongoose.connect(MONGO_URI);
    console.log("Database connected:", mongo.connection.name);
  } catch (error) {
    console.log("Error while connecting mongo database: ", error.message);
  }
};

module.exports = { connectDb };
