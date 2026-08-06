const MIX_RATIOS = {
  M20: { cement: 1, sand: 1.5, aggregate: 3 },
  M25: { cement: 1, sand: 1, aggregate: 2 },
  M30: { cement: 1, sand: 0.75, aggregate: 1.5 }
};

const DRY_VOLUME_FACTOR = 1.54;
const CEMENT_DENSITY_KG_PER_M3 = 1440;
const BAG_WEIGHT_KG = 50;
const WATER_CEMENT_RATIO = {
  M20: 0.55,
  M25: 0.5,
  M30: 0.45
};

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function validateEstimateInput(input = {}) {
  const errors = {};
  const projectName = String(input.projectName || '').trim();
  const grade = String(input.concreteGrade || '').trim().toUpperCase();
  const volume = toNumber(input.concreteVolume);
  const cementPrice = toNumber(input.cementPrice);
  const sandPrice = toNumber(input.sandPrice);
  const aggregatePrice = toNumber(input.aggregatePrice);
  const labourCost = toNumber(input.labourCost);
  const gstPercentage = toNumber(input.gstPercentage);

  if (!projectName) {
    errors.projectName = 'Project name is required.';
  }

  if (!MIX_RATIOS[grade]) {
    errors.concreteGrade = 'Choose M20, M25, or M30.';
  }

  if (!Number.isFinite(volume) || volume <= 0) {
    errors.concreteVolume = 'Concrete volume must be greater than 0.';
  }

  if (!Number.isFinite(cementPrice) || cementPrice < 0) {
    errors.cementPrice = 'Cement price must be 0 or greater.';
  }

  if (!Number.isFinite(sandPrice) || sandPrice < 0) {
    errors.sandPrice = 'Sand price must be 0 or greater.';
  }

  if (!Number.isFinite(aggregatePrice) || aggregatePrice < 0) {
    errors.aggregatePrice = 'Aggregate price must be 0 or greater.';
  }

  if (!Number.isFinite(labourCost) || labourCost < 0) {
    errors.labourCost = 'Labour cost must be 0 or greater.';
  }

  if (!Number.isFinite(gstPercentage) || gstPercentage < 0) {
    errors.gstPercentage = 'GST percentage must be 0 or greater.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      projectName,
      concreteGrade: grade,
      concreteVolume: volume,
      cementPrice,
      sandPrice,
      aggregatePrice,
      labourCost,
      gstPercentage
    }
  };
}

function calculateEstimate(data) {
  const ratio = MIX_RATIOS[data.concreteGrade];
  const waterRatio = WATER_CEMENT_RATIO[data.concreteGrade];
  const dryVolume = data.concreteVolume * DRY_VOLUME_FACTOR;
  const totalParts = ratio.cement + ratio.sand + ratio.aggregate;

  const cementVolume = dryVolume * (ratio.cement / totalParts);
  const sandVolume = dryVolume * (ratio.sand / totalParts);
  const aggregateVolume = dryVolume * (ratio.aggregate / totalParts);

  const cementBags = (cementVolume * CEMENT_DENSITY_KG_PER_M3) / BAG_WEIGHT_KG;
  const waterLiters = cementVolume * CEMENT_DENSITY_KG_PER_M3 * waterRatio;

  const cementCost = cementBags * data.cementPrice;
  const sandCost = sandVolume * data.sandPrice;
  const aggregateCost = aggregateVolume * data.aggregatePrice;
  const materialCost = cementCost + sandCost + aggregateCost;
  const subtotal = materialCost + data.labourCost;
  const gstAmount = subtotal * (data.gstPercentage / 100);
  const totalCost = subtotal + gstAmount;

  return {
    projectName: data.projectName,
    concreteGrade: data.concreteGrade,
    concreteVolume: round(data.concreteVolume),
    mixRatio: `1:${ratio.sand}:${ratio.aggregate}`,
    quantities: {
      cementBags: round(cementBags),
      sandCubicMeters: round(sandVolume),
      aggregateCubicMeters: round(aggregateVolume),
      waterLiters: round(waterLiters)
    },
    costs: {
      cementCost: round(cementCost),
      sandCost: round(sandCost),
      aggregateCost: round(aggregateCost),
      labourCost: round(data.labourCost),
      materialCost: round(materialCost),
      subtotal: round(subtotal),
      gstAmount: round(gstAmount),
      totalCost: round(totalCost)
    }
  };
}

module.exports = {
  calculateEstimate,
  validateEstimateInput
};