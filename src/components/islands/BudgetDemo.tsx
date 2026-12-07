import { useState } from 'react';
import AppLayoutIsland from '@/components/islands/AppLayoutIsland';
import { Button } from '@/components/ui/button';
import { CommandPalette } from '@/components/ui/command-palette';
import { SliderField } from '@/components/ui/slider-field';

export default function BudgetDemo() {
  const [budget, setBudget] = useState(300);
  const [commandsOpen, setCommandsOpen] = useState(false);
  return (
    <AppLayoutIsland
      navItems={[{ id: 'budget', label: 'Budget', active: true }]}
      sidebarVariant="icon-collapse"
    >
      <section className="max-w-md space-y-4 p-4" aria-labelledby="budget-title">
        <h2 id="budget-title" className="text-xl font-semibold">
          Monthly budget
        </h2>
        <SliderField
          label="Budget"
          unit="USD"
          min={0}
          max={1000}
          step={10}
          value={budget}
          onValueChange={setBudget}
        />
        <output className="block text-sm">Budget selected: {budget} USD</output>
        <Button variant="outline" onClick={() => setCommandsOpen(true)}>
          Open budget commands
        </Button>
        <CommandPalette
          open={commandsOpen}
          onOpenChange={setCommandsOpen}
          shortcut={false}
          items={[{ label: 'Reset budget', onSelect: () => setBudget(300) }]}
        />
      </section>
    </AppLayoutIsland>
  );
}
