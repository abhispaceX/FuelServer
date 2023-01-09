const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Schema = mongoose.Schema;
const logger = require('../../utils/logger')();

//Schema Definition
const userWallet = new Schema({
    userId: {type: Schema.Types.ObjectId, required: true},
    balance: {type: Number, default: 0},
    currency: {type: String, enum: ["Rupee"], default: 'Rupee'},
    transactionHistory: [{type: Schema.Types.ObjectId}],
}, { timestamps: true });

const UserWallet = mongoose.model('UserWallet', userWallet);
module.exports = { UserWallet, userWallet };