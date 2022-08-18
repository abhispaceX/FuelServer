const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const roleSchema = new Schema({
    name: {
        type: String,
        enum: ['admin', 'owner', 'moderator', 'employee', 'guest'],
    }
}, { timestamps: true });

const Role = mongoose.model('Role', roleSchema);
module.exports = { Role, roleSchema };