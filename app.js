require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require("path");
require("./cron/cronjob"); 
const signin_signup = require('./routes/signuproutes');
const surgeonprofile = require('./routes/surgeonProfileRoutes');
const doctorprofile = require('./routes/hospitalProfileRoutes');
const jobApplication = require('./routes/JobApplicationroutes');
const interview = require('./routes/interviewRoutes');
const paymentRoutes = require('./routes/paymentroute');
const adminRoutes = require('./routes/AdminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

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
    this.app.use(bodyParser.urlencoded({ extended: true }));
    this.app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
  }

  routes() {
    this.app.use('/api', signin_signup);
    this.app.use('/api/sugeon', surgeonprofile);
    this.app.use('/api/healthcare', doctorprofile);
    this.app.use('/api/jobs', jobApplication);
    this.app.use('/api/interview', interview);
    this.app.use('/api/payment', paymentRoutes);
    this.app.use('/api/admin', adminRoutes);
    this.app.use('/api/notifications', notificationRoutes);
  }

  server() {
    this.PORT = process.env.PORT || 3000;
    this.app.listen(this.PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${this.PORT}`);
    });
  }
}

new App();
