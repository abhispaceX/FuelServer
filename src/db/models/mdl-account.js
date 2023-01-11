const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Schema = mongoose.Schema;
const { roleSchema } = require('./mdl-role');
const { profileSchema } = require('./mdl-profile');
const logger = require('../../utils/logger');

//Schema Definition
const accountSchema = new Schema({
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phoneNumber: { type: String, unique: true, minLength: 10 },
    accountStatus: { type: Boolean, require: true },
    role: { type: roleSchema, required: true },
    passhash: { type: String, required: true },
    salt: { type: String },
    profileId: { type: Schema.Types.ObjectId, unique: true, ref: 'Profile' },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' },
}, { timestamps: true });

//Virtuals
accountSchema.virtual("password")
    .set(function (password) {
        this._password = password;
        this.salt = uuidv4();
        this.passhash = this.encryptPassword(password);
    })
    .get(function () {
        return this._password;
    });

//Methods
accountSchema.methods.encryptPassword = function (password) {
    if (!password) return "Password doesn't exist.";
    try {
        let acc = this;
        let hash = crypto.createHmac("sha256", this.salt)
            .update(password)
            .digest("hex");
        return hash;
    }
    catch (err) {
        return err;
    }
}

accountSchema.methods.updatePassword = function (password) {
    try {
        this._password = password;
        this.salt = uuidv4();
        this.passhash = this.encryptPassword(password);
        return this;
    }
    catch (err) {
        logger.error(err);
        return { message: err, status: 500, acc: null };
    }

}

accountSchema.methods.authenticate = function (str) {
    return this.encryptPassword(str) === this.passhash;
}

accountSchema.methods.getRole = function () {
    return this.role;
}

const Account = mongoose.model('Account', accountSchema);
module.exports = { Account, accountSchema };