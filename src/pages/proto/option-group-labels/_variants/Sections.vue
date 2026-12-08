<script setup lang="ts">
// Dividers: the only lines left are the ones between groups, so a line and a
// label together mark where a group starts.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);
</script>

<template>
	<ul v-bind="box" :class="PANEL" class="scroll-py-2 divide-y divide-solid divide-slate-200 bg-white">
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)" class="py-2">
			<div v-if="entry.label !== undefined" aria-hidden="true" class="px-6 pt-2 pb-1 text-2xs font-extrabold text-slate-500">
				{{ entry.label }}
			</div>
			<ul role="none" class="m-0 list-none p-0">
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item, false)" class="px-6 py-3.5 font-semibold text-black" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
