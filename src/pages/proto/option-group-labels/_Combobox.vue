<script setup lang="ts">
// proto: a copy of @ui/Combobox.vue that opens the prototype's list. Every change is marked `proto:`.
import { computed, inject, ref, useAttrs, useId, watch } from 'vue';
import Icon from '@ui/Icon.vue';
import Input from '@ui/Input.vue';
import OptionList from './_OptionList.vue';
import { PinKey } from './_list.ts';
import { groupOptions, type Option, type OptionGroup } from '@ui/optionList.ts';
import type { Surface } from '@ui/surface.ts';

type ComboboxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Attrs like `id` and `placeholder` belong on the field, and Input puts them
// there.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		options?: (Option | OptionGroup)[];
		size?: ComboboxSize;
		// What the field is for. Leave it off only where a label can't fit, and
		// see the forms pattern for what counts.
		label?: string;
		// A second line under the label, for what the label can't hold.
		description?: string;
		// What the combobox is sitting on. Left off, it's taken from the nearest
		// Card or Navbar. Pass it on the page background, which has no component
		// to announce it.
		sitsOn?: Surface;
		// One message or several. Present means the field is in error.
		error?: string | string[];
		hint?: string;
		// Marks the field required with a rose badge after the label. `label`
		// spells out Required on the first required field in a form; `true` is
		// the asterisk alone, for the rest.
		required?: boolean | 'label';
		disabled?: boolean;
		// proto: text the field starts with, as if it had just been typed.
		typed?: string;
	}>(),
	{
		options: () => [],
		size: 'md',
		disabled: false,
		required: false,
	},
);

// The chosen option's value. The text in the field is never the value.
const model = defineModel<string | number | undefined>();

const listId = useId();

// `name` goes to a hidden input, which holds the value a form submits. The
// field itself holds the label.
const attrs = useAttrs();
const fieldAttrs = computed(() => {
	const { name, ...rest } = attrs;
	return rest;
});

const input = ref<InstanceType<typeof Input> | null>(null);
const field = computed(() => (input.value?.field as HTMLInputElement | null | undefined) ?? null);

const all = computed(() => groupOptions(props.options));
const flat = computed(() => all.value.flatMap((group) => group.rows.map((row) => row.option)));

const selectedIndex = computed(() => flat.value.findIndex((option) => option.value === model.value));
const selected = computed<Option | undefined>(() => flat.value[selectedIndex.value]);

// What's in the field: the chosen label at rest, or whatever is being typed.
const text = ref('');
watch(
	() => selected.value?.label,
	(label) => (text.value = label ?? ''),
	{ immediate: true },
);

// proto: a pinned list stays open, so the variants can be compared without reopening it.
const pin = inject(PinKey, ref(false));
const shown = ref(false);
const open = computed({ get: () => pin.value || shown.value, set: (value: boolean) => (shown.value = value) });
// Whether the text has been typed and not yet settled. The chosen label
// resting in the field doesn't narrow the list.
const filtering = ref(false);
// The row the keys act on. Focus stays in the field the whole time, and
// `aria-activedescendant` points a screen reader at this one.
const active = ref(-1);
// Whether the active row was reached by key, which is when it takes the ring.
const keyed = ref(false);

const fold = (label: string) => label.trim().toLowerCase();
const query = computed(() => (filtering.value ? fold(text.value) : ''));

// Rows keep their index in the full list, so a row's id holds as the list narrows.
const groups = computed(() => {
	if (!query.value) return all.value;
	return all.value
		.map((group) => ({ ...group, rows: group.rows.filter((row) => fold(row.option.label).includes(query.value)) }))
		.filter((group) => group.rows.length);
});
const rows = computed(() => groups.value.flatMap((group) => group.rows));

// The next showing option that can be chosen, or the same one at either end.
// From -1 it's the first or the last.
const step = (from: number, by: 1 | -1) => {
	const at = rows.value.findIndex((row) => row.index === from);
	const start = at === -1 ? (by === 1 ? -1 : rows.value.length) : at;
	for (let i = start + by; i >= 0 && i < rows.value.length; i += by) {
		if (!rows.value[i].option.disabled) return rows.value[i].index;
	}
	return from;
};

// Opening leaves the active row on the chosen option. With none, only an arrow
// key takes a row, so Tab after a click doesn't choose one nobody asked for.
const show = (toward?: 1 | -1) => {
	if (open.value || props.disabled || !flat.value.length) return;
	if (query.value) active.value = step(-1, 1);
	else active.value = selectedIndex.value !== -1 || !toward ? selectedIndex.value : step(-1, toward);
	open.value = true;
};

const commit = (option: Option | undefined) => {
	filtering.value = false;
	text.value = option?.label ?? '';
	if (model.value !== option?.value) model.value = option?.value;
};

const pick = (index: number) => {
	const option = flat.value[index];
	if (!option || option.disabled) return;
	open.value = false;
	commit(option);
};

// Text that names no option doesn't stand. Emptied, it clears the value. A
// label typed out in full chooses it. Anything else goes back to the choice.
const settle = () => {
	open.value = false;
	if (!filtering.value) return;
	const typed = fold(text.value);
	const named = flat.value.find((option) => !option.disabled && fold(option.label) === typed);
	commit(typed ? (named ?? selected.value) : undefined);
};

const cancel = () => {
	open.value = false;
	filtering.value = false;
	text.value = selected.value?.label ?? '';
};

const onType = (value: string | number | null | undefined) => {
	text.value = String(value ?? '');
	filtering.value = true;
	keyed.value = true;
	// Emptied text matches nothing, which leaves Enter to clear the value.
	active.value = query.value ? step(-1, 1) : -1;
	open.value = flat.value.length > 0;
};

const point = (index: number) => {
	keyed.value = false;
	if (!flat.value[index].disabled) active.value = index;
};

const toggle = () => {
	field.value?.focus();
	keyed.value = false;
	if (open.value) open.value = false;
	else show();
};

// A value that names no option leaves the field empty and is still there to clear.
const clearable = computed(() => !props.disabled && (text.value !== '' || model.value != null));

// Empties the text and the value at once, and leaves the list as it was.
const clear = () => {
	commit(undefined);
	active.value = -1;
	keyed.value = false;
	field.value?.focus();
};

// A press that brings focus selects the text, so typing replaces the choice
// the way it does after Tab. Mousedown, since a press on the label only clicks.
let arriving = false;
const onMousedown = (event: MouseEvent) => {
	if (event.button !== 0) return;
	arriving = document.activeElement !== event.currentTarget;
	keyed.value = false;
	show();
};
const onClick = () => {
	const element = field.value;
	if (arriving && element && element.selectionStart === element.selectionEnd) element.select();
	arriving = false;
};

const onKeydown = (event: KeyboardEvent) => {
	if (event.isComposing || event.ctrlKey || event.metaKey) return;
	const { key } = event;
	const wasOpen = open.value;

	if (key === 'Tab') {
		// Tab chooses on its way out, and is left alone to move focus.
		if (wasOpen && active.value !== -1) pick(active.value);
		return;
	}

	if (key === 'Escape') {
		if (!wasOpen) return;
		cancel();
		// Kept from a Modal around the combobox, which would close on the same press.
		event.stopPropagation();
	} else if (key === 'Enter') {
		// With the list shut, Enter is the form's.
		if (!wasOpen) return;
		if (active.value !== -1) pick(active.value);
		else settle();
	} else if (key === 'ArrowDown' || key === 'ArrowUp') {
		const by = key === 'ArrowDown' ? 1 : -1;
		// With Alt the arrows open and shut the list and move nothing.
		if (event.altKey) by === 1 ? show() : (open.value = false);
		else if (wasOpen) active.value = step(active.value, by);
		else show(by);
	} else {
		return;
	}

	keyed.value = true;
	event.preventDefault();
};

// proto: the same state a keystroke leaves, so a pinned list can start narrowed.
if (props.typed) {
	onType(props.typed);
	shown.value = false;
}

// Options that change under an open list can take the active row with them.
watch(rows, (rows) => {
	if (active.value === -1 || rows.some((row) => row.index === active.value)) return;
	active.value = query.value ? step(-1, 1) : -1;
});

// Read out as the list narrows, since a screen reader can't see it shrink.
const status = computed(() => {
	if (!open.value || !query.value) return '';
	const count = rows.value.length;
	return count ? `${count} ${count === 1 ? 'option' : 'options'}` : 'No matches';
});

// Select's chevron at each size. Input's slot sits further in than Select's
// chevron from `md` up, and the margin pulls it back out to the same spot.
const chevron = computed(
	() => ({ xs: 'text-2xs', sm: 'text-2xs', md: '-me-0.5 text-xs', lg: '-me-1 text-xs', xl: '-me-2 text-sm' })[props.size],
);

// Input's reveal button, scaled down where the field is shorter than it.
const clearSize = computed(
	() =>
		({
			xs: 'size-4 rounded text-2xs',
			sm: 'size-5 rounded text-2xs',
			md: 'size-6 rounded-md text-xs',
			lg: 'size-6 rounded-md text-xs',
			xl: 'size-7 rounded-md text-sm',
		})[props.size],
);
</script>

<template>
	<div>
		<Input
			v-bind="fieldAttrs"
			ref="input"
			:model-value="text"
			:size="props.size"
			:label="props.label"
			:description="props.description"
			:sits-on="props.sitsOn"
			:error="props.error"
			:hint="props.hint"
			:required="props.required"
			:disabled="props.disabled"
			role="combobox"
			autocomplete="off"
			spellcheck="false"
			aria-autocomplete="list"
			aria-haspopup="listbox"
			:aria-expanded="open"
			:aria-controls="open ? listId : undefined"
			:aria-activedescendant="open && active !== -1 ? `${listId}-${active}` : undefined"
			@update:model-value="onType"
			@mousedown="onMousedown"
			@click="onClick"
			@keydown="onKeydown"
			@blur="pin ? (open = false) : settle()"
		>
			<!-- Both are out of the tab order, since the keys already clear the field
			     and open the list. The mousedown is stopped so a press leaves focus
			     in the field. -->
			<template #right>
				<!-- Held in the layout while there's nothing to clear, so the field's
				     padding doesn't jump when it appears. -->
				<button
					type="button"
					tabindex="-1"
					aria-label="Clear"
					class="relative grid cursor-pointer place-items-center bg-transparent p-0 transition-colors before:absolute before:-inset-y-2 before:-start-1 before:-end-0.5"
					:class="[
						clearSize,
						clearable ? '' : 'invisible',
						props.error ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
					]"
					@mousedown.prevent
					@click="clear"
				>
					<Icon name="fa-solid fa-xmark" />
				</button>

				<!-- The hit area stops halfway to the clear button, which takes the rest. -->
				<button
					type="button"
					tabindex="-1"
					aria-label="Show options"
					:aria-expanded="open"
					:aria-controls="open ? listId : undefined"
					:disabled="props.disabled"
					class="relative grid cursor-pointer place-items-center bg-transparent p-0 before:absolute before:-inset-y-2 before:-start-0.5 before:-end-2 disabled:cursor-not-allowed"
					:class="[chevron, props.error ? 'text-rose-600' : 'text-slate-500']"
					@mousedown.prevent
					@click="toggle"
				>
					<Icon name="fa-solid fa-chevron-down" />
				</button>
			</template>
		</Input>

		<input
			v-if="attrs.name"
			type="hidden"
			:name="attrs.name as string"
			:value="model ?? ''"
			:disabled="props.disabled"
		/>

		<OptionList
			:id="listId"
			:open="open"
			:anchor="field"
			:groups="groups"
			:selected="selectedIndex"
			:active="active"
			:keyed="keyed"
			:label="props.label ?? (attrs['aria-label'] as string | undefined)"
			@pick="pick"
			@point="point"
		>
			<template #empty>No matches</template>
		</OptionList>

		<div class="sr-only" role="status">{{ status }}</div>
	</div>
</template>
