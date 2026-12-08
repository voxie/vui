<script setup lang="ts">
// Offset: the label keeps the left edge and its options step in under it, with
// their dividers starting at the step.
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
			<div v-if="entry.label !== undefined" aria-hidden="true" class="px-6 pt-4 pb-1 text-xs font-extrabold text-slate-500">
				{{ entry.label }}
			</div>
			<ul role="none" class="m-0 list-none p-0">
				<Row
					v-for="(item, place) in entry.rows"
					:key="item.index"
					v-bind="row(item)"
					class="relative py-4 pe-6 font-semibold text-black"
					:class="entry.label === undefined ? 'ps-6' : 'ps-10'"
				>
					<span
						v-if="place > 0"
						aria-hidden="true"
						class="pointer-events-none absolute end-0 top-0 h-px bg-slate-200"
						:class="entry.label === undefined ? 'start-0' : 'start-10'"
					></span>
				</Row>
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
