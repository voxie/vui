// What every variant is handed, and the parts of the list none of them change.
import { computed, type Component, type ExtractPropTypes, type InjectionKey, type PropType, type Ref } from 'vue';
import type { OptionRow, OptionRows } from '@ui/optionList.ts';

// Declared at runtime, since the SFC compiler can't read an imported type
// without TypeScript installed.
export const listProps = {
	// Each row's id is this and its index, for `aria-activedescendant`.
	id: { type: String, required: true },
	groups: { type: Array as PropType<OptionRows[]>, required: true },
	// Flat indexes: the chosen option, and the row the keys act on.
	selected: { type: Number, required: true },
	active: { type: Number, required: true },
	// Whether the active row was reached by key, which is when it takes the ring.
	keyed: { type: Boolean, required: true },
	labelledby: String,
	label: String,
} as const;

export const listEmits = {
	pick: (index: number) => Number.isInteger(index),
	point: (index: number) => Number.isInteger(index),
};

type ListProps = ExtractPropTypes<typeof listProps>;
type Emit = { (event: 'pick', index: number): void; (event: 'point', index: number): void };

// The variant the picker has chosen, and whether the lists are held open.
export const VariantKey: InjectionKey<Ref<Component>> = Symbol('proto-variant');
export const PinKey: InjectionKey<Ref<boolean>> = Symbol('proto-pin');

// The panel, less its fill, dividers and scroll padding, which the variants set.
export const PANEL =
	'm-0 list-none overflow-x-hidden overflow-y-auto border border-solid border-slate-200 p-0 font-sans shadow-xl';

// The line that stands in for the rows when there are none.
export const EMPTY = 'px-6 py-4 text-xs font-semibold whitespace-nowrap text-slate-500';

// `headless` is a list with no label rows, where the first option is always in
// the top corner.
export function useList(props: ListProps, emit: Emit, { headless = false } = {}) {
	// The rows that sit in the list's corners, which round to match so the ring
	// follows the curve. A group label on top keeps the first row out of them.
	const top = computed(() =>
		headless || props.groups[0]?.label === undefined ? props.groups[0]?.rows[0]?.index : undefined,
	);
	const bottom = computed(() => props.groups.at(-1)?.rows.at(-1)?.index);

	// The mousedown is stopped so a press on the list leaves focus on the control.
	const box = computed(() => ({
		id: props.id,
		role: 'listbox',
		'aria-labelledby': props.labelledby,
		'aria-label': props.labelledby ? undefined : props.label,
		onMousedown: (event: MouseEvent) => event.preventDefault(),
	}));

	const group = (group: OptionRows) => ({
		role: group.label === undefined ? 'none' : 'group',
		'aria-label': group.label,
	});

	// `corners` is off where the rows stop short of the panel's edge.
	const row = (row: OptionRow, corners = true) => ({
		listId: props.id,
		row,
		selected: props.selected,
		active: props.active,
		keyed: props.keyed,
		onPick: (index: number) => emit('pick', index),
		onPoint: (index: number) => emit('point', index),
		class: corners
			? { 'rounded-t-(--corner)': row.index === top.value, 'rounded-b-(--corner)': row.index === bottom.value }
			: undefined,
	});

	return { box, group, row };
}
