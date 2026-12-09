// The picker's order. Current is the list as it was before Sticky band shipped,
// kept first to measure the rest against.
import type { Component } from 'vue';
import Band from './_variants/Band.vue';
import Chip from './_variants/Chip.vue';
import Current from './_variants/Current.vue';
import Fold from './_variants/Fold.vue';
import Gutter from './_variants/Gutter.vue';
import Heading from './_variants/Heading.vue';
import Indent from './_variants/Indent.vue';
import Inset from './_variants/Inset.vue';
import Radio from './_variants/Radio.vue';
import Rule from './_variants/Rule.vue';
import Sections from './_variants/Sections.vue';
import Sticky from './_variants/Sticky.vue';
import StickyBand from './_variants/StickyBand.vue';
import Trailing from './_variants/Trailing.vue';

export const variants: { name: string; list: Component }[] = [
	{ name: 'Current', list: Current },
	{ name: 'Heading', list: Heading },
	{ name: 'Band', list: Band },
	{ name: 'Sticky', list: Sticky },
	{ name: 'Sticky band', list: StickyBand },
	{ name: 'Sections', list: Sections },
	{ name: 'Rule', list: Rule },
	{ name: 'Indent', list: Indent },
	{ name: 'Radio', list: Radio },
	{ name: 'Inset', list: Inset },
	{ name: 'Gutter', list: Gutter },
	{ name: 'Chip', list: Chip },
	{ name: 'Trailing', list: Trailing },
	{ name: 'Fold', list: Fold },
];
