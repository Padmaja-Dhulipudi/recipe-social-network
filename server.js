
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Recipe = require("./models/Recipe");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected Successfully"))
    .catch(error => console.log("MongoDB Error:", error));

// Get all recipes
app.get("/api/recipes", async (req, res) => {
    try {
        const recipes = await Recipe.find().sort({ createdAt: -1 });
        res.json(recipes);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch recipes" });
    }
});

// Add a recipe
app.post("/api/recipes", async (req, res) => {
    try {
        const {
            name,
            category,
            image,
            ingredients,
            instructions,
            story,
            chefSecret,
            difficulty,
            prepTime,
            cookTime,
            servings,
            pairing
        } = req.body;

        const recipe = new Recipe({
            name,
            category,
            image,
            ingredients,
            instructions,
            story,
            chefSecret,
            difficulty,
            prepTime,
            cookTime,
            servings,
            pairing
        });

        await recipe.save();
        res.status(201).json(recipe);
    } catch (error) {
        console.error("Recipe save error:", error);
        res.status(400).json({ message: "Unable to save recipe" });
    }
});

// Like a recipe
app.post("/api/recipes/:id/like", async (req, res) => {
    try {
        const recipe = await Recipe.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" });
        }

        res.json(recipe);
    } catch (error) {
        res.status(500).json({ message: "Unable to like recipe" });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
