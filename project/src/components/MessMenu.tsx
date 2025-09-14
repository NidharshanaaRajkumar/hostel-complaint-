import React from "react";

const messMenu = {
  1: { breakfast: "Idli & chutney", lunch: "Veg biryani, raita", eveningSnacks: "Samosa & tea", dinner: "Chapati & dal" },
  2: { breakfast: "Dosa & sambar", lunch: "Curd rice, papad", eveningSnacks: "Pakoda", dinner: "Fried rice & manchurian" },
  3: { breakfast: "Pongal & chutney", lunch: "Tomato rice, curd", eveningSnacks: "Banana chips", dinner: "Roti & veg curry" },
  4: { breakfast: "Poori & masala", lunch: "Sambar rice, poriyal", eveningSnacks: "Bread pakoda", dinner: "Veg pulao & raita" },
  5: { breakfast: "Upma & chutney", lunch: "Lemon rice, appalam", eveningSnacks: "Tea & biscuits", dinner: "Idiyappam & kurma" },
  6: { breakfast: "Aloo paratha & pickle", lunch: "Chole rice", eveningSnacks: "Bhel puri", dinner: "Noodles & gobi manchurian" },
  7: { breakfast: "Pongal & vada", lunch: "Veg thali (sambar, rasam, poriyal)", eveningSnacks: "Murukku & tea", dinner: "Chapati & paneer curry" },
  8: { breakfast: "Idli & sambar", lunch: "Veg biryani", eveningSnacks: "Sundal", dinner: "Roti & dal fry" },
  9: { breakfast: "Dosa & chutney", lunch: "Curd rice", eveningSnacks: "Samosa", dinner: "Veg fried rice" },
  10: { breakfast: "Upma", lunch: "Sambar rice", eveningSnacks: "Pakoda", dinner: "Roti & aloo curry" },
  11: { breakfast: "Poori masala", lunch: "Tomato rice", eveningSnacks: "Tea & biscuits", dinner: "Veg pulao" },
  12: { breakfast: "Idiyappam & kurma", lunch: "Lemon rice", eveningSnacks: "Banana chips", dinner: "Chapati & veg curry" },
  13: { breakfast: "Aloo paratha", lunch: "Chole rice", eveningSnacks: "Bhel puri", dinner: "Noodles & chilli paneer" },
  14: { breakfast: "Pongal", lunch: "Veg thali", eveningSnacks: "Murukku", dinner: "Chapati & mixed veg curry" },
  15: { breakfast: "Idli & chutney", lunch: "Veg biryani", eveningSnacks: "Samosa", dinner: "Roti & dal" },
  16: { breakfast: "Dosa & sambar", lunch: "Curd rice", eveningSnacks: "Pakoda", dinner: "Fried rice" },
  17: { breakfast: "Pongal", lunch: "Tomato rice", eveningSnacks: "Banana chips", dinner: "Roti & curry" },
  18: { breakfast: "Poori masala", lunch: "Sambar rice", eveningSnacks: "Bread pakoda", dinner: "Veg pulao" },
  19: { breakfast: "Upma", lunch: "Lemon rice", eveningSnacks: "Tea & biscuits", dinner: "Idiyappam & kurma" },
  20: { breakfast: "Aloo paratha", lunch: "Chole rice", eveningSnacks: "Bhel puri", dinner: "Noodles" },
  21: { breakfast: "Pongal & vada", lunch: "Veg thali", eveningSnacks: "Murukku", dinner: "Chapati & paneer curry" },
  22: { breakfast: "Idli & chutney", lunch: "Veg biryani", eveningSnacks: "Samosa", dinner: "Chapati & dal" },
  23: { breakfast: "Dosa & sambar", lunch: "Curd rice", eveningSnacks: "Pakoda", dinner: "Fried rice" },
  24: { breakfast: "Pongal", lunch: "Tomato rice", eveningSnacks: "Banana chips", dinner: "Roti & curry" },
  25: { breakfast: "Poori masala", lunch: "Sambar rice", eveningSnacks: "Bread pakoda", dinner: "Veg pulao" },
  26: { breakfast: "Upma", lunch: "Lemon rice", eveningSnacks: "Tea & biscuits", dinner: "Idiyappam & kurma" },
  27: { breakfast: "Aloo paratha", lunch: "Chole rice", eveningSnacks: "Bhel puri", dinner: "Noodles" },
  28: { breakfast: "Pongal & vada", lunch: "Veg thali", eveningSnacks: "Murukku", dinner: "Chapati & paneer curry" },
  29: { breakfast: "Idli", lunch: "Veg biryani", eveningSnacks: "Samosa", dinner: "Roti & dal" },
  30: { breakfast: "Dosa", lunch: "Curd rice", eveningSnacks: "Pakoda", dinner: "Fried rice" },
  31: { breakfast: "Pongal", lunch: "Tomato rice", eveningSnacks: "Banana chips", dinner: "Chapati & veg curry" },
};

const MessMenu = () => {
  return (
    <div
      className="min-h-screen py-12 px-4 flex flex-col items-center justify-center"
      style={{
        background: "linear-gradient(120deg, #f3f3f3 0%, #e5e5e5 100%)",
      }}
    >
      <div className="max-w-4xl w-full">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-blue-700 mb-2 tracking-tight">
            Monthly Mess Menu
          </h1>
          <p className="text-lg text-black">
            Discover the daily menu for breakfast, lunch, snacks, and dinner. Enjoy a variety of healthy and tasty meals every day!
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Object.keys(messMenu)
            .sort((a, b) => Number(a) - Number(b))
            .map((day) => (
              <div
                key={day}
                className="border border-gray-400 rounded-xl p-6 shadow bg-white hover:shadow-lg transition-shadow duration-200"
              >
                <h2 className="font-semibold text-lg text-black mb-4 tracking-wide">
                  Day {day}
                </h2>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="font-medium text-black w-36">Breakfast:</span>
                    <span className="text-black">{messMenu[day].breakfast}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-black w-36">Lunch:</span>
                    <span className="text-black">{messMenu[day].lunch}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-black w-36">Evening Snacks:</span>
                    <span className="text-black">{messMenu[day].eveningSnacks}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-black w-36">Dinner:</span>
                    <span className="text-black">{messMenu[day].dinner}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default MessMenu;
