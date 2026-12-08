<script setup lang="ts">
// One option, as @ui/OptionList.vue draws it. Padding, weight and color come
// from the variant, as classes.
import Icon from '@ui/Icon.vue';
import type { OptionRow } from '@ui/optionList.ts';

const props = defineProps<{
	listId: string;
	row: OptionRow;
	selected: number;
	active: number;
	keyed: boolean;
	// Leaves the check off, for a variant that marks the choice another way.
	plain?: boolean;
	// Holds the check's width on every row, so what sits before it lines up.
	reserve?: boolean;
}>();

const emit = defineEmits<{ pick: [index: number]; point: [index: number] }>();

defineSlots<{ lead?: () => unknown; default?: () => unknown }>();
</script>

<template>
	<!-- The ring is inset, since the list clips its overflow and would cut off
	     one drawn outside the row. -->
	<li
		:id="`${props.listId}-${props.row.index}`"
		role="option"
		:aria-selected="props.row.index === props.selected"
		:aria-disabled="props.row.option.disabled ? true : undefined"
		class="flex cursor-pointer items-center gap-2 text-xs whitespace-nowrap outline-blue-600 transition-colors active:bg-slate-100"
		:class="[
			props.row.index === props.active ? 'bg-slate-50' : 'bg-white',
			{
				'outline-2 -outline-offset-2': props.keyed && props.row.index === props.active,
				'pointer-events-none opacity-50': props.row.option.disabled,
			},
		]"
		@click="emit('pick', props.row.index)"
		@pointermove="emit('point', props.row.index)"
	>
		<slot name="lead" />
		<span class="min-w-0 flex-auto truncate">{{ props.row.option.label }}</span>
		<slot />
		<span v-if="props.reserve" class="grid w-3.5 shrink-0 place-items-center">
			<Icon v-if="props.row.index === props.selected" name="fa-solid fa-check" />
		</span>
		<Icon v-else-if="!props.plain && props.row.index === props.selected" name="fa-solid fa-check" />
	</li>
</template>
