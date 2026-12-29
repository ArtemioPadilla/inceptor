// @vitest-environment jsdom
/**
 * The parts shadcn/ui names with `data-slot` carry the same name here (#534), so
 * its composition selectors (`[data-slot$=-item]`, `has-data-[slot=…]`) match.
 * Roots that draw no element (Dialog, Popover, Menu) have nothing to name.
 */
import '@testing-library/jest-dom/vitest';
import * as React from 'react';
import { act, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import * as Accordion from './accordion';
import * as Alert from './alert';
import * as AlertDialog from './alert-dialog';
import { AspectRatio } from './aspect-ratio';
import * as Avatar from './avatar';
import { Badge } from './badge';
import * as Breadcrumb from './breadcrumb';
import { Button } from './button';
import { Calendar } from './calendar';
import * as Card from './card';
import { ChatMessage, ChatThread } from './ai/chat-message';
import { AreaChart, BarChart, DonutChart, LineChart } from './charts';
import { Checkbox } from './checkbox';
import * as Collapsible from './collapsible';
import { Combobox } from './combobox';
import { CommandPalette } from './command-palette';
import * as ContextMenu from './context-menu';
import * as Dialog from './dialog';
import * as Dropdown from './dropdown-menu';
import { EmptyState } from './empty-state';
import * as Form from './form';
import { useForm } from 'react-hook-form';
import * as HoverCard from './hover-card';
import { Input } from './input';
import { InputOTP } from './input-otp';
import { Kbd } from './kbd';
import { Label } from './label';
import * as Menubar from './menubar';
import * as Nav from './navigation-menu';
import * as Pagination from './pagination';
import * as Popover from './popover';
import { ProgressBar } from './progress-bar';
import * as Radio from './radio-group';
import { ScrollArea } from './scroll-area';
import * as Select from './select';
import { Separator } from './separator';
import * as Sheet from './sheet';
import { Skeleton } from './skeleton';
import { Slider } from './slider';
import { Spinner } from './spinner';
import { Splitter, SplitterPanel, SplitterResizeTrigger } from './splitter';
import { Switch } from './switch';
import * as Table from './table';
import * as Tabs from './tabs';
import { Textarea } from './textarea';
import { Toaster, toast } from './toast';
import { Toggle } from './toggle';
import * as ToggleGroup from './toggle-group';
import * as Tooltip from './tooltip';
import { collectMotionSample } from '../../../scripts/lib/design-lint.mjs';

const names = (slots: string) => slots.trim().split(/\s+/);
const missing = (slots: string) =>
  names(slots).filter((slot) => !document.querySelector(`[data-slot="${slot}"]`));

const cases: [component: string, element: React.ReactElement, slots: string][] = [
  [
    'accordion',
    <Accordion.Accordion defaultValue={['a']}>
      <Accordion.AccordionItem value="a">
        <Accordion.AccordionTrigger>Q</Accordion.AccordionTrigger>
        <Accordion.AccordionContent>A</Accordion.AccordionContent>
      </Accordion.AccordionItem>
    </Accordion.Accordion>,
    'accordion accordion-item accordion-trigger accordion-trigger-icon accordion-content',
  ],
  [
    'alert',
    <Alert.Alert>
      <Alert.AlertTitle>T</Alert.AlertTitle>
      <Alert.AlertDescription>D</Alert.AlertDescription>
    </Alert.Alert>,
    'alert alert-title alert-description',
  ],
  [
    'alert-dialog',
    <AlertDialog.AlertDialog defaultOpen>
      <AlertDialog.AlertDialogTrigger>Delete</AlertDialog.AlertDialogTrigger>
      <AlertDialog.AlertDialogContent>
        <AlertDialog.AlertDialogHeader>
          <AlertDialog.AlertDialogTitle>T</AlertDialog.AlertDialogTitle>
          <AlertDialog.AlertDialogDescription>D</AlertDialog.AlertDialogDescription>
        </AlertDialog.AlertDialogHeader>
        <AlertDialog.AlertDialogFooter>F</AlertDialog.AlertDialogFooter>
      </AlertDialog.AlertDialogContent>
    </AlertDialog.AlertDialog>,
    'alert-dialog-trigger alert-dialog-overlay alert-dialog-content alert-dialog-header alert-dialog-title alert-dialog-description alert-dialog-footer',
  ],
  ['aspect-ratio', <AspectRatio />, 'aspect-ratio'],
  [
    'avatar',
    <Avatar.Avatar>
      <Avatar.AvatarFallback>AP</Avatar.AvatarFallback>
    </Avatar.Avatar>,
    'avatar avatar-fallback',
  ],
  ['badge', <Badge>New</Badge>, 'badge'],
  [
    'breadcrumb',
    <Breadcrumb.Breadcrumb>
      <Breadcrumb.BreadcrumbList>
        <Breadcrumb.BreadcrumbItem>
          <Breadcrumb.BreadcrumbLink href="/">Home</Breadcrumb.BreadcrumbLink>
        </Breadcrumb.BreadcrumbItem>
        <Breadcrumb.BreadcrumbSeparator />
        <Breadcrumb.BreadcrumbPage>Here</Breadcrumb.BreadcrumbPage>
      </Breadcrumb.BreadcrumbList>
    </Breadcrumb.Breadcrumb>,
    'breadcrumb breadcrumb-list breadcrumb-item breadcrumb-link breadcrumb-separator breadcrumb-page',
  ],
  ['button', <Button>Go</Button>, 'button'],
  [
    'button as a link',
    <Button asChild>
      <a href="/">Go</a>
    </Button>,
    'button',
  ],
  ['calendar', <Calendar />, 'calendar'],
  [
    'card',
    <Card.Card>
      <Card.CardHeader>
        <Card.CardTitle>T</Card.CardTitle>
        <Card.CardDescription>D</Card.CardDescription>
      </Card.CardHeader>
      <Card.CardContent>C</Card.CardContent>
      <Card.CardFooter>F</Card.CardFooter>
    </Card.Card>,
    'card card-header card-title card-description card-content card-footer',
  ],
  [
    'chat',
    <ChatThread>
      <ChatMessage from="assistant" footer="f">
        Hi
      </ChatMessage>
    </ChatThread>,
    'message-scroller message message-avatar bubble-content message-footer',
  ],
  ['area chart', <AreaChart data={[]} index="x" series={['y']} />, 'chart'],
  ['bar chart', <BarChart data={[]} index="x" series={['y']} />, 'chart'],
  ['line chart', <LineChart data={[]} index="x" series={['y']} />, 'chart'],
  ['donut chart', <DonutChart data={[]} />, 'chart'],
  ['checkbox', <Checkbox defaultChecked />, 'checkbox checkbox-indicator'],
  [
    'collapsible',
    <Collapsible.Collapsible defaultOpen>
      <Collapsible.CollapsibleTrigger>T</Collapsible.CollapsibleTrigger>
      <Collapsible.CollapsibleContent>C</Collapsible.CollapsibleContent>
    </Collapsible.Collapsible>,
    'collapsible collapsible-trigger collapsible-content',
  ],
  [
    'context-menu',
    <ContextMenu.ContextMenu open>
      <ContextMenu.ContextMenuTrigger>Here</ContextMenu.ContextMenuTrigger>
      <ContextMenu.ContextMenuContent>
        <ContextMenu.ContextMenuGroup>
          <ContextMenu.ContextMenuLabel>L</ContextMenu.ContextMenuLabel>
          <ContextMenu.ContextMenuItem>I</ContextMenu.ContextMenuItem>
        </ContextMenu.ContextMenuGroup>
        <ContextMenu.ContextMenuSeparator />
      </ContextMenu.ContextMenuContent>
    </ContextMenu.ContextMenu>,
    'context-menu-trigger context-menu-content context-menu-group context-menu-label context-menu-item context-menu-separator',
  ],
  [
    'dialog',
    <Dialog.Dialog defaultOpen>
      <Dialog.DialogTrigger>Open</Dialog.DialogTrigger>
      <Dialog.DialogContent>
        <Dialog.DialogHeader>
          <Dialog.DialogTitle>T</Dialog.DialogTitle>
          <Dialog.DialogDescription>D</Dialog.DialogDescription>
        </Dialog.DialogHeader>
        <Dialog.DialogFooter>
          <Dialog.DialogClose>Close</Dialog.DialogClose>
        </Dialog.DialogFooter>
      </Dialog.DialogContent>
    </Dialog.Dialog>,
    'dialog-trigger dialog-overlay dialog-content dialog-header dialog-title dialog-description dialog-footer dialog-close',
  ],
  [
    'dropdown-menu',
    <Dropdown.DropdownMenu open>
      <Dropdown.DropdownMenuTrigger>Menu</Dropdown.DropdownMenuTrigger>
      <Dropdown.DropdownMenuContent>
        <Dropdown.DropdownMenuGroup>
          <Dropdown.DropdownMenuLabel>L</Dropdown.DropdownMenuLabel>
          <Dropdown.DropdownMenuItem>
            I<Dropdown.DropdownMenuShortcut>K</Dropdown.DropdownMenuShortcut>
          </Dropdown.DropdownMenuItem>
        </Dropdown.DropdownMenuGroup>
        <Dropdown.DropdownMenuSeparator />
        <Dropdown.DropdownMenuCheckboxItem checked>C</Dropdown.DropdownMenuCheckboxItem>
        <Dropdown.DropdownMenuRadioGroup value="r">
          <Dropdown.DropdownMenuRadioItem value="r">R</Dropdown.DropdownMenuRadioItem>
        </Dropdown.DropdownMenuRadioGroup>
        <Dropdown.DropdownMenuSub open>
          <Dropdown.DropdownMenuSubTrigger>More</Dropdown.DropdownMenuSubTrigger>
          <Dropdown.DropdownMenuSubContent>S</Dropdown.DropdownMenuSubContent>
        </Dropdown.DropdownMenuSub>
      </Dropdown.DropdownMenuContent>
    </Dropdown.DropdownMenu>,
    'dropdown-menu-trigger dropdown-menu-content dropdown-menu-group dropdown-menu-label dropdown-menu-item dropdown-menu-shortcut dropdown-menu-separator dropdown-menu-checkbox-item dropdown-menu-checkbox-item-indicator dropdown-menu-radio-group dropdown-menu-radio-item dropdown-menu-radio-item-indicator dropdown-menu-sub-trigger dropdown-menu-sub-content',
  ],
  [
    'empty-state',
    <EmptyState kind="first-run" icon="i" title="T" description="D" action="A" />,
    'empty empty-icon empty-title empty-description empty-content',
  ],
  [
    'hover-card',
    <HoverCard.HoverCard open>
      <HoverCard.HoverCardTrigger href="/">Who</HoverCard.HoverCardTrigger>
      <HoverCard.HoverCardContent>C</HoverCard.HoverCardContent>
    </HoverCard.HoverCard>,
    'hover-card-trigger hover-card-content',
  ],
  ['input', <Input />, 'input'],
  ['input-otp', <InputOTP value="" onValueChange={() => {}} />, 'input-otp input-otp-slot'],
  ['kbd', <Kbd>K</Kbd>, 'kbd'],
  ['kbd shortcut', <Kbd keys={['mod', 'K']} />, 'kbd-group kbd'],
  ['label', <Label>L</Label>, 'label'],
  [
    'menubar',
    <Menubar.Menubar>
      <Menubar.MenubarMenu open>
        <Menubar.MenubarTrigger>File</Menubar.MenubarTrigger>
        <Menubar.MenubarContent>
          <Menubar.MenubarItem>New</Menubar.MenubarItem>
          <Menubar.MenubarSeparator />
        </Menubar.MenubarContent>
      </Menubar.MenubarMenu>
    </Menubar.Menubar>,
    'menubar menubar-trigger menubar-content menubar-item menubar-separator',
  ],
  [
    'navigation-menu',
    <Nav.NavigationMenu value="a">
      <Nav.NavigationMenuList>
        <Nav.NavigationMenuItem value="a">
          <Nav.NavigationMenuTrigger>Docs</Nav.NavigationMenuTrigger>
          <Nav.NavigationMenuContent>
            <Nav.NavigationMenuLink href="/">Intro</Nav.NavigationMenuLink>
          </Nav.NavigationMenuContent>
        </Nav.NavigationMenuItem>
      </Nav.NavigationMenuList>
    </Nav.NavigationMenu>,
    'navigation-menu navigation-menu-list navigation-menu-item navigation-menu-trigger navigation-menu-content navigation-menu-link',
  ],
  [
    'pagination',
    <Pagination.Pagination>
      <Pagination.PaginationContent>
        <Pagination.PaginationPrevious href="/1" />
        <Pagination.PaginationLink href="/1">1</Pagination.PaginationLink>
        <Pagination.PaginationEllipsis />
        <Pagination.PaginationNext href="/2" />
      </Pagination.PaginationContent>
    </Pagination.Pagination>,
    'pagination pagination-content pagination-item pagination-link pagination-ellipsis',
  ],
  [
    'popover',
    <Popover.Popover open>
      <Popover.PopoverTrigger>Open</Popover.PopoverTrigger>
      <Popover.PopoverContent>
        <Popover.PopoverTitle>T</Popover.PopoverTitle>
        <Popover.PopoverDescription>D</Popover.PopoverDescription>
      </Popover.PopoverContent>
    </Popover.Popover>,
    'popover-trigger popover-content popover-title popover-description',
  ],
  ['progress', <ProgressBar value={40} label="Upload" />, 'progress progress-indicator'],
  [
    'radio-group',
    <Radio.RadioGroup defaultValue="a">
      <Radio.RadioGroupItem value="a" />
    </Radio.RadioGroup>,
    'radio-group radio-group-item radio-group-indicator',
  ],
  ['scroll-area', <ScrollArea>c</ScrollArea>, 'scroll-area scroll-area-viewport'],
  [
    'select',
    <Select.Select open value="a">
      <Select.SelectTrigger>
        <Select.SelectValue />
      </Select.SelectTrigger>
      <Select.SelectContent>
        <Select.SelectGroup>
          <Select.SelectGroupLabel>G</Select.SelectGroupLabel>
          <Select.SelectItem value="a">A</Select.SelectItem>
        </Select.SelectGroup>
      </Select.SelectContent>
    </Select.Select>,
    'select-trigger select-value select-content select-group select-label select-item',
  ],
  ['separator', <Separator />, 'separator'],
  [
    'sheet',
    <Sheet.Sheet defaultOpen>
      <Sheet.SheetTrigger>Open</Sheet.SheetTrigger>
      <Sheet.SheetContent>
        <Sheet.SheetHeader>
          <Sheet.SheetTitle>T</Sheet.SheetTitle>
          <Sheet.SheetDescription>D</Sheet.SheetDescription>
        </Sheet.SheetHeader>
        <Sheet.SheetClose>Close</Sheet.SheetClose>
      </Sheet.SheetContent>
    </Sheet.Sheet>,
    'sheet-trigger sheet-overlay sheet-content sheet-header sheet-title sheet-description sheet-close',
  ],
  ['skeleton', <Skeleton />, 'skeleton'],
  ['slider', <Slider aria-label="v" value={5} />, 'slider slider-track slider-range slider-thumb'],
  ['spinner', <Spinner />, 'spinner'],
  [
    'splitter',
    <Splitter panels={[{ id: 'a' }, { id: 'b' }]}>
      <SplitterPanel id="a">A</SplitterPanel>
      <SplitterResizeTrigger id="a:b" />
      <SplitterPanel id="b">B</SplitterPanel>
    </Splitter>,
    'resizable-panel-group resizable-panel resizable-handle',
  ],
  ['switch', <Switch />, 'switch switch-thumb'],
  [
    'table',
    <Table.Table>
      <Table.TableCaption>C</Table.TableCaption>
      <Table.TableHeader>
        <Table.TableRow>
          <Table.TableHead>H</Table.TableHead>
        </Table.TableRow>
      </Table.TableHeader>
      <Table.TableBody>
        <Table.TableRow>
          <Table.TableCell>c</Table.TableCell>
        </Table.TableRow>
      </Table.TableBody>
      <Table.TableFooter />
    </Table.Table>,
    'table-container table table-caption table-header table-row table-head table-body table-cell table-footer',
  ],
  [
    'tabs',
    <Tabs.Tabs defaultValue="a">
      <Tabs.TabsList>
        <Tabs.TabsTrigger value="a">A</Tabs.TabsTrigger>
      </Tabs.TabsList>
      <Tabs.TabsContent value="a">a</Tabs.TabsContent>
    </Tabs.Tabs>,
    'tabs tabs-list tabs-trigger tabs-content',
  ],
  ['textarea', <Textarea />, 'textarea'],
  ['toggle', <Toggle aria-label="Bold">B</Toggle>, 'toggle'],
  [
    'toggle-group',
    <ToggleGroup.ToggleGroup>
      <ToggleGroup.ToggleGroupItem value="a">A</ToggleGroup.ToggleGroupItem>
    </ToggleGroup.ToggleGroup>,
    'toggle-group toggle-group-item',
  ],
  [
    'tooltip',
    <Tooltip.Tooltip open>
      <Tooltip.TooltipTrigger>i</Tooltip.TooltipTrigger>
      <Tooltip.TooltipContent>Info</Tooltip.TooltipContent>
    </Tooltip.Tooltip>,
    'tooltip-trigger tooltip-content',
  ],
];

// jsdom has no animations; the scroll area asks for them.
Element.prototype.getAnimations ??= () => [];

describe('data-slot names shadcn selects', () => {
  it.each(cases)('%s', async (_, element, slots) => {
    render(element);
    await act(async () => {});
    expect(missing(slots)).toEqual([]);
  });

  it('combobox: the open list and its items', async () => {
    const { getByRole } = render(<Combobox items={['a']} />);
    await userEvent.type(getByRole('combobox'), 'a');
    expect(missing('combobox-content combobox-list combobox-item')).toEqual([]);
  });

  it('combobox: nothing matches', async () => {
    const { getByRole } = render(<Combobox items={['a']} />);
    await userEvent.type(getByRole('combobox'), 'z');
    expect(missing('combobox-empty')).toEqual([]);
  });

  it('combobox: the mark of the chosen item', async () => {
    const { getByRole } = render(<Combobox items={['a']} value="a" />);
    await userEvent.click(getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(missing('combobox-item-indicator')).toEqual([]);
  });

  it('form: the item and its label, description and message', () => {
    function Demo() {
      const form = useForm({ defaultValues: { name: '' } });
      return (
        <Form.Form {...form}>
          <Form.FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <Form.FormItem>
                <Form.FormLabel>Name</Form.FormLabel>
                <Form.FormControl>
                  <Input {...field} />
                </Form.FormControl>
                <Form.FormDescription>Yours</Form.FormDescription>
                <Form.FormMessage>Required</Form.FormMessage>
              </Form.FormItem>
            )}
          />
        </Form.Form>
      );
    }
    render(<Demo />);
    expect(missing('form-item form-label form-description form-message input')).toEqual([]);
  });

  it('command palette: the box, the list and the commands', () => {
    render(<CommandPalette open onOpenChange={() => {}} items={[{ label: 'Go' }]} />);
    expect(
      missing(
        'command command-input-wrapper command-input command-list command-group command-item',
      ),
    ).toEqual([]);
  });

  it('toast: the viewport and the parts of a toast', async () => {
    render(<Toaster />);
    await act(async () => {
      toast({ title: 'T', description: 'D', actionProps: { children: 'Undo' } });
    });
    expect(
      missing(
        'toast-viewport toast toast-content toast-title toast-description toast-action toast-close',
      ),
    ).toEqual([]);
  });

  it('a part drawn with another component keeps its own name', () => {
    render(
      <Dialog.Dialog>
        <Dialog.DialogTrigger render={<Button variant="outline" />}>Open</Dialog.DialogTrigger>
      </Dialog.Dialog>,
    );
    expect(document.querySelector('button')).toHaveAttribute('data-slot', 'dialog-trigger');
  });
});

// The motion lint lets a dialog's own parts move for longer than a control may.
it('design:review does not take what opens a dialog for the dialog', () => {
  document.body.innerHTML =
    '<button data-slot="dialog-trigger" style="transition-property: opacity; transition-duration: 1s">Open</button>';
  expect(collectMotionSample().transitions.map((t) => t.surface)).toEqual([false]);
});
