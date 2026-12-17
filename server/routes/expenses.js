import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import Person from '../models/Person.js';

const router = express.Router();

const MAX_AMOUNT = 10000000;

function normalizeText(raw) {
  return String(raw ?? '').trim().replace(/\s+/g, ' ');
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findPersonByName(name) {
  return Person.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
}

async function validateExpense(body, partial = false) {
  const data = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has('description')) {
    const description = typeof body.description === 'string' ? normalizeText(body.description) : '';
    if (!description) {
      return { error: 'Description is required.' };
    }
    if (description.length > 80) {
      return { error: 'Keep the description to 80 characters or less.' };
    }
    data.description = description;
  }

  if (!partial || has('amount')) {
    const { amount } = body;
    if (amount === undefined || amount === null || amount === '') {
      return { error: 'Amount is required.' };
    }
    if (typeof amount !== 'number' || !Number.isFinite(amount)) {
      return { error: 'Amount must be a number.' };
    }
    if (amount <= 0) {
      return { error: 'Enter an amount greater than 0.' };
    }
    if (amount > MAX_AMOUNT) {
      return { error: 'Keep the amount at 1,00,00,000 or less.' };
    }
    data.amount = amount;
  }

  if (!partial || has('paidBy')) {
    const paidByName = typeof body.paidBy === 'string' ? normalizeText(body.paidBy) : '';
    if (!paidByName) {
      return { error: 'Who paid is required.' };
    }
    const person = await findPersonByName(paidByName);
    if (!person) {
      return { error: `No person named ${paidByName}.` };
    }
    data.paidBy = person.name;
  }

  if (partial && Object.keys(data).length === 0) {
    return { error: 'Send a description, amount, or paidBy to update.' };
  }
  return { data };
}

router.get('/', async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, _id: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { data, error } = await validateExpense(body);
    if (error) {
      return res.status(400).json({ error });
    }

    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid expense id.' });
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { data, error } = await validateExpense(body, true);
    if (error) {
      return res.status(400).json({ error });
    }

    const expense = await Expense.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    res.status(200).json(expense);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid expense id.' });
    }

    const expense = await Expense.findByIdAndDelete(id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    res.status(200).json({ message: `${expense.description} was deleted.` });
  } catch (error) {
    next(error);
  }
});

export default router;
