<script setup lang="ts">
// The picker and the stage it swaps. The picker's markup, styles and keys are
// the emil-prototype spec, kept as written and not restyled to this system.
import { onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue';
import Stage from './_Stage.vue';
import { variants } from './_variants.ts';

// Client only, so the URL is there to read before the first render.
const params = new URLSearchParams(location.search);
const asked = (parseInt(params.get('v') ?? '', 10) || 1) - 1;

const current = ref(asked >= 0 && asked < variants.length ? asked : 0);
// Bumped to mount the stage again without switching.
const runs = ref(0);
// Lists held open, so a flip compares them without reopening each one.
const pinned = ref(params.get('pin') !== '0');

const items: HTMLElement[] = [];
const highlight = ref<CSSProperties>({});
const ready = ref(false);

const moveHighlight = () => {
	const item = items[current.value];
	if (item) highlight.value = { width: `${item.offsetWidth}px`, transform: `translateX(${item.offsetLeft}px)` };
};

const remember = () => {
	const url = new URL(location.href);
	url.searchParams.set('v', String(current.value + 1));
	if (pinned.value) url.searchParams.delete('pin');
	else url.searchParams.set('pin', '0');
	history.replaceState(null, '', url);
};

const setActive = (index: number) => {
	if (index < 0 || index >= variants.length) return;
	current.value = index;
	runs.value++;
};

watch(current, moveHighlight, { flush: 'post' });
watch([current, pinned], remember);

// A field of the form counts as an input here, so its typeahead and its
// arrows stay its own.
const typing = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable || target.closest('[role="combobox"]') !== null);

const onKeydown = (event: KeyboardEvent) => {
	if (typing(event.target)) return;
	if (event.metaKey || event.ctrlKey || event.altKey) return;
	const number = parseInt(event.key, 10);
	if (number >= 1 && number <= variants.length) setActive(number - 1);
	else if (event.key === 'ArrowRight') setActive((current.value + 1) % variants.length);
	else if (event.key === 'ArrowLeft') setActive((current.value - 1 + variants.length) % variants.length);
	else if (event.key === 'r' || event.key === 'R') runs.value++;
	else if (event.key === 'p' || event.key === 'P') pinned.value = !pinned.value;
};

onMounted(() => {
	moveHighlight();
	window.addEventListener('resize', moveHighlight);
	document.addEventListener('keydown', onKeydown);
	// The slide is enabled only after first paint, so load doesn't animate.
	requestAnimationFrame(() => requestAnimationFrame(() => (ready.value = true)));
});

onBeforeUnmount(() => {
	window.removeEventListener('resize', moveHighlight);
	document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
	<Stage :key="`${current}-${runs}`" :variant="variants[current].list" :pinned="pinned" />

	<!-- On top, since the open lists fill the bottom of the window. -->
	<nav class="proto-picker" aria-label="Prototype variants" data-position="top" :data-ready="ready ? '' : undefined">
		<span class="proto-picker-highlight" aria-hidden="true" :style="highlight"></span>
		<button
			v-for="(variant, index) in variants"
			:key="variant.name"
			:ref="(element) => (items[index] = element as HTMLElement)"
			type="button"
			class="proto-picker-item"
			:data-active="index === current ? '' : undefined"
			:aria-current="index === current ? 'true' : undefined"
			@click="setActive(index)"
		>
			{{ variant.name }}
		</button>
	</nav>

	<label class="proto-panel">
		<input v-model="pinned" type="checkbox" />
		Pin lists open
		<kbd>P</kbd>
	</label>
</template>

<style>
.proto-picker {
	position: fixed;
	bottom: 24px;
	left: 50%;
	transform: translateX(-50%);
	z-index: 2147483647;
	display: flex;
	align-items: center;
	gap: 2px;
	padding: 4px;
	border-radius: 999px;
	background: rgba(10, 10, 10, 0.82);
	-webkit-backdrop-filter: blur(12px) saturate(1.4);
	backdrop-filter: blur(12px) saturate(1.4);
	box-shadow:
		0 0 0 1px rgba(255, 255, 255, 0.08) inset,
		0 8px 24px rgba(0, 0, 0, 0.24),
		0 2px 6px rgba(0, 0, 0, 0.12);
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
	font-size: 13px;
	line-height: 1;
	-webkit-font-smoothing: antialiased;
	user-select: none;
	-webkit-user-select: none;
}

.proto-picker-highlight {
	position: absolute;
	top: 4px;
	left: 0;
	height: 28px;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.12);
	will-change: transform;
}

/* The slide is enabled only after first paint (data-ready), so load doesn't animate. */
.proto-picker[data-ready] .proto-picker-highlight {
	transition:
		transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
		width 250ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (prefers-reduced-motion: reduce) {
	.proto-picker[data-ready] .proto-picker-highlight {
		transition: none;
	}
}

.proto-picker-item {
	position: relative; /* sits above the highlight */
	display: flex;
	align-items: center;
	height: 28px;
	padding: 0 12px;
	border: 0;
	border-radius: 999px;
	background: transparent;
	color: rgba(255, 255, 255, 0.55);
	font: inherit;
	cursor: pointer;
	transition: color 150ms ease-out;
}

.proto-picker-item:hover {
	color: rgba(255, 255, 255, 0.85);
}

.proto-picker-item:active {
	transform: scale(0.97);
}

.proto-picker-item:focus-visible {
	outline: 2px solid rgba(255, 255, 255, 0.4);
	outline-offset: 2px;
}

.proto-picker-item[data-active] {
	color: #fff;
}

.proto-picker[data-position='top'] {
	bottom: auto;
	top: 24px;
}

/* The one control the lists need: whether they are held open. Harness chrome,
   drawn like the picker and not like the system. */
.proto-panel {
	position: fixed;
	top: 24px;
	right: 24px;
	z-index: 2147483647;
	display: flex;
	align-items: center;
	gap: 8px;
	height: 36px;
	padding: 0 14px 0 12px;
	border-radius: 999px;
	background: rgba(10, 10, 10, 0.82);
	-webkit-backdrop-filter: blur(12px) saturate(1.4);
	backdrop-filter: blur(12px) saturate(1.4);
	box-shadow:
		0 0 0 1px rgba(255, 255, 255, 0.08) inset,
		0 8px 24px rgba(0, 0, 0, 0.24),
		0 2px 6px rgba(0, 0, 0, 0.12);
	color: rgba(255, 255, 255, 0.85);
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
	font-size: 13px;
	line-height: 1;
	-webkit-font-smoothing: antialiased;
	cursor: pointer;
	user-select: none;
	-webkit-user-select: none;
}

.proto-panel input {
	width: 14px;
	height: 14px;
	margin: 0;
	accent-color: #fff;
	cursor: pointer;
}

.proto-panel kbd {
	padding: 3px 5px;
	border-radius: 4px;
	background: rgba(255, 255, 255, 0.12);
	color: rgba(255, 255, 255, 0.55);
	font: inherit;
	font-size: 11px;
}

/* Below this the picker reaches the corner, so the panel drops under it. */
@media (max-width: 1359px) {
	.proto-panel {
		top: 72px;
	}
}
</style>
