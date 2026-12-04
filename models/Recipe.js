
const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    image: { type: String, default: "" },
    ingredients: { type: String, required: true },
    instructions: { type: String, required: true },
    likes: { type: Number, default: 0 },

    // Chef's Special details
    story: { type: String, default: "" },
    chefSecret: { type: String, default: "" },
    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: "Easy"
    },
    prepTime: { type: String, default: "" },
    cookTime: { type: String, default: "" },
    servings: { type: String, default: "" },
    pairing: { type: String, default: "" }

}, { timestamps: true });

module.exports = mongoose.model("Recipe", recipeSchema);
