import * as React from 'react';
import { CategoryService } from '@/services/category.service';
import { CategoryCard } from '@/components/shared/CategoryCard';

export const metadata = {
  title: 'Browse AI Categories',
  description: 'Explore AI tools organized by category and industry.',
};

export default async function CategoriesDirectoryPage() {
  const categoryService = new CategoryService();
  const categories = await categoryService.getAllCategories();

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Browse Categories</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Find exactly what you need by exploring our organized directory of AI categories.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((category: any) => (
          <CategoryCard key={category._id.toString()} category={category} />
        ))}
      </div>
    </div>
  );
}
