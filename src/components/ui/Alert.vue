<script setup lang="ts">
import { computed } from 'vue';
import { provideSurface, useSurface, type Surface } from './surface.ts';
import Button from './Button.vue';
import Icon from './Icon.vue';

// The five accents, which carry the meanings Color documents, plus slate.
type AlertColor = 'sky' | 'teal' | 'amber' | 'rose' | 'violet' | 'slate';

const props = withDefaults(
  defineProps<{
    color?: AlertColor;
    // Swaps the tinted fill and border for slate and keeps the color on the
    // text and icon. For a message that shouldn't shout.
    calm?: boolean;
    // What the alert is on, for the one surface no component can announce.
    sitsOn?: Surface;
    // Off, the close button goes and the alert stays until its parent removes it.
    dismissible?: boolean;
  }>(),
  {
    color: 'sky',
    calm: false,
    sitsOn: undefined,
    dismissible: true,
  },
);

// Unbound, the alert manages its own visibility. Bound, the parent can bring
// it back.
const open = defineModel<boolean>({ default: true });

const emit = defineEmits<{ close: [] }>();

// The label tint from Color: a 100 fill, a 900 label, a 300 border, a 500 icon.
// Split by part so `calm` and the surface can each swap what they own.
const fillClasses: Record<AlertColor, string> = {
  sky: 'bg-sky-100',
  teal: 'bg-teal-100',
  amber: 'bg-amber-100',
  rose: 'bg-rose-100',
  violet: 'bg-violet-100',
  slate: 'bg-slate-100',
};

const borderClasses: Record<AlertColor, string> = {
  sky: 'border-sky-300',
  teal: 'border-teal-300',
  amber: 'border-amber-300',
  rose: 'border-rose-300',
  violet: 'border-violet-300',
  slate: 'border-slate-300',
};

// On the page background and the dark panel a shadow does the separating, and
// the border drops to the 50 of the fill so it reads as an edge, not an outline.
const shadowBorderClasses: Record<AlertColor, string> = {
  sky: 'border-sky-50',
  teal: 'border-teal-50',
  amber: 'border-amber-50',
  rose: 'border-rose-50',
  violet: 'border-violet-50',
  slate: 'border-slate-50',
};

const textClasses: Record<AlertColor, string> = {
  sky: 'text-sky-900',
  teal: 'text-teal-900',
  amber: 'text-amber-900',
  rose: 'text-rose-900',
  violet: 'text-violet-900',
  slate: 'text-slate-900',
};

// On the slate fill the 900 loses its tint, so calm text goes one step darker.
const calmTextClasses: Record<AlertColor, string> = {
  sky: 'text-sky-950',
  teal: 'text-teal-950',
  amber: 'text-amber-950',
  rose: 'text-rose-950',
  violet: 'text-violet-950',
  slate: 'text-slate-950',
};

const iconClasses: Record<AlertColor, string> = {
  sky: 'text-sky-500',
  teal: 'text-teal-500',
  amber: 'text-amber-500',
  rose: 'text-rose-500',
  violet: 'text-violet-500',
  slate: 'text-slate-500',
};

const surface = useSurface(() => props.sitsOn);

// What a button in the `actions` slot sees. A slate-100 fill is close enough to
// the page that a slate button needs the sunken step to show; a tint reads as glass.
provideSurface(() => (props.calm || props.color === 'slate' ? 'sunken' : 'glass'));

// Slate-200 or darker. A panel lighter than that gets the border only.
const shadow = computed(() => surface.value === 'background' || surface.value === 'dark');

const border = computed(() => {
  if (shadow.value) return props.calm ? 'border-slate-50' : shadowBorderClasses[props.color];
  return props.calm ? 'border-slate-200' : borderClasses[props.color];
});

// A description makes the alert a block, and drops to the 800 to sit under the title.
const bodyClasses: Record<AlertColor, string> = {
  sky: 'text-sky-800',
  teal: 'text-teal-800',
  amber: 'text-amber-800',
  rose: 'text-rose-800',
  violet: 'text-violet-800',
  slate: 'text-slate-800',
};

const slots = defineSlots<{
  icon?: () => unknown;
  default?: () => unknown;
  description?: () => unknown;
  actions?: () => unknown;
}>();

const hasDescription = computed(() => Boolean(slots.description));

// An action button makes the header row 32px tall, so the description takes a
// bottom margin to balance the space it opens above. Stacked, the buttons leave
// that row and the margin goes with them.
const hasActions = computed(() => Boolean(slots.actions));

const classes = computed(() => [
  props.calm ? 'bg-slate-100' : fillClasses[props.color],
  border.value,
  props.calm ? calmTextClasses[props.color] : textClasses[props.color],
  shadow.value ? 'shadow' : '',
]);

function close(): void {
  open.value = false;
  emit('close');
}
</script>

<template>
  <!-- The root is the container the layout measures, so the grid sits one level in.
       Every `@max-lg/alert` class is the stacked layout, for under 32rem of room. -->
  <div
    v-if="open"
    role="alert"
    class="@container/alert w-full rounded-2xl border border-solid p-4 font-sans text-sm"
    :class="classes"
  >
    <!-- Three columns: icon, message, buttons. The description starts in the
         message column, so it lines up with the title whatever the icon's width.
         Stacked, the rows are icon and close button, message, description, actions. -->
    <div class="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 @max-lg/alert:items-start">
      <!-- Stacked, the icon centers on the close button, and the row moves up
           8px so both sit in the alert's top corners. -->
      <div
        class="flex items-center @max-lg/alert:row-start-1"
        :class="[iconClasses[props.color], props.dismissible ? '@max-lg/alert:-mt-2 @max-lg/alert:h-8' : '@max-lg/alert:mt-px @max-lg/alert:h-3.5']"
      >
        <slot name="icon">
          <Icon name="fa-solid fa-circle-exclamation" />
        </slot>
      </div>

      <!-- The message, which is the title once there is a description under it.
           Stacked, it runs the full width and wraps at 20px a line. -->
      <div
        class="leading-none @max-lg/alert:col-span-full @max-lg/alert:row-start-2 @max-lg/alert:leading-5"
        :class="props.dismissible ? '@max-lg/alert:mt-0.5' : '@max-lg/alert:mt-2.75'"
      >
        <slot />
      </div>

      <!-- Stacked, this box dissolves. The close button stays on the icon's
           row and the actions take the row under the description. -->
      <div class="flex items-center gap-0.5 @max-lg/alert:contents">
        <!-- The `*:` classes let a label wider than the row wrap inside its button. -->
        <div
          v-if="$slots.actions"
          class="flex items-center gap-2 @max-lg/alert:col-span-full @max-lg/alert:row-start-4 @max-lg/alert:mt-3 @max-lg/alert:flex-wrap @max-lg/alert:*:h-auto @max-lg/alert:*:min-h-8 @max-lg/alert:*:max-w-full @max-lg/alert:*:py-1.5 @max-lg/alert:*:whitespace-normal"
        >
          <slot name="actions" />
        </div>

        <!-- A square `sm` button, so the icon sits the same distance from the top
             edge as the end edge. It reads the surface the alert provides. Multiply sinks its hover fill into the tint; on slate the grey already matches. -->
        <Button
          v-if="props.dismissible"
          color="transparent"
          size="sm"
          aria-label="Dismiss"
          class="w-8 shrink-0 px-0! @max-lg/alert:col-start-3 @max-lg/alert:row-start-1 @max-lg/alert:-mt-2 @max-lg/alert:-mr-2"
          :class="{ 'mix-blend-multiply': props.color !== 'slate' }"
          @click="close"
        >
          <Icon name="fa-solid fa-xmark" />
        </Button>
      </div>

      <div
        v-if="hasDescription"
        class="col-span-2 col-start-2 mt-2 @max-lg/alert:col-span-full @max-lg/alert:row-start-3 [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5"
        :class="[bodyClasses[props.color], { 'mb-2 @max-lg/alert:mb-0': hasActions }]"
      >
        <slot name="description" />
      </div>
    </div>
  </div>
</template>
