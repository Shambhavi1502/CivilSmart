const form = document.getElementById('estimateForm');
const statusAlert = document.getElementById('statusAlert');
const resultBody = document.getElementById('resultBody');
const resetBtn = document.getElementById('resetBtn');

const fieldIds = [
  'projectName',
  'concreteGrade',
  'concreteVolume',
  'cementPrice',
  'sandPrice',
  'aggregatePrice',
  'labourCost',
  'gstPercentage'
];

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

function number(value) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2
  }).format(value);
}

function clearValidation() {
  fieldIds.forEach((fieldId) => {
    const input = document.getElementById(fieldId);
    const feedback = input.nextElementSibling;
    input.classList.remove('is-invalid');
    if (feedback) {
      feedback.textContent = '';
    }
  });
}

function renderErrors(errors = {}) {
  Object.entries(errors).forEach(([field, message]) => {
    const input = document.getElementById(field);
    if (!input) {
      return;
    }

    input.classList.add('is-invalid');
    const feedback = input.nextElementSibling;
    if (feedback) {
      feedback.textContent = message;
    }
  });
}

function renderEstimate(data) {
  const quantities = data.quantities;
  const costs = data.costs;

  resultBody.innerHTML = `
    <div class="estimate-block">
      <div class="estimate-project">
        <h3>${data.projectName}</h3>
        <p class="estimate-meta">Grade ${data.concreteGrade} | Mix ratio ${data.mixRatio} | Volume ${number(data.concreteVolume)} m³</p>
      </div>

      <div class="metric-grid">
        <div class="metric-item"><span>Cement</span><strong>${number(quantities.cementBags)} bags</strong></div>
        <div class="metric-item"><span>Sand</span><strong>${number(quantities.sandCubicMeters)} m³</strong></div>
        <div class="metric-item"><span>Aggregate</span><strong>${number(quantities.aggregateCubicMeters)} m³</strong></div>
        <div class="metric-item"><span>Water</span><strong>${number(quantities.waterLiters)} L</strong></div>
      </div>

      <div class="cost-grid">
        <div class="cost-item"><span>Cement Cost</span><strong>${money(costs.cementCost)}</strong></div>
        <div class="cost-item"><span>Sand Cost</span><strong>${money(costs.sandCost)}</strong></div>
        <div class="cost-item"><span>Aggregate Cost</span><strong>${money(costs.aggregateCost)}</strong></div>
        <div class="cost-item"><span>Labour Cost</span><strong>${money(costs.labourCost)}</strong></div>
        <div class="cost-item"><span>Material Cost</span><strong>${money(costs.materialCost)}</strong></div>
        <div class="cost-item"><span>GST Amount</span><strong>${money(costs.gstAmount)}</strong></div>
      </div>

      <div class="total-box">
        <span>Final Project Cost</span>
        <strong>${money(costs.totalCost)}</strong>
      </div>
    </div>
  `;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearValidation();
  statusAlert.className = 'alert alert-info';
  statusAlert.textContent = 'Calculating estimate...';

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch('/api/estimate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      statusAlert.className = 'alert alert-danger';
      statusAlert.textContent = result.message || 'Unable to calculate estimate.';
      renderErrors(result.errors);
      return;
    }

    statusAlert.className = 'alert alert-success';
    statusAlert.textContent = result.message;
    renderEstimate(result.data);
  } catch (error) {
    statusAlert.className = 'alert alert-danger';
    statusAlert.textContent = 'Network error. Please try again.';
  }
});

resetBtn.addEventListener('click', () => {
  form.reset();
  clearValidation();
  statusAlert.className = 'alert alert-info';
  statusAlert.textContent = 'Submit the form to generate an estimate.';
  resultBody.innerHTML = `
    <div class="result-placeholder">
      <i class="fa-solid fa-calculator"></i>
      <p>No estimate generated yet.</p>
    </div>
  `;
});