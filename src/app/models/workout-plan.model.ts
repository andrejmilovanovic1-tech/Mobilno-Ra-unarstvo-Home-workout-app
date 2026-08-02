import { Difficulty } from './difficulty.enum';
import { Category } from './category.enum';
import { Exercise } from './exercise.model';

export interface WorkoutPlan {
  id?: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: Category;
  duration: number;
  isPublic: boolean;
  isArchived: boolean;
  favoriteCount: number;
  createdAt: string;
  exercises: Exercise[];
}