const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Schema = mongoose.Schema;

//Schema Definition
const UserSchema = new Schema({
    username: { type: String, required: true},
    phoneNumber: { type: String, required: true, unique: true, minLength: 10, trim: true },
    accountStatus: { type: Boolean, required: true },
    vehicleOwnerType: {type: String, enum: ["Bike", "Sedan", "SUV", "Truck", "Bus"], required: true},
    phoneOTP: {type: String},
    activeSession: {type: Schema.Types.ObjectId},
    isUserValidated: {type: Boolean, default: false},
    wallet: {type: Schema.Types.ObjectId},
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
module.exports = { User, UserSchema };