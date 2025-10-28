const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser'); 
const signin_signup =require('./routes/signuproutes')

class App {
  constructor() {
    this.app = express();
    this.database();
    this.middleware();
    this.routes();
    this.server();
  }

  database() {
    mongoose.connect('mongodb+srv://elangos:12345@cluster0.exrrntc.mongodb.net/surgeon_search')
      .then(() => {
        console.log('Connected to MongoDB');
      })
      .catch((err) => {
        console.error('Error connecting to MongoDB:', err.message);
      });
  }

  middleware() {
    this.app.use(express.json());
  }

  routes() {
    this.app.use('/api', signin_signup);
  }

  server() {
    this.PORT = process.env.PORT || 3000;
    this.app.listen(this.PORT, () => {
      console.log(`Server is running on port ${this.PORT}`);
    });
  }
}

new App();
