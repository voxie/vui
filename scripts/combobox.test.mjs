// Run against the docs dev server: node scripts/combobox.test.mjs http://localhost:4322
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
	const origin = process.argv[2] ?? 'http://localhost:4322';
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	const errors = [];
	page.on('pageerror', error => errors.push(error.message));
	const visit = async path => {
		await page.goto(`${origin}/vui/${path}/`);
		await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
	};
	// What a list and one of its rows are drawn with, so the combobox's list can be held to the select's.
	const look = row => row.evaluate(element => {
		const read = (target, keys) => Object.fromEntries(keys.map(key => [key, getComputedStyle(target)[key]]));
		return {
			panel: read(element.closest('[role="listbox"]'), ['backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'boxShadow', 'fontFamily']),
			row: read(element, ['backgroundColor', 'color', 'fontSize', 'fontWeight', 'lineHeight', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']),
		};
	});
	const list = page.getByRole('listbox');
	const option = name => list.getByRole('option', { name, exact: true });
	const labels = () => list.getByRole('option').allTextContents().then(found => found.map(label => label.trim()));
	const waitClosed = () => list.waitFor({ state: 'detached' });
	const active = control => control.evaluate(element => document.getElementById(element.getAttribute('aria-activedescendant'))?.textContent.trim());
	const focused = control => control.evaluate(element => element === document.activeElement);
	// Scrolled to in one step, since the page scrolls smoothly and a list opened mid-scroll is still moving.
	const bring = control => control.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
	const submitted = () => page.locator('input[type="hidden"][name="time_zone"]').inputValue();
	// Somewhere to press that isn't the field, to leave it.
	const leave = async () => {
		await page.getByRole('heading', { name: 'Combobox', exact: true }).click();
		await waitClosed();
	};

	await visit('docs/components/select');
	await page.getByRole('combobox', { name: 'Time zone' }).first().click();
	await list.waitFor({ state: 'visible' });
	const select = await look(option('Central Time'));
	await page.keyboard.press('Escape');
	await waitClosed();

	await visit('docs/components/combobox');
	const zone = page.getByRole('combobox', { name: 'Time zone' }).first();
	assert.equal(await zone.evaluate(element => element.tagName), 'INPUT', 'The control is a text field');
	assert.equal(await zone.getAttribute('aria-autocomplete'), 'list');
	assert.equal(await zone.inputValue(), '', 'A combobox with no value is empty');

	await page.locator('label', { hasText: 'Time zone' }).first().click();
	assert.equal(await focused(zone), true, 'A press on the label focuses the field');
	assert.equal(await list.count(), 0, 'and leaves the list shut');

	// Centred, so there's room under the field and the list doesn't flip above it.
	await bring(zone);
	await zone.click();
	await list.waitFor({ state: 'visible' });
	assert.equal(await zone.getAttribute('aria-expanded'), 'true');
	assert.equal(await zone.getAttribute('aria-controls'), await list.getAttribute('id'));
	assert.deepEqual(await labels(), ['Eastern Time', 'Central Time', 'Mountain Time', 'Pacific Time']);
	assert.equal(await zone.getAttribute('aria-activedescendant'), null, 'With nothing chosen a press makes no option active');
	assert.deepEqual(await look(option('Central Time')), select, 'The list is drawn like a select\'s');
	const [fieldBox, listBox] = [await zone.boundingBox(), await list.boundingBox()];
	assert.equal(Math.round(listBox.y - fieldBox.y - fieldBox.height), 8, 'The list sits 8px under the field');
	assert.equal(Math.round(listBox.x), Math.round(fieldBox.x), 'The list lines up with the field');
	assert.ok(listBox.width >= fieldBox.width, 'The list is at least as wide as the field');

	await option('Central Time').click();
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Central Time', 'The field shows the chosen label');
	assert.equal(await focused(zone), true, 'Focus stays in the field after a pick');
	assert.equal(await submitted(), 'america/chicago', 'The hidden input carries the value for a form');

	await zone.click();
	await list.waitFor({ state: 'visible' });
	assert.equal(await option('Central Time').getAttribute('aria-selected'), 'true');
	await leave();

	await zone.click();
	await list.waitFor({ state: 'visible' });
	assert.deepEqual(await zone.evaluate(element => [element.selectionStart, element.selectionEnd]), [0, 'Central Time'.length], 'A press that brings focus selects the text');

	await page.keyboard.press('Escape');
	await waitClosed();
	await page.keyboard.press('ArrowDown');
	await list.waitFor({ state: 'visible' });
	assert.equal(await active(zone), 'Central Time', 'The list opens on the chosen option');
	await page.keyboard.press('ArrowUp');
	assert.equal(await active(zone), 'Eastern Time');
	await page.keyboard.press('ArrowUp');
	assert.equal(await active(zone), 'Eastern Time', 'The arrows stop at either end');
	await page.keyboard.press('Escape');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Central Time', 'Escape closes without choosing');
	assert.equal(await focused(zone), true);

	await page.keyboard.press('Alt+ArrowDown');
	await list.waitFor({ state: 'visible' });
	assert.equal(await active(zone), 'Central Time', 'Alt and Down opens and moves nothing');
	await page.keyboard.press('ArrowDown');
	assert.equal(await active(zone), 'Mountain Time');
	await page.keyboard.press('Alt+ArrowUp');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Central Time', 'Alt and Up closes without choosing');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Mountain Time', 'Enter chooses the active option');

	await zone.fill('pac');
	await list.waitFor({ state: 'visible' });
	assert.deepEqual(await labels(), ['Pacific Time'], 'Typing narrows the list');
	assert.equal(await active(zone), 'Pacific Time', 'The first match is the active option');
	assert.equal(await page.getByRole('status').filter({ hasText: '1 option' }).count(), 1, 'The count is read out');
	await page.keyboard.press('Enter');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Pacific Time');
	assert.equal(await submitted(), 'america/los_angeles');

	await zone.fill('EAST');
	assert.deepEqual(await labels(), ['Eastern Time'], 'Matching ignores case');
	await page.keyboard.press('Tab');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Eastern Time', 'Tab chooses the active option on its way out');
	assert.equal(await focused(zone), false);

	await zone.fill('zzz');
	await list.getByText('No matches').waitFor({ state: 'visible' });
	assert.equal(await list.getByRole('option').count(), 0);
	await page.keyboard.press('Escape');
	await waitClosed();
	assert.equal(await zone.inputValue(), 'Eastern Time', 'Escape puts the chosen label back');

	await zone.fill('cent');
	await leave();
	assert.equal(await zone.inputValue(), 'Eastern Time', 'Text that names no option goes back to the choice');
	await zone.fill('pacific time');
	await leave();
	assert.equal(await zone.inputValue(), 'Pacific Time', 'A label typed out in full is chosen on leaving');
	assert.equal(await submitted(), 'america/los_angeles');
	await zone.fill('');
	await leave();
	assert.equal(await zone.inputValue(), '');
	assert.equal(await submitted(), '', 'An emptied field clears the value');

	await zone.click();
	await list.waitFor({ state: 'visible' });
	await page.keyboard.press('Tab');
	await waitClosed();
	assert.equal(await zone.inputValue(), '', 'Tab after a press chooses nothing');

	const chevron = page.getByRole('button', { name: 'Show options' }).first();
	await chevron.click();
	await list.waitFor({ state: 'visible' });
	assert.equal(await chevron.getAttribute('aria-expanded'), 'true');
	assert.equal(await focused(zone), true, 'The chevron leaves focus in the field');
	await chevron.click();
	await waitClosed();

	const clear = zone.locator('..').getByRole('button', { name: 'Clear', exact: true });
	const endPadding = () => zone.evaluate(element => getComputedStyle(element).paddingInlineEnd);
	assert.equal(await clear.count(), 0, 'With nothing to clear the clear button is hidden');
	const emptyPadding = await endPadding();
	await zone.fill('pac');
	await page.keyboard.press('Enter');
	await waitClosed();
	assert.equal(await submitted(), 'america/los_angeles');
	assert.equal(await endPadding(), emptyPadding, 'The clear button showing leaves the padding alone');
	await leave();
	await clear.click();
	assert.equal(await zone.inputValue(), '', 'The clear button empties the field');
	assert.equal(await submitted(), '', 'and clears the value');
	assert.equal(await focused(zone), true, 'and puts focus in the field');
	assert.equal(await list.count(), 0, 'and leaves the list shut');
	assert.equal(await clear.count(), 0);
	await zone.fill('zzz');
	await list.getByText('No matches').waitFor({ state: 'visible' });
	await clear.click();
	assert.equal(await zone.inputValue(), '', 'The clear button empties typed text too');
	assert.deepEqual(await labels(), ['Eastern Time', 'Central Time', 'Mountain Time', 'Pacific Time'], 'and an open list goes back to every option');
	assert.equal(await zone.getAttribute('aria-activedescendant'), null);
	await page.keyboard.press('Escape');
	await waitClosed();

	const campaign = page.getByRole('combobox', { name: 'Campaign' });
	await bring(campaign);
	await campaign.fill('sale');
	await list.waitFor({ state: 'visible' });
	assert.deepEqual(await list.getByRole('group').evaluateAll(groups => groups.map(group => group.getAttribute('aria-label'))), ['Finished'], 'A group with no match drops out');
	await campaign.fill('win');
	assert.equal(await option('Win-back offer').getAttribute('aria-disabled'), 'true');
	assert.equal(await campaign.getAttribute('aria-activedescendant'), null, 'A disabled match is not made active');
	await option('Win-back offer').click({ force: true });
	assert.equal(await list.count(), 1, 'A disabled option does not choose or close');
	await page.keyboard.press('Enter');
	await waitClosed();
	assert.equal(await campaign.inputValue(), '');
	await page.keyboard.press('ArrowDown');
	await list.waitFor({ state: 'visible' });
	assert.equal(await active(campaign), 'Spring promo', 'With nothing chosen Down opens on the first option');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	assert.equal(await active(campaign), 'Black Friday', 'Arrows skip a disabled option');
	await page.keyboard.press('Enter');
	await waitClosed();
	assert.equal(await campaign.inputValue(), 'Black Friday');

	const segment = page.getByRole('combobox', { name: 'Segment' });
	assert.equal(await segment.getAttribute('placeholder'), 'Find a segment');
	assert.equal(await segment.inputValue(), '', 'A placeholder shows until something is chosen');

	assert.equal(await page.getByRole('combobox', { name: 'Sending number' }).last().isDisabled(), true);

	assert.deepEqual(errors, []);
	console.log('Combobox checks passed: select styling, placement, pointer, keyboard, filtering, clearing, groups, disabled, leaving the field, placeholder, and form value.');
} finally {
	await browser.close();
}
