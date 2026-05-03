const mongoose = require("mongoose");

const expert = new mongoose.Schema(
    {
        Email:{
            type : String
        },
        Name :{
            type : String
        },
        Mobile_no :{
            type : Number
        },
        Password:{
            type : String
        },
        /** Area of expertise (e.g. soil science, horticulture) */
        Field: {
            type: String,
            default: "",
        },
        /** Optional profile photo URL */
        AvatarUrl: {
            type: String,
            default: "",
        },
    }
);

const Expert = mongoose.model("expert", expert);

module.exports = Expert;