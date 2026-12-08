<script setup lang="ts">
// Line: the label is set into the divider between two groups, centered, so it
// never shares the options' left edge.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);
</script>

<template>
	<ul v-bind="box" :class="PANEL" class="scroll-py-(--corner) bg-white">
		<!-- A group with no label has no rule to part it from the one above, and
		     takes a plain line. -->
		<li
			v-for="(entry, at) in props.groups"
			:key="at"
			v-bind="group(entry)"
			:class="{ 'border-0 border-t border-solid border-slate-200': entry.label === undefined && at > 0 }"
		>
			<div
				v-if="entry.label !== undefined"
				aria-hidden="true"
				class="flex items-center gap-3 pt-3 pb-1 text-2xs font-extrabold text-slate-500"
			>
				<span class="h-px min-w-6 flex-1 bg-slate-200"></span>
				<span class="min-w-0 truncate">{{ entry.label }}</span>
				<span class="h-px min-w-6 flex-1 bg-slate-200"></span>
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item)" class="px-6 py-4 font-semibold text-black" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
