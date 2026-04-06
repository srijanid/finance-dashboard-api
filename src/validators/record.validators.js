import z from "zod";
import CATEGORIES from "../models/FinancialRecord.js";

const amountField = z
  .coerce.number({
    required_error: 'Amount is required',
    invalid_type_error: 'Amount must be a number',
  })
  .positive('Amount must be greater than 0');
 
const typeField = z.enum(['income', 'expense'], {
  errorMap: () => ({ message: 'Type must be income or expense' }),
});
 
const categoryField = z.enum(CATEGORIES, {
  errorMap: () => ({ message: `Category must be one of: ${CATEGORIES.join(', ')}` }),
});
 
const dateField = z
  .coerce.date().optional()
  // .datetime({ offset: true, message: 'Date must be a valid ISO 8601 date string' })
  .or(z.string().date('Date must be a valid date (YYYY-MM-DD)'));
 
const notesField = z
  .string()
  .trim()
  .max(500, 'Notes cannot exceed 500 characters');
 

export const createRecordValidators = z.object({
  amount:   amountField,
  type:     typeField,
  category: categoryField,
  date:     dateField.optional(),
  notes:    notesField.optional(),
});
 

export const updateRecordValidators = z
  .object({
    amount:   amountField.optional(),
    type:     typeField.optional(),
    category: categoryField.optional(),
    date:     dateField.optional(),
    notes:    notesField.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field must be provided to update' }
  );
