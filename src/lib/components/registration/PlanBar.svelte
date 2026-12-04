<script lang="ts">
	import { Button } from 'm3-svelte';
	import { getRegistrationPlan } from '$lib/registration/plan.svelte';

	let { action = 'Review', onreview }: { action?: string; onreview: () => void } = $props();
	const plan = getRegistrationPlan();
	const first = $derived(plan.issues[0]?.text);
	const changed = $derived(plan.changes.length);
	const status = $derived(
		first
			? `${first}${plan.issues.length > 1 ? ` (+${plan.issues.length - 1} more)` : ''}`
			: plan.registered.length
				? changed
					? `${changed} ${changed === 1 ? 'change' : 'changes'} from your registration`
					: 'Matches your registration'
				: plan.added.length
					? 'Ready to register'
					: 'Add a course to start'
	);
</script>

<div
	class="bottom-3 gap-3 rounded-2xl bg-surface-container-high px-4 py-3 sticky z-30 flex items-center justify-between shadow-[0_0.2rem_0.75rem_rgb(var(--m3-scheme-shadow)/0.16)]"
>
	<div class="min-w-0 flex flex-col">
		<span class="text-sm font-bold text-on-surface"
			>{plan.added.length}
			{plan.added.length === 1 ? 'course' : 'courses'} · {plan.credits} credits</span
		>
		<span class="text-xs truncate" class:text-error={first} class:text-on-surface-variant={!first}
			>{status}</span
		>
	</div>
	<Button disabled={!plan.added.length && !changed} onclick={onreview}>{action}</Button>
</div>
