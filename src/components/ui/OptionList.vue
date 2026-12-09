<script setup lang="ts">
// The list a Select and a Combobox open. Both draw it from here, so the panel
// and its rows can't drift apart. Not used on its own.
import { computed, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift, size as fit } from '@floating-ui/dom';
import Icon from './Icon.vue';
import type { OptionRows } from './optionList.ts';

const props = defineProps<{
	// Each row's id is this and its index, for `aria-activedescendant`.
	id: string;
	open: boolean;
	// The control the list hangs off, and takes its corners from.
	anchor: HTMLElement | null;
	groups: OptionRows[];
	// Flat indexes: the chosen option, and the row the keys act on.
	selected: number;
	active: number;
	// Whether the active row was reached by key, which is when it takes the ring.
	keyed: boolean;
	labelledby?: string;
	label?: string;
}>();

const emit = defineEmits<{ pick: [index: number]; point: [index: number] }>();

// What shows in place of the rows when there are none.
const slots = defineSlots<{ empty?: () => unknown }>();

const list = ref<HTMLElement | null>(null);

// Shared by the rows and the empty line, so the two keep one padding and one
// text size.
const ROW = 'px-6 py-4 text-xs font-semibold whitespace-nowrap';

// 8px between the control and the list, and 16px kept clear of the window
// edge, the same as Menu.
const GAP = 8;
const MARGIN = 16;

const position = ref<CSSProperties>({ visibility: 'hidden' });
const radius = ref<string>();
let stopPlacing: (() => void) | undefined;

// The rows that sit in the list's corners, which round to match so the ring
// follows the curve. A group label on top keeps the first row out of them.
const top = computed(() => (props.groups[0]?.label === undefined ? props.groups[0]?.rows[0]?.index : undefined));
const bottom = computed(() => props.groups.at(-1)?.rows.at(-1)?.index);

// A group label pins to the top of the list, so the list scrolls a row clear
// of it. The padding is the label's height.
const headed = computed(() => props.groups.some((group) => group.label !== undefined));

const reveal = () => document.getElementById(`${props.id}-${props.active}`)?.scrollIntoView({ block: 'nearest' });

const place = async () => {
	if (!props.anchor || !list.value) return;
	const { x, y } = await computePosition(props.anchor, list.value, {
		strategy: 'fixed',
		placement: 'bottom-start',
		middleware: [
			offset(GAP),
			flip({ padding: MARGIN }),
			shift({ padding: MARGIN }),
			fit({
				padding: MARGIN,
				apply({ availableWidth, availableHeight, rects, elements }) {
					Object.assign(elements.floating.style, {
						minWidth: `${rects.reference.width}px`,
						maxWidth: `${availableWidth}px`,
						maxHeight: `${availableHeight}px`,
					});
				},
			}),
		],
	});
	if (!props.open) return;
	// Once the height is capped, the chosen option may be below the fold.
	if (position.value.visibility) reveal();
	position.value = { left: `${x}px`, top: `${y}px` };
};

// Post flush, so the list is in the DOM and has a size to measure.
watch(
	() => props.open,
	(isOpen) => {
		stopPlacing?.();
		stopPlacing = undefined;
		if (!isOpen || !props.anchor || !list.value) return;
		position.value = { visibility: 'hidden' };
		radius.value = getComputedStyle(props.anchor).borderTopLeftRadius;
		stopPlacing = autoUpdate(props.anchor, list.value, place);
	},
	{ flush: 'post' },
);

watch(() => props.active, reveal, { flush: 'post' });

onBeforeUnmount(() => stopPlacing?.());
</script>

<template>
	<!-- Drawn like a Menu panel, at the end of `<body>` so nothing clips it. The
	     mousedown is stopped so a press on a row leaves focus on the control. -->
	<Teleport v-if="props.open" to="body">
		<ul
			:id="props.id"
			ref="list"
			role="listbox"
			:aria-labelledby="props.labelledby"
			:aria-label="props.labelledby ? undefined : props.label"
			class="fixed z-50 m-0 list-none scroll-pb-(--corner) divide-y divide-solid divide-slate-200 overflow-x-hidden overflow-y-auto border border-solid border-slate-200 bg-white p-0 font-sans shadow-xl"
			:class="headed ? 'scroll-pt-8' : 'scroll-pt-(--corner)'"
			:style="[position, { borderRadius: radius, '--corner': `calc(${radius} - 1px)` }]"
			@mousedown.prevent
		>
			<li
				v-for="(group, at) in props.groups"
				:key="at"
				:role="group.label === undefined ? 'none' : 'group'"
				:aria-label="group.label"
			>
				<div
					v-if="group.label !== undefined"
					aria-hidden="true"
					class="sticky top-0 z-10 border-0 border-b border-solid border-slate-200 bg-slate-100 px-6 py-2 text-2xs font-extrabold text-slate-600"
				>
					{{ group.label }}
				</div>
				<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
					<!-- The ring is inset, since the list clips its overflow and would
					     cut off one drawn outside the row. A row scrolled to stops short
					     of the corners, by the list's scroll padding. -->
					<li
						v-for="{ option, index } in group.rows"
						:id="`${props.id}-${index}`"
						:key="index"
						role="option"
						:aria-selected="index === props.selected"
						:aria-disabled="option.disabled ? true : undefined"
						class="flex cursor-pointer items-center justify-between gap-2 text-black outline-blue-600 transition-colors active:bg-slate-100"
						:class="[
							ROW,
							index === props.active ? 'bg-slate-50' : 'bg-white',
							{
								'outline-2 -outline-offset-2': props.keyed && index === props.active,
								'rounded-t-(--corner)': index === top,
								'rounded-b-(--corner)': index === bottom,
								'pointer-events-none opacity-50': option.disabled,
							},
						]"
						@click="emit('pick', index)"
						@pointermove="emit('point', index)"
					>
						<span class="truncate">{{ option.label }}</span>
						<Icon v-if="index === props.selected" name="fa-solid fa-check" />
					</li>
				</ul>
			</li>

			<li v-if="slots.empty && !props.groups.length" role="none" class="text-slate-500" :class="ROW">
				<slot name="empty" />
			</li>
		</ul>
	</Teleport>
</template>
