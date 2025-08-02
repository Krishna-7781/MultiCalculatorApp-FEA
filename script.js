// Dark Mode Toggle
const toggleBtn = document.getElementById("darkModeToggle");
const themeIcon = document.getElementById("themeIcon");

toggleBtn.onclick = () => {
  document.body.classList.toggle("dark");

  // Switch icon based on theme
  if (document.body.classList.contains("dark")) {
    themeIcon.textContent = "☀️"; // Sun icon
  } else {
    themeIcon.textContent = "🌙"; // Moon icon
  }

  // Animate icon flip
  themeIcon.style.transform = "rotate(360deg)";
  setTimeout(() => {
    themeIcon.style.transform = "rotate(0deg)";
  }, 300);

  // 🔄 Update chart themes if they exist
  if (typeof bmiChart !== 'undefined' && bmiChart) updateChartTheme(bmiChart);
  if (typeof currencyChart !== 'undefined' && currencyChart) updateChartTheme(currencyChart);
};

// Calculator Logic
function calculate() {
  const input = document.getElementById("calcInput").value;
  try {
    const result = eval(input);
    showResult("calcResult", `Result: ${result}`);
  } catch {
    showResult("calcResult", "Invalid Expression");
  }
}

// Animate result output
function showResult(id, message) {
  const element = document.getElementById(id);
  element.innerText = message;
  element.style.animation = "none";
  void element.offsetWidth; // Trigger reflow
  element.style.animation = "fadeUp 0.5s ease forwards";
}

// BMI Calculator
let bmiChart; // global reference

function calculateBMI() {
  const weight = parseFloat(document.getElementById("weight").value);
  const height = parseFloat(document.getElementById("height").value) / 100;

  if (weight > 0 && height > 0) {
    const bmi = weight / (height * height);
    showResult("bmiResult", `Your BMI is ${bmi.toFixed(2)} (${getBMICategory(bmi)})`);
    drawBMIChart(bmi.toFixed(2));
  } else {
    showResult("bmiResult", "Enter valid values");
  }

  function getBMICategory(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Overweight";
    return "Obese";
  }
}

function drawBMIChart(currentBMI) {
  const ctx = document.getElementById("bmiChart").getContext("2d");

  if (bmiChart) bmiChart.destroy();

  const theme = getChartThemeOptions(); // ✅ get theme colors

  bmiChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Underweight", "Normal", "Overweight", "Obese"],
      datasets: [
        {
          label: "BMI Range",
          data: [18.4, 24.9, 29.9, 34.9],
          borderColor: theme.borderColor,
          backgroundColor: theme.backgroundColor,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
        },
        {
          label: "Your BMI",
          data: [null, null, currentBMI, null],
          borderColor: "#ff5722",
          backgroundColor: "#ff5722",
          pointRadius: 7,
          type: "scatter",
          showLine: false,
        },
      ]
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: theme.fontColor // ✅ legend text color
          }
        },
        tooltip: {
          callbacks: {
            label: (context) => `${context.dataset.label}: ${context.raw}`
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: theme.fontColor // ✅ X-axis label color
          },
          grid: {
            color: theme.fontColor + "22" // optional subtle grid
          }
        },
        y: {
          beginAtZero: true,
          suggestedMax: 40,
          ticks: {
            color: theme.fontColor // ✅ Y-axis label color
          },
          grid: {
            color: theme.fontColor + "22"
          }
        }
      }
    }
  });
}


function downloadBMIChart() {
  const link = document.createElement("a");
  link.download = "bmi_chart.jpg";
  link.href = document.getElementById("bmiChart").toDataURL("image/jpeg", 1.0);
  link.click();
}

// Currency Converter (with chart)
let currencyChart;

async function convertCurrency() {
  const amount = parseFloat(document.getElementById("amount").value);
  const toCurrency = document.getElementById("currency").value;

  if (!amount || amount <= 0) {
    showResult("currencyResult", "Enter a valid amount.");
    return;
  }

  try {
    const res = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=INR&to=${toCurrency}`);
    const data = await res.json();
    const result = data.rates[toCurrency].toFixed(2);

    showResult("currencyResult", `${amount} INR = ${result} ${toCurrency}`);
    drawCurrencyTrend(toCurrency);

  } catch (err) {
    showResult("currencyResult", "Conversion failed. Try again.");
  }
}

async function drawCurrencyTrend(toCurrency) {
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const res = await fetch(`https://api.frankfurter.app/${startDate}..${endDate}?from=INR&to=${toCurrency}`);
  const data = await res.json();

  const labels = Object.keys(data.rates);
  const rates = labels.map(date => data.rates[date][toCurrency]);

  const ctx = document.getElementById("currencyChart").getContext("2d");
  if (currencyChart) currencyChart.destroy();

  const theme = getChartThemeOptions();

  currencyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: `INR to ${toCurrency} (last 7 days)`,
          data: rates,
          borderColor: theme.borderColor,
          backgroundColor: theme.backgroundColor,
          fill: true,
          tension: 0.4,
          pointRadius: 4
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: theme.fontColor
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: theme.fontColor
          },
          grid: {
            color: theme.gridColor
          }
        },
        y: {
          beginAtZero: false,
          ticks: {
            color: theme.fontColor
          },
          grid: {
            color: theme.gridColor
          }
        }
      }
    }
  });
}

function getChartThemeOptions() {
  const isDark = document.body.classList.contains("dark");
  return {
    borderColor: isDark ? "#4FC3F7" : "#00adb5",
    backgroundColor: isDark ? "rgba(79,195,247,0.2)" : "rgba(0,173,181,0.2)",
    fontColor: isDark ? "#e0e0e0" : "#222",
    gridColor: isDark ? "#444" : "#ccc"
  };
}

// Time Zone Converter
function convertTime() {
  const inputTime = document.getElementById("sourceTime").value;
  const fromZone = document.getElementById("fromZone").value;
  const toZone = document.getElementById("toZone").value;

  if (!inputTime) {
    showResult("timeResult", "Please select a time.");
    return;
  }

  const sourceTime = new Date(inputTime);
  const utcTime = new Date(sourceTime.toLocaleString("en-US", { timeZone: "UTC" }));
  const converted = new Date(utcTime.toLocaleString("en-US", { timeZone: toZone }));

  const formatted = converted.toLocaleString("en-GB", {
    timeZone: toZone,
    dateStyle: "medium",
    timeStyle: "short"
  });

  showResult("timeResult", `🕒 ${formatted} in ${toZone}`);
}

// Unit Converter
const unitTypes = {
  length: ["meter", "kilometer", "centimeter", "millimeter", "inch", "foot", "yard", "mile"],
  weight: ["gram", "kilogram", "milligram", "pound", "ounce"],
  temperature: ["celsius", "fahrenheit", "kelvin"],
  time: ["second", "minute", "hour", "day"]
};

function populateUnits() {
  const type = document.getElementById("measurement").value;
  const from = document.getElementById("fromUnit");
  const to = document.getElementById("toUnit");
  from.innerHTML = "";
  to.innerHTML = "";

  if (unitTypes[type]) {
    unitTypes[type].forEach(unit => {
      const opt1 = new Option(unit.charAt(0).toUpperCase() + unit.slice(1), unit);
      const opt2 = opt1.cloneNode(true);
      from.add(opt1);
      to.add(opt2);
    });
  }
}

function convertUnit() {
  const type = document.getElementById("measurement").value;
  const inputValue = parseFloat(document.getElementById("inputValue").value);
  const fromUnit = document.getElementById("fromUnit").value;
  const toUnit = document.getElementById("toUnit").value;
  const resultDiv = document.getElementById("unitResult");

  if (isNaN(inputValue) || !fromUnit || !toUnit) {
    resultDiv.innerHTML = "⚠ Please enter all required values.";
    return;
  }

  let result = inputValue;

  if (type === "length") {
    const factors = {
      meter: 1, kilometer: 1000, centimeter: 0.01, millimeter: 0.001,
      inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.34
    };
    result = inputValue * factors[fromUnit] / factors[toUnit];

  } else if (type === "weight") {
    const factors = {
      gram: 1, kilogram: 1000, milligram: 0.001,
      pound: 453.592, ounce: 28.3495
    };
    result = inputValue * factors[fromUnit] / factors[toUnit];

  } else if (type === "time") {
    const factors = {
      second: 1, minute: 60, hour: 3600, day: 86400
    };
    result = inputValue * factors[fromUnit] / factors[toUnit];

  } else if (type === "temperature") {
    result = convertTemperature(inputValue, fromUnit, toUnit);
  }

  resultDiv.innerHTML = `${inputValue} <b>${fromUnit}</b> = <span style="color:var(--highlight)">${result.toFixed(2)}</span> <b>${toUnit}</b>`;
}

function convertTemperature(value, from, to) {
  if (from === to) return value;
  let celsius;
  if (from === "celsius") celsius = value;
  else if (from === "fahrenheit") celsius = (value - 32) * 5 / 9;
  else if (from === "kelvin") celsius = value - 273.15;

  if (to === "celsius") return celsius;
  else if (to === "fahrenheit") return (celsius * 9 / 5) + 32;
  else if (to === "kelvin") return celsius + 273.15;
}

// Calorie Calculator
function calculateCalories() {
  const age = parseInt(document.getElementById('calorieAge').value);
  const gender = document.getElementById('calorieGender').value;
  const height = parseFloat(document.getElementById('calorieHeight').value);
  const weight = parseFloat(document.getElementById('calorieWeight').value);
  const activity = parseFloat(document.getElementById('calorieActivity').value);

  if (!age || !gender || !height || !weight || !activity) {
    document.getElementById('calorieResult').innerText = "⚠ Please fill in all fields.";
    return;
  }

  let bmr;
  if (gender === "male") {
    bmr = 66 + (13.75 * weight) + (5 * height) - (6.75 * age);
  } else {
    bmr = 655 + (9.56 * weight) + (1.85 * height) - (4.68 * age);
  }

  const calories = Math.round(bmr * activity);
  document.getElementById('calorieResult').innerText = `🔥 Estimated Calories: ${calories} kcal/day`;
}
