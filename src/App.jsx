import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function LifeMindResetApp() {
  // ================= AUTH =================
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ================= INSTALL APP =================
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // ================= BUDGET =================
  const [budgetId, setBudgetId] = useState(null);

  const [income, setIncome] = useState(0);
  const [bills, setBills] = useState(0);
  const [food, setFood] = useState(0);
  const [savings, setSavings] = useState(0);

  const moneyLeft = income - bills - food - savings;

  // ================= GOALS =================
  const [goals, setGoals] = useState([
    "Drink more water",
    "Save money",
    "Stick to meal plan",
  ]);

  const [goalInput, setGoalInput] = useState("");

  // ================= MEAL PLAN =================
  const [mealPlan, setMealPlan] = useState({
    monday: "",
    tuesday: "",
    wednesday: "",
    thursday: "",
    friday: "",
    weekend: "",
  });

  // ================= GROCERIES =================
  const [groceries, setGroceries] = useState([]);

  // ================= CHECKLIST =================
  const [checklist, setChecklist] = useState({
    shower: false,
    meals: false,
    clean: false,
    mindset: false,
    sleep: false,
  });

  // ================= MOOD =================
  const [mood, setMood] = useState(5);

  // =========================================================
  // AUTH LISTENER
  // =========================================================
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUser(user || null);
      setLoading(false);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // =========================================================
  // LOAD USER BUDGET
  // =========================================================
  useEffect(() => {
    const loadBudget = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .order("id", { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.log("Load error:", error.message);
        return;
      }

      if (data) {
        setIncome(data.income || 0);
        setBills(data.bills || 0);
        setFood(data.food || 0);
        setSavings(data.savings || 0);
        setBudgetId(data.id);
      }
    };

    loadBudget();
  }, [user]);

  // =========================================================
  // INSTALL APP
  // =========================================================
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () =>
      window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    await deferredPrompt.userChoice;

    setDeferredPrompt(null);
  };

  // =========================================================
  // AUTH FUNCTIONS
  // =========================================================
  const signUp = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Account created! Check your email.");
    }
  };

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // =========================================================
  // SAVE BUDGET
  // =========================================================
  const saveBudgetToDatabase = async () => {
    if (!user) {
      alert("Not logged in");
      return;
    }

    const payload = {
      income,
      bills,
      food,
      savings,
      user_id: user.id,
    };

    let response;

    if (budgetId) {
      response = await supabase
        .from("budgets")
        .update(payload)
        .eq("id", budgetId)
        .eq("user_id", user.id);
    } else {
      response = await supabase
        .from("budgets")
        .insert([payload])
        .select()
        .single();

      if (response.data) {
        setBudgetId(response.data.id);
      }
    }

    if (response.error) {
      console.log(response.error);
      alert(response.error.message);
    } else {
      alert("Budget saved!");
    }
  };

  // =========================================================
  // GOALS
  // =========================================================
  const addGoal = () => {
    if (!goalInput.trim()) return;

    setGoals([...goals, goalInput]);
    setGoalInput("");
  };

  const removeGoal = (index) => {
    const updated = goals.filter((_, i) => i !== index);
    setGoals(updated);
  };

  // =========================================================
  // GROCERIES
  // =========================================================
  const generateGroceries = () => {
    const text = Object.values(mealPlan).join(" ").toLowerCase();

    const map = {
      chicken: ["chicken"],
      beef: ["beef"],
      eggs: ["eggs"],
      rice: ["rice"],
      pasta: ["pasta"],
      bread: ["bread"],
      milk: ["milk"],
      cheese: ["cheese"],
      potatoes: ["potato", "potatoes"],
      vegetables: ["vegetable", "veggies", "salad"],
      onion: ["onion"],
      garlic: ["garlic"],
      tomato: ["tomato"],
    };

    const items = [];

    Object.entries(map).forEach(([item, keywords]) => {
      if (keywords.some((k) => text.includes(k))) {
        items.push(item);
      }
    });

    setGroceries(items);
  };

  // =========================================================
  // RESET CHECKLIST
  // =========================================================
  const resetChecklist = () => {
    setChecklist({
      shower: false,
      meals: false,
      clean: false,
      mindset: false,
      sleep: false,
    });
  };

  // =========================================================
  // LOGIN SCREEN
  // =========================================================
  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-3xl shadow-lg w-80 space-y-3">

          <h1 className="text-2xl font-bold text-center">
            Life Reset Login
          </h1>

          <input
            className="w-full border p-3 rounded-xl"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="w-full border p-3 rounded-xl"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={signIn}
            className="w-full bg-black text-white p-3 rounded-xl"
          >
            Sign In
          </button>

          <button
            onClick={signUp}
            className="w-full bg-gray-300 p-3 rounded-xl"
          >
            Sign Up
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN APP
  // =========================================================
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="bg-white p-6 rounded-3xl shadow-lg">
          <div className="flex justify-between items-center">

            <div>
              <h1 className="text-4xl font-bold">
                Life & Mind Reset
              </h1>

              <p className="text-gray-600 mt-2">
                Budget • Goals • Meals • Mindset
              </p>
            </div>

            <button
              onClick={signOut}
              className="bg-red-500 text-white px-4 py-2 rounded-xl"
            >
              Logout
            </button>
          </div>

          {deferredPrompt && (
            <button
              onClick={installApp}
              className="mt-4 bg-green-600 text-white px-4 py-2 rounded-xl"
            >
              Install App
            </button>
          )}
        </div>

        {/* TOP GRID */}
        <div className="grid md:grid-cols-3 gap-6">

          {/* BUDGET */}
          <div className="bg-white p-6 rounded-3xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">
              Budget Tracker
            </h2>

            <input
              className="w-full border p-3 rounded-xl mb-3"
              placeholder="Income"
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
            />

            <input
              className="w-full border p-3 rounded-xl mb-3"
              placeholder="Bills"
              value={bills}
              onChange={(e) => setBills(Number(e.target.value))}
            />

            <input
              className="w-full border p-3 rounded-xl mb-3"
              placeholder="Food"
              value={food}
              onChange={(e) => setFood(Number(e.target.value))}
            />

            <input
              className="w-full border p-3 rounded-xl mb-3"
              placeholder="Savings"
              value={savings}
              onChange={(e) => setSavings(Number(e.target.value))}
            />

            <div className="font-bold text-xl mt-3">
              Money Left: ${moneyLeft}
            </div>

            <button
              onClick={saveBudgetToDatabase}
              className="mt-4 w-full bg-blue-600 text-white py-3 rounded-xl"
            >
              Save Budget
            </button>
          </div>

          {/* GOALS */}
          <div className="bg-white p-6 rounded-3xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">
              Goals
            </h2>

            <div className="space-y-2">
              {goals.map((goal, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center"
                >
                  <span>• {goal}</span>

                  <button
                    onClick={() => removeGoal(index)}
                    className="text-red-500"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-4">
              <input
                className="flex-1 border p-3 rounded-xl"
                placeholder="Add goal"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
              />

              <button
                onClick={addGoal}
                className="bg-black text-white px-4 rounded-xl"
              >
                Add
              </button>
            </div>
          </div>

          {/* MOOD */}
          <div className="bg-white p-6 rounded-3xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">
              Mood Tracker
            </h2>

            <input
              type="range"
              min="1"
              max="10"
              value={mood}
              onChange={(e) => setMood(Number(e.target.value))}
              className="w-full"
            />

            <div className="mt-4 text-xl">
              Mood Score: {mood}/10
            </div>
          </div>
        </div>

        {/* MEALS + GROCERIES */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* MEAL PLANNER */}
          <div className="bg-white p-6 rounded-3xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">
              Meal Planner
            </h2>

            {Object.keys(mealPlan).map((day) => (
              <input
                key={day}
                className="w-full border p-3 rounded-xl mb-3"
                placeholder={day}
                value={mealPlan[day]}
                onChange={(e) =>
                  setMealPlan({
                    ...mealPlan,
                    [day]: e.target.value,
                  })
                }
              />
            ))}

            <button
              onClick={generateGroceries}
              className="bg-green-600 text-white px-4 py-3 rounded-xl w-full"
            >
              Generate Grocery List
            </button>
          </div>

          {/* GROCERY LIST */}
          <div className="bg-white p-6 rounded-3xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">
              Grocery List
            </h2>

            {groceries.length === 0 ? (
              <p className="text-gray-500">
                No groceries generated yet
              </p>
            ) : (
              groceries.map((item, index) => (
                <div key={index} className="mb-2">
                  • {item}
                </div>
              ))
            )}
          </div>
        </div>

        {/* RESET CHECKLIST */}
        <div className="bg-white p-6 rounded-3xl shadow-md">
          <h2 className="text-2xl font-bold mb-4">
            Daily Reset Checklist
          </h2>

          <div className="space-y-3">

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={checklist.shower}
                onChange={(e) =>
                  setChecklist({
                    ...checklist,
                    shower: e.target.checked,
                  })
                }
              />
              Morning shower
            </label>

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={checklist.meals}
                onChange={(e) =>
                  setChecklist({
                    ...checklist,
                    meals: e.target.checked,
                  })
                }
              />
              Healthy meals
            </label>

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={checklist.clean}
                onChange={(e) =>
                  setChecklist({
                    ...checklist,
                    clean: e.target.checked,
                  })
                }
              />
              Cleaned area
            </label>

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={checklist.mindset}
                onChange={(e) =>
                  setChecklist({
                    ...checklist,
                    mindset: e.target.checked,
                  })
                }
              />
              Positive mindset
            </label>

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={checklist.sleep}
                onChange={(e) =>
                  setChecklist({
                    ...checklist,
                    sleep: e.target.checked,
                  })
                }
              />
              Early bedtime
            </label>

            <button
              onClick={resetChecklist}
              className="mt-4 bg-red-500 text-white px-4 py-2 rounded-xl"
            >
              Reset Checklist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}