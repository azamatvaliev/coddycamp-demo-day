const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  let uri = process.env.MONGO_URI;

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI muhit o\'zgaruvchisi berilmagan');
    }
    // Development uchun: MongoDB o'rnatilmagan bo'lsa xotiradagi server
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('logitask');
    console.log('⚠️  MONGO_URI yo\'q — xotiradagi MongoDB ishlatilmoqda (ma\'lumotlar saqlanmaydi)');
  }

  await mongoose.connect(uri);
  console.log(`✅ MongoDB ulandi: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return { inMemory: Boolean(memoryServer) };
}

module.exports = connectDB;
