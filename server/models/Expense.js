import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  description: {
    type: String,
    required: [true, 'Description is required.'],
    trim: true,
    maxlength: [80, 'Keep the description to 80 characters or less.'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required.'],
    min: [0.01, 'Enter an amount greater than 0.'],
    max: [10000000, 'Keep the amount at 1,00,00,000 or less.'],
  },
  paidBy: {
    type: String,
    required: [true, 'Who paid is required.'],
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Expense', expenseSchema);
