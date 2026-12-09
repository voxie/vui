<script setup lang="ts">
// Shape: the label is a slate Badge, the tint the system already uses for
// things that are read and not pressed.
import Badge from '@ui/Badge.vue';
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
			<!-- Pulled left by the badge's own padding, so its text lands on the
			     options' edge. -->
			<div v-if="entry.label !== undefined" aria-hidden="true" class="flex px-4.5 pt-3.5 pb-1">
				<Badge color="slate" size="2xs">{{ entry.label }}</Badge>
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item)" class="px-6 py-4 font-semibold text-black" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
