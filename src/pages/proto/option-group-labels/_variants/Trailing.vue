<script setup lang="ts">
// No label rows: each option names its group at the end of its own row, so
// every row in the list is something to choose.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit, { headless: true });
</script>

<template>
	<ul v-bind="box" :class="PANEL" class="scroll-py-(--corner) divide-y divide-solid divide-slate-200 bg-white">
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)">
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<!-- The group reads the name out once, so the copy on each row is
				     hidden from a screen reader. -->
				<Row
					v-for="item in entry.rows"
					:key="item.index"
					v-bind="row(item)"
					reserve
					class="px-6 py-4 font-semibold text-black"
				>
					<span
						v-if="entry.label !== undefined"
						aria-hidden="true"
						class="ms-4 max-w-40 shrink-0 truncate text-2xs font-medium text-slate-500"
					>
						{{ entry.label }}
					</span>
				</Row>
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
