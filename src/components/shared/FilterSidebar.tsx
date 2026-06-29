'use client';

import * as React from 'react';
import { useQueryParams } from '@/hooks/use-query-params';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterGroup {
  id: string;
  title: string;
  options: FilterOption[];
}

interface FilterSidebarProps {
  groups: FilterGroup[];
  className?: string;
}

export function FilterSidebar({ groups, className }: FilterSidebarProps) {
  const { searchParams, setParam, setParams } = useQueryParams();

  const handleCheckboxChange = (groupId: string, value: string, checked: boolean) => {
    const currentValues = searchParams.get(groupId)?.split(',') || [];
    let newValues;

    if (checked) {
      newValues = [...currentValues, value];
    } else {
      newValues = currentValues.filter((v) => v !== value);
    }

    setParam(groupId, newValues.length > 0 ? newValues.join(',') : '');
  };

  const clearFilters = () => {
    const paramsToClear: Record<string, string | null> = {};
    groups.forEach((g) => {
      paramsToClear[g.id] = null;
    });
    setParams(paramsToClear);
  };

  const hasActiveFilters = groups.some((g) => searchParams.has(g.id));

  return (
    <div className={`w-full lg:w-64 shrink-0 space-y-6 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Filter className="h-5 w-5" /> Filters
        </h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
          >
            Clear
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {groups.map((group, index) => (
          <div key={group.id}>
            {index > 0 && <Separator className="mb-4" />}
            <h4 className="font-medium mb-3">{group.title}</h4>
            <div className="space-y-2.5">
              {group.options.map((option) => {
                const activeValues = searchParams.get(group.id)?.split(',') || [];
                const isChecked = activeValues.includes(option.value);
                const id = `filter-${group.id}-${option.value}`;

                return (
                  <div key={option.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={id}
                      checked={isChecked}
                      onChange={(e: any) =>
                        handleCheckboxChange(group.id, option.value, e.target.checked)
                      }
                    />
                    <Label
                      htmlFor={id}
                      className="text-sm font-normal text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {option.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
