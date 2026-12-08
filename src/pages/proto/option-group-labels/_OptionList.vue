<script setup lang="ts">
// @ui/OptionList.vue's placement, around whichever variant the picker has
// chosen. The rows themselves are the variant's.
import { computed, inject, onBeforeUnmount, ref, watch, type ComponentPublicInstance, type CSSProperties } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift, size as fit } from '@floating-ui/dom';
import type { OptionRows } from '@ui/optionList.ts';
import { PinKey, VariantKey } from './_list.ts';

const props = defineProps<{
	id: string;
	open: boolean;
	// The control the list hangs off, and takes its corners from.
	anchor: HTMLElement | null;
	groups: OptionRows[];
	selected: number;
	active: number;
	keyed: boolean;
	labelledby?: string;
	label?: string;
}>();

const emit = defineEmits<{ pick: [index: number]; point: [index: number] }>();

const slots = defineSlots<{ empty?: () => unknown }>();

const variant = inject(VariantKey)!;
const pin = inject(PinKey, ref(false));

const panel = ref<ComponentPublicInstance | null>(null);
const list = computed(() => (panel.value?.$el as HTMLElement | undefined) ?? null);

// 8px between the control and the list, and 16px kept clear of the window
// edge, the same as Menu.
const GAP = 8;
const MARGIN = 16;

const position = ref<CSSProperties>({ visibility: 'hidden' });
const radius = ref<string>();
let stopPlacing: (() => void) | undefined;

const corners = computed(() => ({ borderRadius: radius.value, '--corner': `calc(${radius.value} - 1px)` }));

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
	if (!props.open || pin.value) return;
	// Once the height is capped, the chosen option may be below the fold.
	if (position.value.visibility) reveal();
	position.value = { left: `${x}px`, top: `${y}px` };
};

// Post flush, so the list is in the DOM and has a size to measure. A pinned
// list is placed by its classes and needs none of this.
watch(
	() => [props.open, pin.value, props.anchor] as const,
	([isOpen, pinned, anchor]) => {
		stopPlacing?.();
		stopPlacing = undefined;
		if (anchor) radius.value = getComputedStyle(anchor).borderTopLeftRadius;
		if (!isOpen || pinned || !anchor || !list.value) return;
		position.value = { visibility: 'hidden' };
		stopPlacing = autoUpdate(anchor, list.value, place);
	},
	{ flush: 'post', immediate: true },
);

watch(() => props.active, reveal, { flush: 'post' });

onBeforeUnmount(() => stopPlacing?.());

const state = computed(() => ({
	id: props.id,
	groups: props.groups,
	selected: props.selected,
	active: props.active,
	keyed: props.keyed,
	labelledby: props.labelledby,
	label: props.label,
	onPick: (index: number) => emit('pick', index),
	onPoint: (index: number) => emit('point', index),
}));
</script>

<template>
	<!-- Pinned, the list hangs in place under the control, over what follows it
	     as an open one would be. It keeps to the control's width, so three can sit
	     side by side, where an open one grows to its longest option. -->
	<div v-if="pin" class="relative">
		<component
			:is="variant"
			v-bind="state"
			class="z-20 mt-2 max-h-120 w-full md:absolute md:top-0 md:left-0"
			:style="radius ? corners : undefined"
		>
			<template v-if="slots.empty" #empty><slot name="empty" /></template>
		</component>
	</div>

	<Teleport v-else-if="props.open" to="body">
		<component :is="variant" ref="panel" v-bind="state" class="fixed z-50" :style="[position, corners]">
			<template v-if="slots.empty" #empty><slot name="empty" /></template>
		</component>
	</Teleport>
</template>
