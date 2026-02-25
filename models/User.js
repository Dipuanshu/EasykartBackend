/** @format */

const mongoose = require("mongoose");
const Userchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  myCart: {
    type: Object,
    default: {}, // Example: { "1": 2, "5": 1 } -> productId: count
  },
});
module.exports = mongoose.model("users", Userchema);
