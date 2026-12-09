<script setup lang="ts">
// Interaction: the label is a row of its own kind, one that folds its group
// away and counts what's in it.
import { ref, watch } from 'vue';
import Icon from '@ui/Icon.vue';
import Row from '../_Row.vue';
import { EMPTY, PANEL, listEmits, listProps, useList } from '../_list.ts';

const props = defineProps(listProps);
const emit = defineEmits(listEmits);
const slots = defineSlots<{ empty?: () => unknown }>();

const { box, group, row } = useList(props, emit);

// By label, since a combobox's groups change place as the list narrows.
const folded = ref(new Set<string>());

const toggle = (label: string) => {
	const next = new Set(folded.value);
	if (!next.delete(label)) next.add(label);
	folded.value = next;
};

const holds = (label: string, index: number) =>
	props.groups.some((entry) => entry.label === label && entry.rows.some((item) => item.index === index));

// The keys walk every option, folded or not, so a group opens as they reach it.
watch(
	() => [props.active, props.keyed] as const,
	([active, keyed]) => {
		if (!keyed) return;
		const label = [...folded.value].find((label) => holds(label, active));
		if (label !== undefined) toggle(label);
	},
);
</script>

<template>
	<ul v-bind="box" :class="PANEL" class="scroll-py-(--corner) divide-y divide-solid divide-slate-200 bg-white">
		<li v-for="(entry, at) in props.groups" :key="at" v-bind="group(entry)">
			<!-- Pressed with the pointer only. The keys never need it, since they
			     reach an option in a folded group all the same. -->
			<div
				v-if="entry.label !== undefined"
				aria-hidden="true"
				class="flex cursor-pointer items-center gap-2 px-6 py-4 text-2xs font-extrabold text-slate-600 transition-colors hover:bg-slate-50 active:bg-slate-100"
				@click="toggle(entry.label)"
			>
				<Icon
					:name="folded.has(entry.label) ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-down'"
					class="fa-fw text-slate-500"
				/>
				<span class="min-w-0 flex-auto truncate">{{ entry.label }}</span>
				<Icon
					v-if="folded.has(entry.label) && holds(entry.label, props.selected)"
					name="fa-solid fa-check"
					class="text-black"
				/>
				<span class="font-semibold text-slate-500">{{ entry.rows.length }}</span>
			</div>
			<!-- Hidden, not removed, so `aria-activedescendant` still finds its row. -->
			<ul
				v-show="entry.label === undefined || !folded.has(entry.label)"
				role="none"
				class="m-0 list-none divide-y divide-solid divide-slate-200 p-0"
				:class="{ 'border-0 border-t border-solid border-slate-200': entry.label !== undefined }"
			>
				<Row v-for="item in entry.rows" :key="item.index" v-bind="row(item)" class="px-6 py-4 font-semibold text-black" />
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
