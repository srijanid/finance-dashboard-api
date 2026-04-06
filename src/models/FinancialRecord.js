import mongoose from 'mongoose';

const CATEGORIES = [
  'salary', 'freelance', 'investment', 'business',
  'food', 'transport', 'utilities', 'healthcare',
  'entertainment', 'education', 'rent', 'other',
];

const financialRecordSchema = new mongoose.Schema(
  {
    amount: {
      type:     Number,
      required: [true, 'Amount is required'],
      min:      [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type:     String,
      required: [true, 'Type is required'],
      enum:     { values: ['income', 'expense'], message: 'Type must be income or expense' },
    },
    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum:     { values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(', ')}` },
      lowercase: true,
    },
    date: {
      type:     Date,
      required: [true, 'Date is required'],
      default:  Date.now,
    },
    notes: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    isDeleted: {
      type:    Boolean,
      default: false,
      select:  false, 
    },
  },
  {
    timestamps: true,
  }
);

financialRecordSchema.index({ date: -1 });
financialRecordSchema.index({ type: 1 });
financialRecordSchema.index({ category: 1 });
financialRecordSchema.index({ isDeleted: 1 });
financialRecordSchema.index({ type: 1, date: -1 });


financialRecordSchema.pre(/^find/, function () {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: { $ne: true } });
  }
});

export const FinancialRecord = mongoose.model('FinancialRecord', financialRecordSchema);

export default CATEGORIES