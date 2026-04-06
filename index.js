require('dotenv').config();
const authRoute = require("./src/routes/auth.routes")
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use('/auth', require('./src/routes/auth.routes'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log(`Server on port ${process.env.PORT}`));
  })
  .catch(err => { console.error(err); process.exit(1); });