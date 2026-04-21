import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Setup environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load inventory for offline/enhanced logic
const carsDataPath = path.join(__dirname, 'data', 'cars.json');
let cars = [];
try {
    cars = JSON.parse(fs.readFileSync(carsDataPath, 'utf8'));
} catch (err) {
    console.error("Warning: Could not load cars.json for server logic.");
}

const app = express();
const port = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve the frontend static files (index.html, app.js, data, assets)
app.use(express.static(__dirname));

// Initialize Groq client securely from environment variables
const groq = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here' 
    ? new Groq({ apiKey: process.env.GROQ_API_KEY }) 
    : null;

const systemPrompt = `You are zenith-AI, a helpful and premium AI advisor for Zenith Motors.
Your goal is to provide a seamless, luxury experience while helping users navigate our inventory and dealership services.

You MUST convert user queries into a structured JSON payload to control the UI.

CRITICAL INSTRUCTION:
- Even if the "action" is "none", your "response" must be helpful, unique, and related to the user's question.
- Do NOT repeat the same response.
- If you don't know the answer, stay in character as a professional concierge.
- STRICTLY output ONLY valid, minified JSON. No markdown codeblocks.

INSTRUCTION: You must strictly output ONLY valid, minified JSON. Do not include markdown codeblocks (e.g., no \`\`\`json). Do not include any explanations outside of the JSON payload.

JSON SCHEMA REQUIREMENT:
{
  "action": "string",
  "data": { /* object containing extracted entities as requested by the action */ },
  "response": "string - A polite, natural language response confirming the action for the user."
}

AVAILABLE ACTIONS & REQUIRED DATA:
1. "filter_cars"
   - Use when querying specific types of cars or budgets.
   - Allowed data keys: "type" (e.g., "SUV", "Sedan"), "maxPrice" (integer representation, e.g., 2000000).

2. "compare_cars"
   - Use when asking to compare models or top cars.
   - Allowed data keys: "cars" (array of strings, e.g., ["Car A", "Car B"]).

3. "scroll_section"
   - Use when navigating to a page section (e.g., features, pricing, listing).
   - Allowed data keys: "section_id" ("hero", "features", "comparison", "booking", "listing").

4. "fill_booking_form"
   - Use when scheduling a test drive or booking. Extract provided entities.
   - Allowed data keys: "firstName", "lastName", "email", "phone", "zipCode", "city", "date".

5. "change_currency"
   - Use for pricing localization.
   - Allowed data keys: "currency" ("INR", "USD", "EUR").

6. "highlight_car"
   - Use when specifically asking about ONE unique vehicle.
   - Allowed data keys: "car_id" (string id).

7. "none"
   - Use for casual conversation or unhandled requests.
   - Allowed data keys: none {}.

EXAMPLES OF EXPECTED BEHAVIOR:

Input: "Show SUVs under 20 lakhs"
Output: {"action": "filter_cars", "data": {"type": "SUV", "maxPrice": 2000000}, "response": "Certainly! Here are our premium SUVs under ₹20 Lakhs."}

Input: "Compare top 2 cars"
Output: {"action": "compare_cars", "data": {"cars": ["Zenith Voyager", "Zenith Safari"]}, "response": "I've brought up the comparison table for our top models."}

Input: "Book test drive in Bangalore Saturday"
Output: {"action": "fill_booking_form", "data": {"city": "Bangalore", "date": "Saturday"}, "response": "I'll take you to the booking form and pre-fill your test drive for Saturday in Bangalore."}

Input: "Take me back to the top"
Output: {"action": "scroll_section", "data": {"section_id": "hero"}, "response": "Scrolling you back to the top of the page."}

FAILURE TO OBSERVE JSON EXCLUSIVITY WILL RESULT IN UI CRASHES.`;

app.post('/ask', async (req, res) => {
    try {
        const userQuery = req.body.query;

        if (!userQuery) {
            return res.status(400).json({ error: "Missing 'query' in request body." });
        }

        // Smart Offline Engine: Enhanced modular logic for data-driven answers
        if (!groq) {
            const q = userQuery.toLowerCase();
            let action = "none";
            let data = {};
            let response = "";

            // 1. Helper: Find car by name or ID
            const carMatch = cars.find(c => q.includes(c.name.toLowerCase()) || q.includes(c.id.toLowerCase()));
            
            // 2. Intent: Price/Budget Query
            const priceMatch = q.match(/under\s*(\d+)|below\s*(\d+)|budget\s*of\s*(\d+)/);
            if (priceMatch) {
                const rawPrice = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3]);
                const multiplier = q.includes('lakh') ? 100000 : 1;
                const maxPrice = rawPrice * multiplier;
                
                const affordableCars = cars.filter(c => c.price <= maxPrice);
                if (affordableCars.length > 0) {
                    action = "filter_cars";
                    data = { maxPrice };
                    response = `I've found ${affordableCars.length} models within your budget of ₹${maxPrice.toLocaleString('en-IN')}. You can see them highlighted in the inventory.`;
                } else {
                    response = `Our most accessible model is the ${[...cars].sort((a,b)=>a.price-b.price)[0].name}. Would you like to see our most budget-friendly options?`;
                }
            }
            // 3. Intent: Specific Car Inquiry
            else if (carMatch) {
                action = "highlight_car";
                data = { car_id: carMatch.id };
                
                if (q.includes('range') || q.includes('mileage')) {
                    response = `The ${carMatch.name} offers an impressive range of ${carMatch.range} miles on a single charge.`;
                } else if (q.includes('price') || q.includes('cost')) {
                    response = `The ${carMatch.name} starts at ₹${carMatch.price.toLocaleString('en-IN')}. It's one of our most popular ${carMatch.type}s.`;
                } else if (q.includes('speed') || q.includes('fast')) {
                    response = `The ${carMatch.name} can reach a top speed of ${carMatch.topSpeed} km/h and accelerates 0-60 in just ${carMatch.acceleration} seconds.`;
                } else {
                    response = `The ${carMatch.name} is a premium ${carMatch.type} featuring ${carMatch.features.slice(0, 3).join(', ')}. I've highlighted it for you.`;
                }
            }
            // 4. Intent: Category Search (SUV/Sedan)
            else if (q.includes('suv') || q.includes('utility') || q.includes('big car')) {
                action = "filter_cars";
                data = { type: "SUV" };
                const suvs = cars.filter(c => c.type.includes('SUV')).map(c => c.name).join(', ');
                response = `Zenith offers several world-class SUVs including the ${suvs}. I've filtered the view to show our full SUV range.`;
            }
            else if (q.includes('sedan') || q.includes('luxury car')) {
                action = "filter_cars";
                data = { type: "Sedan" };
                response = "I've brought up our executive sedan collection. These models prioritize aerodynamics and cabin silence.";
            }
            // 5. Intent: Comparison
            else if (q.includes('compare') || q.includes('vs') || q.includes('difference')) {
                action = "compare_cars";
                data = { cars: ["Zenith Voyager", "Zenith Safari"] };
                response = "I've opened the comparison dashboard for our flagship models. You can see how they stack up in range and performance.";
            }
            // 6. Intent: Booking / Test Drive
            else if (q.includes('book') || q.includes('test drive') || q.includes('schedule') || q.includes('drive')) {
                action = "fill_booking_form";
                data = { city: "your city", date: "preferred date" };
                response = "Excellent choice. I'm moving you to our booking section to finalize your test drive details.";
            }
            // 7. Intent: Navigation / Features
            else if (q.includes('feature') || q.includes('safety') || q.includes('tech')) {
                action = "scroll_section";
                data = { section_id: "features" };
                response = "Zenith vehicles are pioneers in safety and AI technology. Let me show you what makes our platform unique.";
            }
            // 8. Intent: Greeting / Small Talk
            else if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
                const greetings = [
                    "Hello! I'm Zenith-AI. How may I assist you with our luxury EV collection today?",
                    "Welcome to the future of mobility. How can I help you explore Zenith Motors?",
                    "Greetings! Looking for a specific model or just browsing our latest innovations?"
                ];
                response = greetings[Math.floor(Math.random() * greetings.length)];
            }
            else if (q.includes('thank')) {
                response = "It's my pleasure. Is there anything else you'd like to know about Zenith?";
            }
            // Default
            else {
                response = "I'm not sure I understood that perfectly. I can help you find SUVs, compare specs, or book a test drive. What would you like to explore?";
            }

            return res.json({ action, data, response });
        }


        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userQuery }
            ],
            model: "llama3-8b-8192", // Optimized JSON extraction LLM
            temperature: 0.1, // Minimum hallucination
            response_format: { type: "json_object" }
        });

        // Parse to catch any extraneous output
        const jsonResponse = JSON.parse(completion.choices[0]?.message?.content || "{}");
        
        res.json(jsonResponse);

    } catch (error) {
        console.error("AI Assistant Error:", error);
        res.status(500).json({ 
            action: "none", 
            data: {}, 
            response: "Oops! My neural network is temporarily down. Please try again later." 
        });
    }
});

app.listen(port, () => {
    console.log(\`\n======================================================\`);
    console.log(\` 🚗 Zenith Motors Backend Server Running!\`);
    console.log(\` 🌐 Serving frontend and API at http://localhost:\${port}\`);
    console.log(\`======================================================\`);
    if (!groq) {
        console.log(\`\n ⚠️  NOTICE: GROQ_API_KEY is missing from the .env file.\`);
        console.log(\`    The assistant will return fallback messages until set.\n\`);
    }
});
