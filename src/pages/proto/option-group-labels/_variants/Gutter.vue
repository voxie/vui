<script setup lang="ts">
// Column: the label moves out of the rows into a gutter beside its options,
// and holds the top of it while a long group scrolls.
import { computed } from 'vue';
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

// With no label row on top, the first option is always in the top corner.
const { box, group, row } = useList(props, emit, { headless: true });

// A list with no groups has nothing to put in the gutter, and goes without one.
const grouped = computed(() => props.groups.some((entry) => entry.label !== undefined));

// Beside a gutter, a row only reaches the corners on the far side.
const first = computed(() => props.groups[0]?.rows[0]?.index);
const last = computed(() => props.groups.at(-1)?.rows.at(-1)?.index);
</script>

<template>
	<!-- Every group shares the one gutter track through the subgrid, so the
	     options line up down the whole list. -->
	<ul
		v-bind="box"
		:class="PANEL"
		class="grid scroll-py-(--corner) grid-cols-[auto_minmax(0,1fr)] divide-y divide-solid divide-slate-200 bg-white"
	>
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)" class="col-span-2 grid grid-cols-subgrid">
			<div
				v-if="entry.label !== undefined"
				aria-hidden="true"
				class="sticky top-0 max-w-32 self-start py-4 ps-6 pe-4 text-2xs leading-4 font-extrabold text-pretty text-slate-500"
			>
				{{ entry.label }}
			</div>
			<ul
				role="none"
				class="col-start-2 m-0 list-none divide-y divide-solid divide-slate-200 p-0"
				:class="{ 'border-0 border-s border-solid border-slate-200': grouped }"
			>
				<Row
					v-for="item in entry.rows"
					:key="item.index"
					v-bind="row(item, !grouped)"
					class="py-4 pe-6 font-semibold text-black"
					:class="[
						grouped ? 'ps-4' : 'ps-6',
						{ 'rounded-tr-(--corner)': grouped && item.index === first, 'rounded-br-(--corner)': grouped && item.index === last },
					]"
				/>
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" class="col-span-2" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
