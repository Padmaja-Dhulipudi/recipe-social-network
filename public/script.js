
const recipeForm = document.getElementById("recipeForm");
const recipeList = document.getElementById("recipeList");
const searchInput = document.getElementById("search");

// Load recipes from the backend
async function loadRecipes() {
    try {
        const response = await fetch("/api/recipes");

        if (!response.ok) {
            throw new Error("Could not load recipes");
        }

        const recipes = await response.json();
        displayRecipes(recipes);
    } catch (error) {
        recipeList.textContent = "Unable to load recipes. Please try again.";
        console.error(error);
    }
}

// Display recipes
function displayRecipes(recipes) {
    recipeList.innerHTML = "";

    if (recipes.length === 0) {
        recipeList.textContent = "No recipes found. Share the first one!";
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement("div");
        card.className = "recipe-card";

        if (recipe.image) {
            const img = document.createElement("img");
            img.src = recipe.image;
            img.alt = recipe.name;
            img.onerror = () => img.remove();
            card.appendChild(img);
        }

        const title = document.createElement("h3");
        title.textContent = recipe.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + recipe.category;

        const ingredients = document.createElement("p");
        ingredients.textContent = "Ingredients: " + recipe.ingredients;

        const instructions = document.createElement("p");
        instructions.textContent = "Instructions: " + recipe.instructions;

        const likeButton = document.createElement("button");
        likeButton.textContent = "❤️ " + (recipe.likes || 0);

        likeButton.onclick = async () => {
            try {
                await fetch(`/api/recipes/${recipe._id}/like`, {
                    method: "POST"
                });
                loadRecipes();
            } catch (error) {
                alert("Unable to like recipe");
            }
        };

        card.append(title, category, ingredients, instructions, likeButton);
        recipeList.appendChild(card);
    });
}

// Add a recipe
recipeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const recipe = {
        name: document.getElementById("recipeName").value,
        category: document.getElementById("category").value,
        image: document.getElementById("image").value,
        ingredients: document.getElementById("ingredients").value,
        instructions: document.getElementById("instructions").value
    };

    try {
        const response = await fetch("/api/recipes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recipe)
        });

        if (!response.ok) {
            throw new Error("Unable to save recipe");
        }

        recipeForm.reset();
        loadRecipes();
    } catch (error) {
        alert("Unable to save recipe. Please try again.");
        console.error(error);
    }
});

// Search recipes
searchInput.addEventListener("input", async () => {
    const query = searchInput.value.toLowerCase();

    try {
        const response = await fetch("/api/recipes");

        if (!response.ok) {
            throw new Error("Search failed");
        }

        const recipes = await response.json();

        const filtered = recipes.filter(recipe =>
            recipe.name.toLowerCase().includes(query) ||
            recipe.category.toLowerCase().includes(query)
        );

        displayRecipes(filtered);
    } catch (error) {
        console.error(error);
    }
});

loadRecipes();
