<script setup lang="ts">
// Containment: the panel becomes a slate tray, each group's options sit in a
// white card on it, and the label stays outside the card on the tray.
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);
</script>

<template>
	<!-- The card's radius is the panel's less the 8px between them, and never
	     under 4px. -->
	<ul
		v-bind="box"
		:class="PANEL"
		class="flex scroll-py-2 flex-col gap-2 bg-slate-100 p-2 [--inner:max(0.25rem,calc(var(--corner)_-_0.5rem))]"
	>
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)">
			<div v-if="entry.label !== undefined" aria-hidden="true" class="px-4 pt-2 pb-1.5 text-2xs font-extrabold text-slate-500">
				{{ entry.label }}
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 rounded-(--inner) bg-white p-0 shadow-sm">
				<Row
					v-for="item in entry.rows"
					:key="item.index"
					v-bind="row(item, false)"
					class="px-4 py-4 font-semibold text-black first:rounded-t-(--inner) last:rounded-b-(--inner)"
				/>
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY" class="px-4!"><slot name="empty" /></li>
	</ul>
</template>
