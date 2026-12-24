<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Cetasika } from '#lib/types';

	type Props = { factor: Cetasika; current?: boolean; gloss?: string };
	let { factor, current = false, gloss = factor.gloss }: Props = $props();
</script>

<a
	class="tile"
	data-group={factor.group}
	href={resolve('/cetasikas/[slug]', { slug: factor.id })}
	aria-current={current ? 'page' : undefined}
>
	<span class="gloss">{gloss}</span>
	<span class="pali" lang="pi">{factor.pali}</span>
</a>

<style>
	.tile {
		--c: var(--universal);
		--soft: var(--universal-soft);
		display: flex;
		flex-direction: column;
		justify-content: center;
		height: 100%;
		padding: 0.5rem 0.55rem;
		border: 1px solid transparent;
		border-radius: 0.65rem;
		background: var(--soft);
		color: var(--c);
		text-decoration: none;
		line-height: 1.3;
	}
	.tile[data-group='occasional'] {
		--c: var(--occasional);
		--soft: var(--occasional-soft);
	}
	.tile[data-group='unwholesome'] {
		--c: var(--unwholesome);
		--soft: var(--unwholesome-soft);
	}
	.tile[data-group='beautiful'] {
		--c: var(--beautiful);
		--soft: var(--beautiful-soft);
	}
	.tile:hover,
	.tile[aria-current] {
		color: var(--c);
		border-color: var(--c);
	}
	.tile[aria-current] {
		box-shadow: inset 0 0 0 1px var(--c);
	}
	.gloss {
		font-size: 0.95rem;
		font-weight: 600;
	}
	.pali {
		font-size: 0.95rem;
		font-weight: 500;
		letter-spacing: 0;
		overflow-wrap: anywhere;
	}
</style>
