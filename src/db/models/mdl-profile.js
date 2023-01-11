const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Schema = mongoose.Schema;

const profileSchema = new Schema({
    firstName: {type: String},
    lastName: {type: String},
    dob: {type: Date},
    jobTitle: {type: String},
    newProfile: {type: Boolean, required: true},
    accountId: {type: Schema.Types.ObjectId, required: true}
}, { timestamps: true });

const Profile = mongoose.model('Profile', profileSchema); 

module.exports = {Profile, profileSchema};