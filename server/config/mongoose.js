const mongoose = require('mongoose');

mongoose.set('strictQuery', false);

const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/growfarm';

// Fail fast if MongoDB is not running (avoids hanging requests → proxy 504).
mongoose.connect(URI, {
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 8000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  family: 4,
});

const db = mongoose.connection;

db.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

db.once('open', function () {
  console.log('/////Database is connected sucessfully/////');
});





// const connectDB = async () => {
//     await mongoose.connect(URI, {
//       useUnifiedTopology: true,
//       useNewUrlParser: true
//     });
//     console.log('db connected..!');
//   };
  
//   module.exports = connectDB;
  




