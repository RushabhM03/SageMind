import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';  // Changed to default import
import type { User } from '../types';

interface IUser extends mongoose.Document {
  email: string;
  password: string;
  name: string;
  moodHistory: {
    date: Date;
    mood: number;
    note?: string;
    triggers: string[];
    copingStrategies: string[];
  }[];
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new mongoose.Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  moodHistory: [{
    date: { type: Date, default: Date.now },
    mood: { type: Number, min: 1, max: 5 },
    note: String,
    triggers: [String],
    copingStrategies: [String]
  }]
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next: any) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);  // Use bcrypt.hash
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);  // Use bcrypt.compare
};

export default mongoose.model<IUser>('User', userSchema);