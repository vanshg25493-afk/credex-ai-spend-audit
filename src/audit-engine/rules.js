export const toolsPricing = {
  "ChatGPT": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Plus": { price: 20, seats: 1, type: "individual" },
      "Team": { price: 25, minSeats: 2, type: "team" }, 
      "Enterprise": { price: 60, minSeats: 150, type: "enterprise" } 
    },
    category: "LLM Chat"
  },
  "Claude": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Pro": { price: 20, seats: 1, type: "individual" },
      "Team": { price: 30, minSeats: 5, type: "team" }
    },
    category: "LLM Chat"
  },
  "Cursor": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Pro": { price: 20, seats: 1, type: "individual" },
      "Business": { price: 40, minSeats: 1, type: "team" }
    },
    category: "AI IDE"
  },
  "GitHub Copilot": {
    plans: {
      "Individual": { price: 10, seats: 1, type: "individual" },
      "Business": { price: 19, minSeats: 1, type: "team" },
      "Enterprise": { price: 39, minSeats: 1, type: "enterprise" }
    },
    category: "AI IDE"
  },
  "Gemini": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Advanced": { price: 20, seats: 1, type: "individual" },
      "Enterprise": { price: 30, minSeats: 1, type: "team" }
    },
    category: "LLM Chat"
  },
  "Windsurf": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Pro": { price: 15, seats: 1, type: "individual" }
    },
    category: "AI IDE"
  },
  "v0": {
    plans: {
      "Free": { price: 0, seats: 1, type: "individual" },
      "Premium": { price: 20, seats: 1, type: "individual" }
    },
    category: "UI Generation"
  },
  "OpenAI API": {
    isAPI: true,
    category: "API"
  },
  "Anthropic API": {
    isAPI: true,
    category: "API"
  }
};

export function analyzeSpend(toolData) {
  const { toolName, currentPlan, monthlySpend, seats, useCase, teamSize } = toolData;
  let recommendation = null;
  let estimatedSavings = 0;
  let reasoning = "";

  const tool = toolsPricing[toolName];
  if (!tool) {
    return { recommendation, estimatedSavings, reasoning: "Tool not found in our database." };
  }

  const spendNum = parseFloat(monthlySpend) || 0;
  const seatsNum = parseInt(seats, 10) || 1;

  if (tool.isAPI) {
    if (spendNum > 500) {
      if (toolName === "Anthropic API") {
        recommendation = "Switch partially to Gemini API or use prompt caching.";
        estimatedSavings = spendNum * 0.3; // estimated 30% savings
        reasoning = "Heavy Anthropic API spend can be optimized by routing simpler tasks to cheaper models like Gemini 1.5 Flash or utilizing Claude Prompt Caching.";
      } else if (toolName === "OpenAI API") {
        recommendation = "Use GPT-4o-mini for simpler tasks or batch API.";
        estimatedSavings = spendNum * 0.4;
        reasoning = "OpenAI Batch API offers 50% discount. Also, routing easy tasks to GPT-4o-mini reduces costs significantly.";
      }
    } else {
      recommendation = "Monitor usage. Current spend is reasonable.";
      estimatedSavings = 0;
      reasoning = "Your API spend is within normal ranges for a small project.";
    }
    return { recommendation, estimatedSavings, reasoning };
  }

  const currentPlanInfo = tool.plans[currentPlan];
  if (!currentPlanInfo) {
     return { recommendation, estimatedSavings, reasoning: "Plan not recognized." };
  }

  const actualExpectedMonthly = currentPlanInfo.price * seatsNum;

  if (currentPlanInfo.type === "team" && seatsNum < (currentPlanInfo.minSeats || 2)) {
     const alternativePlanName = Object.keys(tool.plans).find(p => tool.plans[p].type === "individual" && tool.plans[p].price > 0);
     if (alternativePlanName) {
       const altPlan = tool.plans[alternativePlanName];
       recommendation = `Downgrade to ${alternativePlanName}`;
       estimatedSavings = actualExpectedMonthly - (altPlan.price * seatsNum);
       reasoning = `${currentPlan} tier is unnecessary for ${seatsNum} users. You get the same core value with ${alternativePlanName} for less.`;
     }
  }

  if (toolName === "Cursor" && currentPlan === "Business" && seatsNum < 5) {
     recommendation = `Downgrade to Pro`;
     estimatedSavings = actualExpectedMonthly - (20 * seatsNum);
     reasoning = `Business tier is meant for centralized billing and privacy controls for larger teams. Pro is sufficient for small teams.`;
  }

  if (currentPlanInfo.type === "individual" && seatsNum >= 5) {
      const teamPlanName = Object.keys(tool.plans).find(p => tool.plans[p].type === "team");
      if (teamPlanName) {
         recommendation = `Upgrade to ${teamPlanName} for centralized billing and admin controls.`;
         estimatedSavings = 0; 
         reasoning = `Managing ${seatsNum} individual ${toolName} accounts is an administrative nightmare. ${teamPlanName} offers better management.`;
      }
  }
  
  if (useCase === "casual" || useCase === "learning") {
     if (currentPlanInfo.price > 0) {
        recommendation = `Downgrade to Free plan`;
        estimatedSavings = actualExpectedMonthly;
        reasoning = `For casual usage and learning, the free tier of ${toolName} is more than capable enough.`;
     }
  }

  if (!recommendation) {
    recommendation = "Current setup looks optimal.";
    estimatedSavings = 0;
    reasoning = "You are on the right plan for your team size and use case.";
  }

  if (estimatedSavings < 0) estimatedSavings = 0;

  return { recommendation, estimatedSavings, reasoning };
}

export function analyzeOverlap(stack) {
  const categories = {};
  const overlaps = [];

  stack.forEach(t => {
    const toolInfo = toolsPricing[t.toolName];
    if (toolInfo && toolInfo.category) {
      if (!categories[toolInfo.category]) categories[toolInfo.category] = [];
      categories[toolInfo.category].push(t);
    }
  });

  Object.keys(categories).forEach(cat => {
    const toolsInCat = categories[cat];
    if (toolsInCat.length > 1) {
      const names = toolsInCat.map(t => t.toolName).join(" and ");
      const potentialSavings = toolsInCat.reduce((acc, t) => acc + t.monthlySpend, 0) - Math.max(...toolsInCat.map(t => t.monthlySpend));
      
      overlaps.push({
        category: cat,
        tools: toolsInCat.map(t => t.toolName),
        message: `You are paying for multiple tools in the '${cat}' category (${names}). Consider consolidating to a single tool.`,
        potentialSavings
      });
    }
  });

  return overlaps;
}
