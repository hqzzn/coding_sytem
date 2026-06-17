// Selected zodiac state
let selectedZodiac = null;

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
    setupZodiacSelection();
});

// Setup event listeners for zodiac grid cards
function setupZodiacSelection() {
    const cards = document.querySelectorAll(".zodiac-card");
    const submitBtn = document.getElementById("submit-button");

    cards.forEach(card => {
        card.addEventListener("click", () => {
            // Remove selection from others
            cards.forEach(c => c.classList.remove("selected"));
            
            // Add selection to clicked
            card.classList.add("selected");
            selectedZodiac = card.getAttribute("data-zodiac");
            
            // Enable submit button
            submitBtn.removeAttribute("disabled");
            
            // Play a very subtle haptic/audio cue in native if supported (optional)
            if (window.navigator.vibrate) {
                window.navigator.vibrate(10);
            }
        });
    });
}

// Fetch fortune details from Flask backend API
async function getFortune(event) {
    event.preventDefault();
    if (!selectedZodiac) return;

    const nameInput = document.getElementById("user-name");
    const userName = nameInput.value.trim();

    // Toggle sections
    const inputSection = document.getElementById("input-section");
    const loadingSection = document.getElementById("loading-section");
    const resultSection = document.getElementById("result-section");

    inputSection.style.display = "none";
    inputSection.setAttribute("aria-hidden", "true");
    
    loadingSection.style.display = "flex";
    loadingSection.setAttribute("aria-hidden", "false");

    const startTime = Date.now();

    try {
        const response = await fetch("/api/fortune", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                zodiac: selectedZodiac,
                name: userName
            })
        });

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        // Populate Result Fields
        document.getElementById("res-date").innerText = formatDate(data.date);
        document.getElementById("res-name-zodiac").innerText = `${data.name} / ${data.zodiac}`;
        document.getElementById("res-fortune").innerText = data.fortune;
        document.getElementById("res-description").innerText = data.description;
        
        // Render Star Ratings
        document.getElementById("res-love-stars").innerHTML = generateStarsHTML(data.love);
        document.getElementById("res-work-stars").innerHTML = generateStarsHTML(data.work);
        document.getElementById("res-money-stars").innerHTML = generateStarsHTML(data.money);

        // Lucky items
        document.getElementById("res-lucky-item").innerText = data.lucky_item;
        
        // Lucky color with dynamically matching inline styles
        const colorValEl = document.getElementById("res-lucky-color");
        colorValEl.innerText = data.lucky_color;

        // Add a celestial delay for the ritual feeling (min 1.5 seconds)
        const elapsedTime = Date.now() - startTime;
        const delay = Math.max(1500 - elapsedTime, 0);

        setTimeout(() => {
            loadingSection.style.display = "none";
            loadingSection.setAttribute("aria-hidden", "true");
            
            resultSection.style.display = "block";
            resultSection.setAttribute("aria-hidden", "false");
        }, delay);

    } catch (error) {
        console.error(error);
        alert("運命のささやきを聞き取ることに失敗しました。もう一度お試しください。");
        resetApp();
    }
}

// Reset app back to input form
function resetApp() {
    selectedZodiac = null;
    
    // Reset inputs
    document.getElementById("user-name").value = "";
    document.querySelectorAll(".zodiac-card").forEach(c => c.classList.remove("selected"));
    document.getElementById("submit-button").setAttribute("disabled", "true");

    // Toggle sections
    document.getElementById("result-section").style.display = "none";
    document.getElementById("result-section").setAttribute("aria-hidden", "true");
    
    document.getElementById("loading-section").style.display = "none";
    document.getElementById("loading-section").setAttribute("aria-hidden", "true");
    
    const inputSection = document.getElementById("input-section");
    inputSection.style.display = "block";
    inputSection.setAttribute("aria-hidden", "false");
}

// Helper: Generate Stars HTML
function generateStarsHTML(rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<span class="star-filled">★</span>';
        } else {
            stars += '<span class="star-empty" style="color: var(--text-muted); opacity: 0.3;">★</span>';
        }
    }
    return stars;
}

// Helper: Format Date String to Japanese Layout
function formatDate(dateStr) {
    try {
        const d = new Date(dateStr);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const day = d.getDate();
        return `${year}年${month}月${day}日`;
    } catch {
        return dateStr;
    }
}
