<script setup lang="ts">
// Scroll: the label pins to the top of the list while its group passes under
// it, and counts the options it heads.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);
</script>

<template>
	<!-- The scroll padding is the label's height, so a row the keys reach stops
	     under the pinned label and not behind it. -->
	<ul v-bind="box" :class="PANEL" class="scroll-pt-8 scroll-pb-(--corner) divide-y divide-solid divide-slate-200 bg-white">
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)">
			<div
				v-if="entry.label !== undefined"
				aria-hidden="true"
				class="sticky top-0 z-10 flex items-baseline justify-between gap-4 border-0 border-b border-solid border-slate-200 bg-white/80 px-6 py-2 text-2xs font-extrabold text-slate-500 backdrop-blur-lg"
			>
				<span class="truncate">{{ entry.label }}</span>
				<span class="font-semibold">{{ entry.rows.length }}</span>
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item)" class="px-6 py-4 font-semibold text-black" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
