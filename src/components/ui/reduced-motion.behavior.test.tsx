// @vitest-environment jsdom
/**
 * With reduced motion the accordion and the navigation menu do not move (#529):
 * height, width and rotation change at once. Fades and colours may stay.
 * jsdom applies no CSS, so this reads which classes each moving part carries.
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './navigation-menu';

/** Every element whose transition moves or resizes it. */
const moving = () =>
  [...document.body.querySelectorAll('*')].filter((el) =>
    /(^|\s)transition-(transform|\[[^\]]*(height|width|scale|translate|rotate|transform)[^\]]*\])(\s|$)/.test(
      el.getAttribute('class') ?? '',
    ),
  );

const still = (el: Element) =>
  expect(el.getAttribute('class')).toMatch(
    /motion-reduce:(transition-none|transition-\[opacity\]|transition-opacity)/,
  );

describe('reduced motion', () => {
  it('accordion: neither the panel nor the chevron moves', () => {
    render(
      <Accordion defaultValue={['a']}>
        <AccordionItem value="a">
          <AccordionTrigger>Question</AccordionTrigger>
          <AccordionContent>Answer</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(moving()).toHaveLength(2);
    moving().forEach(still);
  });

  it('navigation menu: neither the popup, its viewport nor the chevron moves', () => {
    render(
      <NavigationMenu value="a">
        <NavigationMenuList>
          <NavigationMenuItem value="a">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>Panel</NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    expect(screen.getByText('Panel')).toBeTruthy();
    expect(moving()).toHaveLength(3);
    moving().forEach(still);
  });
});
