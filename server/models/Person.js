import mongoose from 'mongoose';

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [24, 'Keep names to 24 characters or less.'],
      unique: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model('Person', personSchema);
