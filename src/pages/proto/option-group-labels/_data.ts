// The lists the stage opens, chosen for what strains a group label: a loose
// option ahead of the groups, a group of one, a disabled row, long names on
// both the label and the option, and a list long enough to scroll.
import type { Option, OptionGroup } from '@ui/optionList.ts';

type Options = (Option | OptionGroup)[];

export const campaigns: Options = [
	{ value: '', label: 'All campaigns' },
	{
		label: 'Running',
		options: [
			{ value: 'spring-promo', label: 'Spring promo' },
			{ value: 'welcome', label: 'Welcome series' },
			{ value: 'winback', label: 'Win-back offer', disabled: true },
			{ value: 'cart', label: 'Abandoned cart, second reminder' },
		],
	},
	{
		label: 'Scheduled',
		options: [
			{ value: 'mothers-day', label: 'Mother’s Day early access' },
			{ value: 'summer', label: 'Summer clearance' },
		],
	},
	{ label: 'Drafts', options: [{ value: 'untitled', label: 'Untitled campaign' }] },
	{
		label: 'Finished',
		options: [
			{ value: 'black-friday', label: 'Black Friday' },
			{ value: 'gift-guide', label: 'Holiday gift guide' },
		],
	},
];

// Typing "opt" leaves one or two options under each of three labels, which is
// when label rows crowd a list most.
export const segments: Options = [
	{
		label: 'Engagement',
		options: [
			{ value: 'vip', label: 'VIP customers' },
			{ value: 'opted-30', label: 'Opted in within the last 30 days' },
			{ value: 'lapsed-90', label: 'Lapsed 90 days' },
			{ value: 'clicked', label: 'Clicked a link in the last campaign' },
		],
	},
	{
		label: 'Compliance and consent',
		options: [
			{ value: 'opted-out', label: 'Opted out of marketing' },
			{ value: 'double-opt-in', label: 'Double opt-in pending' },
			{ value: 'quiet-hours', label: 'Quiet hours, no sends after 9 PM' },
		],
	},
	{
		label: 'Imported from Shopify, synced nightly',
		options: [
			{ value: 'trade-show', label: 'Spring trade show badge scans (optional follow-up)' },
			{ value: 'loyalty-ne', label: 'Loyalty members, Northeast region' },
			{ value: 'first-order', label: 'First order in the last 7 days' },
		],
	},
];

const zone = (label: string): Option => ({ value: label.toLowerCase().replace(/[^a-z]+/g, '-'), label });

export const zones: Options = [
	{
		label: 'United States and Canada',
		options: [
			'Eastern Time',
			'Central Time',
			'Mountain Time',
			'Arizona, no daylight saving',
			'Pacific Time',
			'Alaska Time',
			'Hawaii-Aleutian Time',
			'Atlantic Time',
			'Newfoundland Time',
		].map(zone),
	},
	{
		label: 'Mexico, Central and South America',
		options: ['Mexico City', 'Bogotá', 'Lima', 'Santiago', 'Buenos Aires', 'São Paulo'].map(zone),
	},
	{
		label: 'Europe',
		options: ['Lisbon', 'London', 'Dublin', 'Madrid', 'Paris', 'Amsterdam', 'Berlin', 'Rome', 'Stockholm', 'Athens', 'Helsinki', 'Istanbul'].map(zone),
	},
	{
		label: 'Africa and the Middle East',
		options: ['Lagos', 'Cairo', 'Johannesburg', 'Nairobi', 'Tel Aviv', 'Riyadh', 'Dubai'].map(zone),
	},
	{
		label: 'Asia',
		options: ['Karachi', 'Kolkata', 'Dhaka', 'Bangkok', 'Singapore', 'Hong Kong', 'Shanghai', 'Seoul', 'Tokyo'].map(zone),
	},
	{
		label: 'Australia and the Pacific',
		options: ['Perth', 'Adelaide', 'Sydney', 'Auckland'].map(zone),
	},
];
