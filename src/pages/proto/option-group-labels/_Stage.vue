<script setup lang="ts">
// Where the lists are judged: a form on a glass card, with a select that has a
// loose option, a combobox mid-search, and a select long enough to scroll.
import { computed, provide, ref, type Component } from 'vue';
import Button from '@ui/Button.vue';
import Card from '@ui/Card.vue';
import Input from '@ui/Input.vue';
import Combobox from './_Combobox.vue';
import Select from './_Select.vue';
import { campaigns, segments, zones } from './_data.ts';
import { PinKey, VariantKey } from './_list.ts';

const props = defineProps<{ variant: Component; pinned: boolean }>();

provide(
	VariantKey,
	computed(() => props.variant),
);
provide(
	PinKey,
	computed(() => props.pinned),
);

const campaign = ref<string | number | undefined>('welcome');
const segment = ref<string | number | undefined>();
const timeZone = ref<string | number | undefined>('central-time');
const message = ref('Doors open Friday at 9. Show this text at the register for early access.');
</script>

<template>
	<!-- The height holds room under the fields for the pinned lists, which hang
	     over what follows them and take up none of their own. -->
	<main class="mx-auto max-w-6xl px-5 pt-28 pb-16 sm:px-8" :class="{ 'md:min-h-232': props.pinned }">
		<h1 class="m-0 text-2xl leading-tight font-extrabold text-slate-800 xl:text-3xl">New broadcast</h1>
		<p class="mt-4 mb-0 max-w-prose text-sm leading-relaxed">
			Choose what to send, who gets it, and the time zone it goes out in.
		</p>

		<Card surface="glass" class="mt-8">
			<div class="grid gap-6 md:grid-cols-3">
				<Select v-model="campaign" label="Campaign" :options="campaigns" block />
				<Combobox v-model="segment" label="Segment" :options="segments" typed="opt" />
				<Select v-model="timeZone" label="Time zone" :options="zones" block />
			</div>

			<div class="mt-6">
				<Input v-model="message" label="Message" :rows="4" />
			</div>

			<div class="mt-6 flex flex-wrap justify-end gap-2">
				<Button>Save draft</Button>
				<Button color="sky">Schedule broadcast</Button>
			</div>
		</Card>
	</main>
</template>
