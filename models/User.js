/** @format */

const mongoose = require("mongoose");
const Userchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});
module.exports = mongoose.model("users", Userchema);
