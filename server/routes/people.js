import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import Person from '../models/Person.js';

const router = express.Router();

function normalizeName(raw) {
  return typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', async (req, res, next) => {
  try {
    const people = await Person.find().sort({ createdAt: 1 });
    res.status(200).json(people);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = normalizeName(req.body?.name);
    if (!name) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    if (name.length > 24) {
      return res.status(400).json({ error: 'Keep names to 24 characters or less.' });
    }

    const existing = await Person.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (existing) {
      return res.status(400).json({ error: `${existing.name} is already in the group.` });
    }

    const person = await Person.create({ name });
    res.status(201).json(person);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ error: `${normalizeName(req.body?.name)} is already in the group.` });
    }
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid person id.' });
    }

    const person = await Person.findByIdAndDelete(id);
    if (!person) {
      return res.status(404).json({ error: 'Person not found.' });
    }

    const result = await Expense.deleteMany({
      paidBy: { $regex: `^${escapeRegex(person.name)}$`, $options: 'i' },
    });
    res.status(200).json({
      message: `${person.name} and their expenses were removed.`,
      deletedExpenses: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
