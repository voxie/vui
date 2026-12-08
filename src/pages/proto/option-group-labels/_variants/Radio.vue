<script setup lang="ts">
// Affordance: every option leads with a radio, drawn as @ui/Radio.vue draws
// its small one, and a label has none. The radio takes over from the check.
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
			<div v-if="entry.label !== undefined" aria-hidden="true" class="px-6 pt-4 pb-1 text-2xs font-extrabold text-slate-500">
				{{ entry.label }}
			</div>
			<ul role="none" class="m-0 list-none divide-y divide-solid divide-slate-200 p-0">
				<Row
					v-for="item in entry.rows"
					:key="item.index"
					v-bind="row(item)"
					plain
					class="gap-3! px-6 py-4 font-semibold text-black"
				>
					<template #lead>
						<span
							aria-hidden="true"
							class="grid size-3.5 shrink-0 place-items-center rounded-full border border-solid bg-white"
							:class="item.index === props.selected ? 'border-sky-500' : 'border-slate-300'"
						>
							<span v-if="item.index === props.selected" class="size-1.5 rounded-full bg-sky-500"></span>
						</span>
					</template>
				</Row>
			</ul>
		</li>

		<li v-if="slots.empty && !props.groups.length" role="none" :class="EMPTY"><slot name="empty" /></li>
	</ul>
</template>
