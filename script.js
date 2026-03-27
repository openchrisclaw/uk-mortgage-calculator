const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const preciseCurrencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat("en-GB", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const formatCurrency = (value, precise = false) =>
  (precise ? preciseCurrencyFormatter : currencyFormatter).format(value);

function calculateMonthlyPayment(principal, monthlyRate, months) {
  if (monthlyRate === 0) {
    return principal / months;
  }
  const compound = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * compound) / (compound - 1);
}

function remainingBalance(principal, monthlyRate, totalMonths, paymentsMade) {
  if (monthlyRate === 0) {
    const paid = (principal / totalMonths) * paymentsMade;
    return Math.max(principal - paid, 0);
  }
  const compoundTotal = Math.pow(1 + monthlyRate, totalMonths);
  const compoundPaid = Math.pow(1 + monthlyRate, paymentsMade);
  return principal * (compoundTotal - compoundPaid) / (compoundTotal - 1);
}

function buildResults(data) {
  const {
    propertyPrice,
    depositPercent,
    termYears,
    rate,
    stressBuffer,
    repaymentType,
  } = data;

  const depositAmount = propertyPrice * (depositPercent / 100);
  const loanAmount = propertyPrice - depositAmount;
  const ltv = (loanAmount / propertyPrice) * 100;

  const totalMonths = termYears * 12;
  const monthlyRate = rate / 100 / 12;
  const stressRate = (rate + stressBuffer) / 100 / 12;

  let monthlyPayment = 0;
  let stressPayment = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  let balanceAfterFive = loanAmount;
  let principalCleared = 0;

  if (repaymentType === "repayment") {
    monthlyPayment = calculateMonthlyPayment(loanAmount, monthlyRate, totalMonths);
    stressPayment = calculateMonthlyPayment(loanAmount, stressRate, totalMonths);
    totalPaid = monthlyPayment * totalMonths;
    totalInterest = totalPaid - loanAmount;
    const monthsFive = Math.min(60, totalMonths);
    balanceAfterFive = remainingBalance(
      loanAmount,
      monthlyRate,
      totalMonths,
      monthsFive
    );
    principalCleared = loanAmount - balanceAfterFive;
  } else {
    monthlyPayment = monthlyRate === 0 ? 0 : loanAmount * monthlyRate;
    stressPayment = stressRate === 0 ? 0 : loanAmount * stressRate;
    totalInterest = monthlyPayment * totalMonths;
    totalPaid = totalInterest; // capital repaid separately
    balanceAfterFive = loanAmount;
    principalCleared = 0;
  }

  const stressDifference = stressPayment - monthlyPayment;

  return {
    depositAmount,
    loanAmount,
    ltv,
    monthlyPayment,
    totalInterest,
    totalPaid,
    stressPayment,
    stressDifference,
    balanceAfterFive,
    principalCleared,
  };
}

function initCalculator() {
  const form = document.getElementById("mortgage-form");
  const propertyPriceInput = document.getElementById("propertyPrice");
  const depositRange = document.getElementById("depositPercent");
  const depositNumber = document.getElementById("depositPercentNumber");
  const depositPreview = document.getElementById("depositPreview");
  const termInput = document.getElementById("termYears");
  const rateInput = document.getElementById("interestRate");
  const stressInput = document.getElementById("stressBuffer");
  const feedback = document.getElementById("formFeedback");

  const loanAmountEl = document.getElementById("loanAmount");
  const loanMetaEl = document.getElementById("loanMeta");
  const monthlyRepaymentEl = document.getElementById("monthlyRepayment");
  const paymentDetailEl = document.getElementById("paymentDetail");
  const stressPaymentEl = document.getElementById("stressPayment");
  const stressDetailEl = document.getElementById("stressDetail");
  const termMetaEl = document.getElementById("termMeta");

  const resetResults = () => {
    loanAmountEl.textContent = "—";
    loanMetaEl.innerHTML = "<li>Deposit: —</li><li>LTV: —</li><li>Property price: —</li>";
    monthlyRepaymentEl.textContent = "Enter your numbers";
    paymentDetailEl.textContent = "We'll show detailed repayments once you've completed the form.";
    stressPaymentEl.textContent = "—";
    stressDetailEl.textContent = "Uses the buffer above to model a rate rise.";
    termMetaEl.innerHTML = "<li>Total interest: —</li><li>Total repaid: —</li><li>Balance after 5 years: —</li>";
    feedback.textContent = "";
    feedback.classList.remove("error");
  };

  const updateDepositPreview = () => {
    const propertyPrice = parseFloat(propertyPriceInput.value) || 0;
    const percent = parseFloat(depositRange.value) || 0;
    depositNumber.value = percent;
    const depositAmount = propertyPrice * (percent / 100);
    const preview = `${formatCurrency(depositAmount)} · ${percent.toFixed(1)}%`;
    depositPreview.textContent = preview;
  };

  depositRange.addEventListener("input", () => {
    updateDepositPreview();
  });

  depositNumber.addEventListener("input", (event) => {
    const percent = clamp(parseFloat(event.target.value) || 0, 0, 60);
    depositRange.value = percent;
    depositNumber.value = percent;
    updateDepositPreview();
  });

  propertyPriceInput.addEventListener("input", updateDepositPreview);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = {
      propertyPrice: parseFloat(propertyPriceInput.value),
      depositPercent: parseFloat(depositRange.value),
      termYears: parseFloat(termInput.value),
      rate: parseFloat(rateInput.value),
      stressBuffer: parseFloat(stressInput.value) || 0,
      repaymentType: form.elements["repaymentType"].value,
    };

    const error = validateInputs(data);
    if (error) {
      feedback.textContent = error;
      feedback.classList.add("error");
      resetResults();
      return;
    }

    const results = buildResults(data);
    renderResults({ data, results, elements: { loanAmountEl, loanMetaEl, monthlyRepaymentEl, paymentDetailEl, stressPaymentEl, stressDetailEl, termMetaEl } });
    feedback.textContent = "Updated with the latest figures.";
    feedback.classList.remove("error");
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      updateDepositPreview();
      resetResults();
    }, 0);
  });

  resetResults();
  updateDepositPreview();
}

function validateInputs({ propertyPrice, termYears, rate }) {
  if (!propertyPrice || propertyPrice < 50000) {
    return "Please enter a property price of at least £50,000.";
  }
  if (!termYears || termYears < 2) {
    return "Mortgage term must be at least 2 years.";
  }
  if (rate === undefined || rate < 0 || rate > 20) {
    return "Please enter an interest rate between 0% and 20%.";
  }
  return "";
}

function renderResults({ data, results, elements }) {
  const { propertyPrice, depositPercent, termYears, rate, stressBuffer, repaymentType } = data;
  const {
    depositAmount,
    loanAmount,
    ltv,
    monthlyPayment,
    totalInterest,
    totalPaid,
    stressPayment,
    stressDifference,
    balanceAfterFive,
    principalCleared,
  } = results;

  elements.loanAmountEl.textContent = formatCurrency(loanAmount);
  elements.loanMetaEl.innerHTML = `
    <li>Deposit: ${formatCurrency(depositAmount)} (${depositPercent.toFixed(1)}%)</li>
    <li>LTV: ${ltv.toFixed(1)}%</li>
    <li>Property price: ${formatCurrency(propertyPrice)}</li>
  `;

  if (repaymentType === "repayment") {
    elements.monthlyRepaymentEl.textContent = formatCurrency(monthlyPayment, true);
    elements.paymentDetailEl.textContent = `Capital & interest over ${termYears} years at ${rate.toFixed(2)}% APR.`;
  } else {
    elements.monthlyRepaymentEl.textContent = formatCurrency(monthlyPayment, true);
    elements.paymentDetailEl.textContent = `Interest-only: capital of ${formatCurrency(loanAmount)} remains outstanding.`;
  }

  const stressPrefix = stressDifference >= 0 ? "+" : "";
  const stressNote = stressDifference === 0 ? "No change vs current rate." : `${stressPrefix}${formatCurrency(stressDifference, true)} vs current payment.`;
  elements.stressPaymentEl.textContent = formatCurrency(stressPayment, true);
  elements.stressDetailEl.textContent = `${(rate + stressBuffer).toFixed(2)}% APR scenario. ${stressNote}`;

  if (repaymentType === "repayment") {
    const clearedPercent = (principalCleared / loanAmount) * 100;
    elements.termMetaEl.innerHTML = `
      <li>Total interest: ${formatCurrency(totalInterest)}</li>
      <li>Total repaid: ${formatCurrency(totalPaid)}</li>
      <li>Balance after 5 years: ${formatCurrency(balanceAfterFive)} (${clearedPercent.toFixed(1)}% repaid)</li>
    `;
  } else {
    elements.termMetaEl.innerHTML = `
      <li>Total interest over term: ${formatCurrency(totalInterest)}</li>
      <li>Capital outstanding: ${formatCurrency(loanAmount)}</li>
      <li>Principal cleared after 5 years: £0 (interest-only)</li>
    `;
  }
}

document.addEventListener("DOMContentLoaded", initCalculator);
