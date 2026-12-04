
const recipeForm = document.getElementById("recipeForm");
const recipeList = document.getElementById("recipeList");
const favoriteList = document.getElementById("favoriteList");
const searchInput = document.getElementById("search");

let allRecipes = [];
let activeCategory = "All";
let favorites = JSON.parse(localStorage.getItem("recipeFavorites") || "[]");

// Switch navigation tabs
function showTab(tabName) {
    const tabPages = document.querySelectorAll(".tab-page");
    const navTabs = document.querySelectorAll(".nav-tab");

    tabPages.forEach(page => {
        page.classList.toggle("active", page.id === tabName);
    });

    navTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.tab === tabName);
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Navigation button clicks
document.addEventListener("click", event => {
    const navButton = event.target.closest(".nav-tab");
    const goButton = event.target.closest("[data-go]");

    if (navButton) {
        showTab(navButton.dataset.tab);
    }

    if (goButton) {
        showTab(goButton.dataset.go);
    }
});

// Load recipes
async function loadRecipes() {
    try {
        const response = await fetch("/api/recipes");

        if (!response.ok) {
            throw new Error("Could not load recipes");
        }

        allRecipes = await response.json();
        renderRecipes();

    } catch (error) {
        console.error(error);

        if (recipeList) {
            recipeList.textContent =
                "Unable to load recipes. Please try again.";
        }
    }
}

// Create a recipe card
function createRecipeCard(recipe) {
    const card = document.createElement("article");
    card.className = "recipe-card";

    if (recipe.image) {
        const image = document.createElement("img");
        image.src = recipe.image;
        image.alt = recipe.name;
        image.onerror = () => image.remove();
        card.appendChild(image);
    }

    const title = document.createElement("h3");
    title.textContent = recipe.name;

    const category = document.createElement("p");
    category.textContent = "🍓 " + recipe.category;

    const details = document.createElement("div");
    details.hidden = true;

    const ingredients = document.createElement("p");
    ingredients.textContent =
        "🥕 Ingredients: " + recipe.ingredients;

    const instructions = document.createElement("p");
    instructions.textContent =
        "👩‍🍳 Instructions: " + recipe.instructions;

    details.append(ingredients, instructions);

    // Chef's Special
    const special = document.createElement("div");
    special.className = "chef-special";

    const specialTitle = document.createElement("h4");
    specialTitle.textContent = "✨ Chef's Special";

    special.appendChild(specialTitle);

    const specialFields = [
        ["💌 A Little Story", recipe.story],
        ["👩‍🍳 Chef's Secret", recipe.chefSecret],
        ["⭐ Difficulty", recipe.difficulty],
        ["⏱️ Preparation Time", recipe.prepTime],
        ["🔥 Cooking Time", recipe.cookTime],
        ["🍽️ Servings", recipe.servings],
        ["☕ Perfect Pairing", recipe.pairing]
    ];

    specialFields.forEach(([label, value]) => {
        if (value) {
            const paragraph = document.createElement("p");
            paragraph.textContent = label + ": " + value;
            special.appendChild(paragraph);
        }
    });

    details.appendChild(special);

    // Expand recipe
    const expandButton = document.createElement("button");
    expandButton.textContent = "View Recipe ↓";

    expandButton.onclick = () => {
        details.hidden = !details.hidden;

        expandButton.textContent = details.hidden
            ? "View Recipe ↓"
            : "Hide Recipe ↑";
    };

    // Like recipe
    const likeButton = document.createElement("button");
    likeButton.textContent = "♡ " + (recipe.likes || 0);

    likeButton.onclick = async () => {
        likeButton.disabled = true;

        try {
            const response = await fetch(
                `/api/recipes/${recipe._id}/like`,
                { method: "POST" }
            );

            if (!response.ok) {
                throw new Error("Like failed");
            }

            await loadRecipes();

        } catch (error) {
            alert("Unable to like recipe.");
            likeButton.disabled = false;
        }
    };

    // Favourite recipe
    const favoriteButton = document.createElement("button");

    favoriteButton.textContent = favorites.includes(recipe._id)
        ? "💗 Saved"
        : "♡ Save";

    favoriteButton.onclick = () => {
        toggleFavorite(recipe._id);
    };

    card.append(
        title,
        category,
        expandButton,
        details,
        likeButton,
        favoriteButton
    );

    return card;
}

// Display recipes
function renderRecipes() {
    if (!recipeList || !searchInput) return;

    const query = searchInput.value.toLowerCase();

    const filteredRecipes = allRecipes.filter(recipe => {
        const matchesSearch =
            recipe.name.toLowerCase().includes(query) ||
            recipe.category.toLowerCase().includes(query);

        const matchesCategory =
            activeCategory === "All" ||
            recipe.category.toLowerCase() ===
            activeCategory.toLowerCase();

        return matchesSearch && matchesCategory;
    });

    recipeList.innerHTML = "";

    if (filteredRecipes.length === 0) {
        recipeList.textContent =
            "No recipes found. Try another search! 🍓";
    }

    filteredRecipes.forEach(recipe => {
        recipeList.appendChild(createRecipeCard(recipe));
    });

    renderFavorites();
}

// Save or remove favourite
function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem(
        "recipeFavorites",
        JSON.stringify(favorites)
    );

    renderRecipes();
}

// Display favourites
function renderFavorites() {
    if (!favoriteList) return;

    favoriteList.innerHTML = "";

    const favoriteRecipes = allRecipes.filter(recipe =>
        favorites.includes(recipe._id)
    );

    if (favoriteRecipes.length === 0) {
        favoriteList.textContent =
            "Your cookbook is waiting for favourites! 💗";
        return;
    }

    favoriteRecipes.forEach(recipe => {
        favoriteList.appendChild(createRecipeCard(recipe));
    });
}

// Add a recipe
if (recipeForm) {
    recipeForm.addEventListener("submit", async event => {
        event.preventDefault();

        const recipe = {
            name: document.getElementById("recipeName").value.trim(),
            category: document.getElementById("category").value.trim(),
            image: document.getElementById("image").value.trim(),
            ingredients: document.getElementById("ingredients").value.trim(),
            instructions: document.getElementById("instructions").value.trim(),
            story: document.getElementById("story").value.trim(),
            chefSecret: document.getElementById("chefSecret").value.trim(),
            difficulty: document.getElementById("difficulty").value,
            prepTime: document.getElementById("prepTime").value.trim(),
            cookTime: document.getElementById("cookTime").value.trim(),
            servings: document.getElementById("servings").value.trim(),
            pairing: document.getElementById("pairing").value.trim()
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
            await loadRecipes();
            showTab("explore");

        } catch (error) {
            alert("Unable to save recipe. Please try again.");
            console.error(error);
        }
    });
}

// Search
if (searchInput) {
    searchInput.addEventListener("input", renderRecipes);
}

// Category filters
document.querySelectorAll(".filter-chip").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".filter-chip.active")
            ?.classList.remove("active");

        button.classList.add("active");
        activeCategory = button.dataset.category;

        renderRecipes();
    });
});

// Load recipes when the page opens
loadRecipes();
