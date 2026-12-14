<script setup lang="ts">
// One file, so the buttons land in the alert's `actions` slot.
import Alert from '@ui/Alert.vue';
import Button from '@ui/Button.vue';
import Card from '@ui/Card.vue';
</script>

<template>
	<!-- The inner box is the one that resizes, and the card shrinks to fit it. That puts the
	     handle 8px inside the card's corner. The alerts start 280px wide and go down to 200px. -->
	<Card padding="none" class="not-prose w-fit max-w-full p-2">
		<div class="w-78 max-w-full min-w-58 resize-x space-y-3 overflow-auto p-4">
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
				</template>
			</Alert>
			<Alert calm color="amber" :dismissible="false">
				Two filters <strong>match no field</strong>
				<template #actions>
					<Button size="sm" color="amber">Review</Button>
				</template>
			</Alert>
		</div>
	</Card>
</template>
