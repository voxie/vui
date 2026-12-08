<script setup lang="ts">
// Weight: the label is the heavy line and the options step back to medium.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);
</script>

<template>
	<ul v-bind="box" :class="PANEL" class="scroll-py-(--corner) divide-y divide-solid divide-slate-200 bg-white">
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)">
			<div v-if="entry.label !== undefined" aria-hidden="true" class="px-6 pt-5 pb-2 text-sm leading-snug font-extrabold text-slate-800">
				{{ entry.label }}
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item)" class="px-6 py-4 font-medium text-slate-700" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
