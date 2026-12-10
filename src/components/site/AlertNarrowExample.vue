<script setup lang="ts">
// One file, so the buttons land in the alert's `actions` slot. The same three
// alerts render twice, at full width and in a box narrow enough to stack them.
import Alert from '@ui/Alert.vue';
import Button from '@ui/Button.vue';

// The box starts at 280px and resizes by its corner, down to 200px. The bottom
// padding keeps the resize handle off the last alert.
const boxes = [
	{ name: 'wide', classes: '' },
	{ name: 'narrow', classes: 'w-70 max-w-full min-w-50 resize-x overflow-auto pb-5' },
];
</script>

<template>
	<div class="space-y-6">
		<div v-for="box in boxes" :key="box.name" class="space-y-3" :class="box.classes">
			<Alert color="amber">
				Your trial ends in <span class="font-extrabold">three days</span>
				<template #description>After that, campaigns pause and contacts stay read-only until a plan is chosen.</template>
				<template #actions>
					<Button size="sm" color="amber">Choose a plan</Button>
				</template>
			</Alert>
			<Alert>
				Built on <strong>another profile</strong>
				<template #actions>
					<Button size="sm" color="sky">Use the corporate profile</Button>
					<Button size="sm">Keep it</Button>
				</template>
			</Alert>
			<Alert calm color="amber" :dismissible="false">
				Two filters <strong>match no field</strong>
				<template #actions>
					<Button size="sm" color="amber">Review</Button>
				</template>
			</Alert>
		</div>
	</div>
</template>
