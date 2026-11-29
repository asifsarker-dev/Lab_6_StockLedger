const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    suppliedCategories: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Supplier', supplierSchema);
