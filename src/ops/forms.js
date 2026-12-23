import { today } from './format';

const METER_PRICE = 1250;
const num = (value) => Number(value) || 0;

// Each form saves the same fields as the desktop console, so both show the same records.
export const FORMS = {
  money: {
    title: 'Record money', collection: 'ops_finances',
    fields: [
      { name: 'type', label: 'Type', choice: [['income', 'Money in'], ['expense', 'Money out']], initial: 'income' },
      { name: 'amount_ghc', label: 'Amount (₵)', type: 'number', min: 0.01, step: 0.01, required: true },
      { name: 'description', label: 'What was it for?', required: true, placeholder: 'Unity Meter for East Legon' },
      { name: 'account', label: 'Account', select: [['momo', 'Mobile money'], ['bank', 'Bank'], ['petty_cash', 'Petty cash']] },
      { name: 'party', label: 'Who paid, or who was paid', placeholder: 'Optional' },
      { name: 'reference', label: 'Reference', placeholder: 'Optional' },
      { name: 'date', label: 'Date', type: 'date', required: true, initial: today },
    ],
    build: (f) => ({ ...f, amount_ghc: num(f.amount_ghc), category: f.type === 'income' ? 'sale' : 'expense' }),
  },
  order: {
    title: 'New order', collection: 'orders',
    fields: [
      { name: 'fullName', label: 'Customer', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '024 000 0000' },
      { name: 'location', label: 'Location', required: true, placeholder: 'Ayigya, Kumasi' },
      { name: 'units', label: 'Meters', type: 'number', min: 1, step: 1, required: true, initial: '1' },
      { name: 'amount', label: 'Total price (₵)', type: 'number', min: 0, step: 0.01, required: true, initial: String(METER_PRICE) },
      { name: 'paid', label: 'Paid so far (₵)', type: 'number', min: 0, step: 0.01, initial: '0' },
      { name: 'notes', label: 'Notes', area: true, placeholder: 'Optional' },
    ],
    change: (f, name) => (name === 'units' ? { ...f, amount: String(num(f.units) * METER_PRICE) } : f),
    build: ({ paid, ...f }) => {
      const amount = num(f.amount);
      const amountPaid = Math.min(num(paid), amount);
      return {
        ...f, units: num(f.units), amount, amount_paid_ghc: amountPaid, balance_due_ghc: amount - amountPaid,
        propertyType: 'Compound house', ghanaPostGps: '', source: 'ops_phone',
        status: amountPaid >= amount ? 'Paid' : amountPaid > 0 ? 'Deposit Received' : 'New Inquiry',
        clientCreatedAt: new Date().toISOString(),
      };
    },
  },
  person: {
    title: 'Add a person', collection: 'ops_employees',
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'role', label: 'Role', required: true, placeholder: 'Installer' },
      { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '024 000 0000' },
      { name: 'department', label: 'Team', select: [['Engineering & Hardware', 'Engineering'], ['Field Operations', 'Field work'], ['Assembly & QA', 'Assembly'], ['Customer Sales & Ops', 'Sales']] },
      { name: 'base_salary_ghc', label: 'Monthly pay (₵)', type: 'number', min: 0, step: 0.01, initial: '0' },
      { name: 'commission_per_meter_ghc', label: 'Pay per meter installed (₵)', type: 'number', min: 0, step: 0.01, initial: '0' },
    ],
    build: (f) => ({
      ...f, base_salary_ghc: num(f.base_salary_ghc), commission_per_meter_ghc: num(f.commission_per_meter_ghc),
      meters_installed_count: 0, status: 'Active',
    }),
  },
  stock: {
    title: 'Add stock', collection: 'ops_inventory',
    fields: [
      { name: 'item_name', label: 'Item', required: true, placeholder: 'Relay 100 A' },
      { name: 'quantity', label: 'How many', type: 'number', min: 0, step: 1, required: true },
      { name: 'unit', label: 'Counted in', initial: 'pcs', required: true },
      { name: 'unit_cost_ghc', label: 'Cost each (₵)', type: 'number', min: 0, step: 0.01, initial: '0' },
      { name: 'min_threshold', label: 'Warn me at', type: 'number', min: 0, step: 1, initial: '5' },
      { name: 'location', label: 'Kept at', placeholder: 'Optional' },
    ],
    build: (f) => ({ ...f, quantity: num(f.quantity), unit_cost_ghc: num(f.unit_cost_ghc), min_threshold: num(f.min_threshold), category: 'electronic_component' }),
  },
  milestone: {
    title: 'Add a milestone', collection: 'ops_milestones',
    fields: [
      { name: 'title', label: 'Milestone', required: true, placeholder: 'First 100 Unity Meters installed' },
      { name: 'description', label: 'Details', area: true, placeholder: 'Optional' },
      { name: 'stage', label: 'Stage', select: [['Stage 01', 'Unity Meters'], ['Stage 02', 'Appliance monitors'], ['Stage 03', 'Theft protection'], ['Stage 04', 'Solar'], ['Corporate', 'Company']] },
      { name: 'progress_percent', label: 'Progress (%)', type: 'number', min: 0, max: 100, step: 1, initial: '0' },
      { name: 'target_date', label: 'Target', placeholder: 'June 2027' },
    ],
    build: (f) => ({ ...f, progress_percent: num(f.progress_percent), status: num(f.progress_percent) >= 100 ? 'Completed' : 'In Progress' }),
  },
  document: {
    title: 'Add a document', collection: 'ops_docs',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Kind', select: [['hardware_spec', 'Hardware'], ['research_whitepaper', 'Research'], ['regulatory_compliance', 'Regulation'], ['firmware_code', 'Software']] },
      { name: 'summary', label: 'Summary', placeholder: 'One line' },
      { name: 'content', label: 'Text', area: true, required: true },
    ],
    build: (f) => ({ ...f, author: 'ChipInn', tags: '' }),
  },
};
